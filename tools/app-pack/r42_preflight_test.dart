import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _public = 'https://media.uuugk.win/pack';
const _pack = 'r2-v42';
const _languages = ['zh', 'en'];
const _samples = {
  'h-feet-elevated-pike-pushup',
  'h-doorway-bar-negative-pull-up',
  't-lsit-tuck-planche-switch',
  't-wall-handstand-straddle-lower',
};
const _guideSections = {'set': 'set', 'reminders': 'rem', 'steps': 'step'};

class _CatalogHttp implements PoseHubCatalogHttpClient {
  _CatalogHttp(this.routes);

  final Map<String, String> routes;

  @override
  Future<PoseHubCatalogHttpResponse> get(
    Uri uri, {
    Map<String, String> headers = const {},
    int maxBytes = 64 * 1024 * 1024,
  }) async {
    final route = routes[uri.toString()];
    if (route != null) {
      final data = await File(route).readAsBytes();
      if (data.length > maxBytes) {
        throw StateError('Object exceeds limit: $uri');
      }
      return PoseHubCatalogHttpResponse(200, data);
    }
    if (uri.scheme != 'https' || uri.host != 'media.uuugk.win') {
      throw StateError('Unexpected media host: $uri');
    }
    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 20);
    try {
      final request = await client.getUrl(uri);
      headers.forEach(request.headers.set);
      request.headers.set('User-Agent', 'curl/8.5.0');
      request.headers.set('Cache-Control', 'no-cache');
      final response = await request.close();
      final bytes = BytesBuilder(copy: false);
      await for (final chunk in response.timeout(const Duration(seconds: 25))) {
        bytes.add(chunk);
        if (bytes.length > maxBytes) {
          throw StateError('Object exceeds limit: $uri');
        }
      }
      return PoseHubCatalogHttpResponse(response.statusCode, bytes.takeBytes());
    } finally {
      client.close(force: true);
    }
  }
}

Map<Object?, Object?> _nonVoice(Map<Object?, Object?> row) =>
    Map<Object?, Object?>.of(row)
      ..removeWhere((key, _) => key == 'voice' || key == 'voiceGuide');

Map<Object?, Object?> _publishedGuide(
  Map<Object?, Object?> previous,
  Map<String, Map> clips,
) {
  final guide = Map<Object?, Object?>.of(previous)..['status'] = 'ready';
  if (guide['phaseCues'] == 'none') guide['phaseCues'] = 'first-2-reps';
  for (final entry in _guideSections.entries) {
    final source = guide[entry.key];
    if (source is! List) continue;
    final lines = List<Object?>.of(source);
    for (var i = 0; i < lines.length; i++) {
      final line = lines[i];
      if (line is! Map ||
          !line.containsKey('zh') ||
          !line.containsKey('en') ||
          line.containsKey('key')) {
        continue;
      }
      final clipId = 'g.${entry.value}.$i';
      final published = {...line, 'clipId': clipId};
      clips[clipId] = published;
      lines[i] = published;
    }
    guide[entry.key] = lines;
  }
  return guide;
}

Iterable<String> _commonGuideKeys(Map<Object?, Object?> guide) sync* {
  for (final section in ['before', ..._guideSections.keys]) {
    for (final line in guide[section] as List? ?? const []) {
      if (line is String) yield line;
      if (line is Map && line['key'] is String) yield line['key'] as String;
    }
  }
  for (final lines in (guide['afterSet'] as Map? ?? const {}).values) {
    yield* (lines as List).cast<String>();
  }
  final count = (guide['count'] as Map?)?['key'];
  if (count is String && count.startsWith('n.')) yield 'n.1';
}

void _checkClipBytes(CatalogVoiceClip clip, Uint8List bytes) {
  expect(bytes.length, clip.bytes, reason: clip.path);
  expect(sha256.convert(bytes).toString(), clip.sha256, reason: clip.path);
}

void main() {
  final environment = Platform.environment;
  final base = environment['R42_BASE_DIR']!;
  final root = environment['R42_PACK_DIR']!;
  final mode = environment['R42_MODE'] ?? 'local';
  final channel = PoseHubCatalogChannel.values.byName(
    environment['R42_CHANNEL'] ?? 'dev',
  );

  test('r2-v42 activates the 28 new voice sets from r2-v41', () async {
    expect(mode, anyOf('local', 'online'));
    final baseBytes = await File('$base/catalog.json').readAsBytes();
    final semanticBytes = await File('$base/catalog/catalog.json')
        .readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(
      baseBytes,
      semanticCatalogBytes: semanticBytes,
    );
    expect(poseHubPackVersionOf(local), 'r2-v41');
    final expected =
        jsonDecode(await File('$root/report.json').readAsString()) as Map;
    final targetIds = (expected['voiceActions'] as List).cast<String>().toSet();
    final expectedClips = expected['newVoiceObjects'] as int;
    expect(targetIds.length, 28);
    expect(targetIds.containsAll(_samples), isTrue);
    final http = _CatalogHttp(
      mode == 'local'
          ? {
              '$_public/channels/${channel.name}.json':
                  '$root/pointer-preview.json',
              '$_public/$_pack/catalog.json': '$root/catalog.json',
              '$_public/$_pack/catalog/catalog.json':
                  '$root/catalog/catalog.json',
            }
          : {},
    );
    final store = MemoryPoseHubCatalogStore();
    final events = <PoseHubCatalogUpdateEvent>[];
    final updater = PoseHubCatalogUpdater(
      config: PoseHubCatalogUpdateConfig(channel: channel),
      store: store,
      http: http,
      loadLocal: () async => local,
      onEvent: events.add,
    );
    final outcome = await updater.checkNow();
    expect(
      outcome,
      PoseHubCatalogUpdateOutcome.updated,
      reason: events.join('\n'),
    );
    final loaded = (await readVerifiedPoseHubCatalog(store))!;
    expect(poseHubPackVersionOf(loaded), _pack);

    final catalogBytes = (await store.read('packs/$_pack/catalog.json'))!;
    final catalogSha = sha256.convert(catalogBytes).toString();
    expect(catalogSha, (expected['catalog'] as Map)['sha256']);
    expect(catalogBytes.length, (expected['catalog'] as Map)['bytes']);
    expect(
      sha256
          .convert((await store.read('packs/$_pack/semantic.json'))!)
          .toString(),
      sha256.convert(semanticBytes).toString(),
      reason: 'Semantic catalog must be byte-identical to r2-v41',
    );
    final prev = jsonDecode(utf8.decode(baseBytes)) as Map;
    final next = jsonDecode(utf8.decode(catalogBytes)) as Map;
    final mediaBefore = prev['mediaDistribution'] as Map;
    final mediaAfter = next['mediaDistribution'] as Map;
    expect(
      (mediaBefore['pendingVoiceIds'] as List).cast<String>().toSet(),
      targetIds,
    );
    expect(mediaAfter['pendingVoiceIds'], isEmpty);
    expect(
      mediaAfter['voiceFiles'],
      (mediaBefore['voiceFiles'] as int) + expectedClips,
    );
    expect(
      mediaAfter['voiceBytes'],
      (mediaBefore['voiceBytes'] as int) + (expected['newVoiceBytes'] as int),
    );
    expect(next['voiceCommon'], prev['voiceCommon']);
    expect(mediaAfter['mediaFiles'], mediaBefore['mediaFiles']);
    expect(mediaAfter['mediaBytes'], mediaBefore['mediaBytes']);

    final oldActions = {
      for (final action in local.allActions) action.id: action.raw,
    };
    final newActions = {
      for (final action in loaded.allActions) action.id: action.raw,
    };
    expect(oldActions.length, 328);
    expect(newActions.keys.toList(), oldActions.keys.toList());
    final oldVoice = CatalogVoiceIndex.fromBytes(baseBytes);
    final voice = CatalogVoiceIndex.fromBytes(catalogBytes);
    expect(voice.pending, oldVoice.pending.difference(targetIds));

    final allNewClips = <CatalogVoiceClip>[];
    final sampleClips = <CatalogVoiceClip>[];
    for (final id in oldActions.keys) {
      final oldAction = oldActions[id]!;
      final newAction = newActions[id]!;
      if (!targetIds.contains(id)) {
        expect(newAction, oldAction, reason: id);
        continue;
      }
      expect(_nonVoice(newAction), _nonVoice(oldAction), reason: id);
      final descriptor = newAction['voice'] as Map;
      expect(descriptor['status'], 'ready', reason: id);
      expect(descriptor['revision'], _pack, reason: id);
      final files = (descriptor['files'] as List).cast<Map>();
      // Compile independently from the old written guide, then require the SDK
      // to recognize that guide and every expected clip in each language.
      final guideLines = <String, Map>{};
      final guide = _publishedGuide(oldAction['voiceGuide'] as Map, guideLines);
      expect(newAction['voiceGuide'], guide, reason: id);
      expect(voice.guide(id), isNotNull, reason: id);
      final phase = oldAction['phases'] as Map;
      final primary = oldAction['primaryCue'] as int;
      final zh = (oldAction['cues'] as Map)['zh'] as List;
      final en = oldAction['cuesEn'] as List;
      final script = <String, Map>{
        'name': {'zh': oldAction['nameZh'], 'en': oldAction['nameEn']},
        'primaryCue': {'zh': zh[primary], 'en': en[primary]},
        for (final part in ['start', 'peak', 'end'])
          'phase.$part': phase[part] as Map,
        ...guideLines,
      };
      expect(files.length, script.length * _languages.length, reason: id);
      for (final lang in _languages) {
        final clipsById = {
          for (final clip in voice.clipsOf(id, lang)) clip.clipId: clip,
        };
        expect(
          clipsById.keys.toSet(),
          script.keys.toSet(),
          reason: '$id/$lang',
        );
        for (final key in _commonGuideKeys(guide)) {
          expect(
            voice.commonClip(key, lang),
            isNotNull,
            reason: '$id/$lang/$key',
          );
        }
        for (final clip in clipsById.values) {
          final raw = files.singleWhere(
            (file) => file['language'] == lang && file['clipId'] == clip.clipId,
          );
          final path = 'voice/$id/$_pack/$lang/${clip.clipId}.m4a';
          expect(clip.path, path);
          expect(clip.url.toString(), '$_public/r2-v1/$path');
          expect(raw['downloadUrl'], clip.url.toString());
          expect(clip.text, script[clip.clipId]![lang], reason: path);
          expect(clip.seconds, greaterThan(0), reason: path);
          expect(clip.sha256, raw['sha256'], reason: path);
          expect(clip.bytes, raw['bytes'], reason: path);
          allNewClips.add(clip);
          if (mode == 'local') http.routes[clip.url.toString()] = '$root/$path';
        }
        if (_samples.contains(id)) {
          expect(guideLines, isNotEmpty, reason: id);
          sampleClips.addAll([
            clipsById['name']!,
            clipsById['primaryCue']!,
            clipsById[guideLines.keys.first]!,
          ]);
        }
      }
    }
    expect(allNewClips.length, expectedClips);
    expect(allNewClips.map((clip) => clip.path).toSet().length, expectedClips);
    expect(sampleClips.length, 24);
    if (mode == 'local') {
      for (final clip in allNewClips) {
        final bytes = await File('$root/${clip.path}').readAsBytes();
        _checkClipBytes(clip, bytes);
      }
    }

    final cacheStore = MemoryPoseHubCatalogStore();
    final cache = CatalogVoiceCache(
      store: cacheStore,
      pathOf: (name) => name,
      http: http,
    );
    final prefetch = await cache.prefetch(sampleClips);
    expect(prefetch.failed, isEmpty);
    expect(prefetch.ready, sampleClips.length);
    final temp = await Directory.systemTemp.createTemp('posehub-r42-smoke-');
    final sampleFile = File('${temp.path}/clip.m4a');
    var decoded = 0;
    try {
      for (final clip in sampleClips) {
        final bytes = (await cacheStore.read(clip.cacheName))!;
        _checkClipBytes(clip, bytes);
        await sampleFile.writeAsBytes(bytes);
        final playback = await Process.run('ffmpeg', [
          '-v',
          'error',
          '-xerror',
          '-nostdin',
          '-i',
          sampleFile.path,
          '-map',
          '0:a:0',
          '-f',
          'null',
          '-',
        ]);
        expect(
          playback.exitCode,
          0,
          reason: '${clip.path}: ${playback.stderr}',
        );
        decoded++;
      }
    } finally {
      if (await sampleFile.exists()) await sampleFile.delete();
      await temp.delete();
    }
    print(
      'R42_PREFLIGHT ${jsonEncode({'sdk': poseHubCatalogSdkVersion, 'mode': mode, 'channel': channel.name, 'pack': poseHubPackVersionOf(loaded), 'outcome': outcome.name, 'catalogSha256': catalogSha, 'parsedActions': loaded.allActions.length, 'voiceActions': targetIds.length, 'checkedClips': mode == 'local' ? allNewClips.length : sampleClips.length, 'decodedClips': decoded})}',
    );
  }, timeout: const Timeout(Duration(minutes: 4)));
}
