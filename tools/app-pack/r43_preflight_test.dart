import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _public = 'https://media.uuugk.win/pack';
const _samples = {
  'h-stair-single-leg-full-range-calf-raise',
  'h-doorway-bar-full-chin-up',
  'h-quadruped-palm-lift',
  'h-wall-half-kneeling-thoracic-sweep',
};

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
      if (data.length > maxBytes)
        throw StateError('Object exceeds limit: $uri');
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
      final bytes = <int>[];
      await for (final chunk in response.timeout(const Duration(seconds: 25))) {
        bytes.addAll(chunk);
        if (bytes.length > maxBytes)
          throw StateError('Object exceeds limit: $uri');
      }
      return PoseHubCatalogHttpResponse(
        response.statusCode,
        Uint8List.fromList(bytes),
      );
    } finally {
      client.close(force: true);
    }
  }
}

void main() {
  final environment = Platform.environment;
  final base = environment['R43_BASE_DIR']!;
  final root = environment['R43_PACK_DIR']!;
  final mode = environment['R43_MODE'] ?? 'local';
  final channel = PoseHubCatalogChannel.values.byName(
    environment['R43_CHANNEL'] ?? 'dev',
  );

  test('r2-v43 adds audited actions, media and voices', () async {
    final baseBytes = await File('$base/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(
      baseBytes,
      semanticCatalogBytes: await File('$base/catalog/catalog.json')
          .readAsBytes(),
    );
    final expected =
        jsonDecode(await File('$root/report.json').readAsString()) as Map;
    final addedIds = (expected['newActions'] as List).cast<String>().toSet();
    final updatedIds = (expected['updatedActions'] as List)
        .cast<String>()
        .toSet();
    final targetIds = addedIds.union(updatedIds);
    expect(targetIds.length, 12);
    expect(targetIds.containsAll(_samples), isTrue);
    final http = _CatalogHttp(
      mode == 'local'
          ? {
              '$_public/channels/${channel.name}.json':
                  '$root/pointer-preview.json',
              '$_public/r2-v43/catalog.json': '$root/catalog.json',
              '$_public/r2-v43/catalog/catalog.json':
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
    expect(poseHubPackVersionOf(loaded), 'r2-v43');
    final stored = (await store.read('packs/r2-v43/catalog.json'))!;
    final catalogSha = sha256.convert(stored).toString();
    expect(catalogSha, (expected['catalog'] as Map)['sha256']);
    expect(loaded.allActions.length, 328 + addedIds.length);
    expect(
      sha256
          .convert((await store.read('packs/r2-v43/semantic.json'))!)
          .toString(),
      (expected['semanticCatalog'] as Map)['sha256'],
    );
    final before = {
      for (final action in local.allActions) action.id: action.raw,
    };
    final after = {for (final action in loaded.allActions) action.id: action};
    expect(before.length, 328);
    expect(after.keys.toSet().difference(before.keys.toSet()), addedIds);
    for (final id in before.keys) {
      if (updatedIds.contains(id)) continue;
      expect(jsonEncode(after[id]!.raw), jsonEncode(before[id]), reason: id);
    }
    final ai = loaded.toAiCatalog();
    expect(ai.problems, isEmpty);
    expect(ai['breaking-airflare'], isNull);
    var checked = 0;
    var decoded = 0;
    final temp = await Directory.systemTemp.createTemp('posehub-r43-smoke-');
    try {
      for (final id in targetIds) {
        final action = after[id]!;
        expect(action.availableForApp, isTrue, reason: id);
        expect(action.availableForTraining, isTrue, reason: id);
        expect(ai[id], isNotNull, reason: id);
        final files = {
          'video': action.video,
          'cover': action.cover,
          'thumbnail': action.thumbnail,
        };
        for (final entry in files.entries) {
          final file = entry.value;
          final descriptor = (action.raw['files'] as Map)[entry.key] as Map;
          expect(file.path, startsWith('media/$id/r2-v43/'));
          expect(file.path, descriptor['path']);
          expect(file.bytes, descriptor['bytes']);
          expect(file.sha256, descriptor['sha256']);
          final bytes = mode == 'local'
              ? await File('$root/${file.path}').readAsBytes()
              : (await http.get(Uri.parse(descriptor['downloadUrl'] as String)))
                    .body;
          expect(bytes.length, file.bytes, reason: file.path);
          expect(
            sha256.convert(bytes).toString(),
            file.sha256,
            reason: file.path,
          );
          checked++;
          if (_samples.contains(id) && entry.key == 'video') {
            final clip = await File('${temp.path}/$id.mp4').writeAsBytes(bytes);
            final decode = await Process.run('ffmpeg', [
              '-v',
              'error',
              '-xerror',
              '-nostdin',
              '-i',
              clip.path,
              '-f',
              'null',
              '-',
            ]);
            expect(
              decode.exitCode,
              0,
              reason: '${file.path}: ${decode.stderr}',
            );
            decoded++;
          }
        }
      }
    } finally {
      for (final id in _samples) {
        final clip = File('${temp.path}/$id.mp4');
        if (await clip.exists()) await clip.delete();
      }
      await temp.delete();
    }
    expect(checked, 36);
    expect(decoded, 4);
    final voice = CatalogVoiceIndex.fromBytes(stored);
    final baselineVoice = CatalogVoiceIndex.fromBytes(baseBytes);
    expect(voice.pending, baselineVoice.pending.difference(targetIds));
    expect(voice.pending.intersection(targetIds), isEmpty);
    final all = <CatalogVoiceClip>[];
    final samples = <CatalogVoiceClip>[];
    for (final id in targetIds) {
      final descriptor = after[id]!.raw['voice'] as Map;
      expect(descriptor['revision'], 'r2-v43', reason: id);
      expect(voice.guide(id), isNotNull, reason: id);
      for (final lang in ['zh', 'en']) {
        final clips = {
          for (final clip in voice.clipsOf(id, lang)) clip.clipId: clip,
        };
        expect(
          clips.keys,
          containsAll([
            'name',
            'primaryCue',
            'phase.start',
            'phase.peak',
            'phase.end',
          ]),
        );
        for (final clip in clips.values) {
          expect(clip.path, 'voice/$id/r2-v43/$lang/${clip.clipId}.m4a');
          expect(clip.url.toString(), '$_public/r2-v1/${clip.path}');
          all.add(clip);
          if (mode == 'local') {
            final file = '$root/${clip.path}';
            final bytes = await File(file).readAsBytes();
            expect(bytes.length, clip.bytes, reason: clip.path);
            expect(
              sha256.convert(bytes).toString(),
              clip.sha256,
              reason: clip.path,
            );
            http.routes[clip.url.toString()] = file;
          }
        }
        if (_samples.contains(id)) {
          final third = clips.keys.firstWhere(
            (c) => c.startsWith('g.'),
            orElse: () => 'phase.start',
          );
          samples.addAll([clips['name']!, clips['primaryCue']!, clips[third]!]);
        }
      }
    }
    expect(all.length, expected['newVoiceObjects']);
    expect(all.map((clip) => clip.path).toSet().length, all.length);
    expect(samples.length, 24);
    final cacheStore = MemoryPoseHubCatalogStore();
    final cache = CatalogVoiceCache(
      store: cacheStore,
      pathOf: (name) => name,
      http: http,
    );
    final prefetch = await cache.prefetch(samples);
    expect(prefetch.failed, isEmpty);
    expect(prefetch.ready, samples.length);
    final audioDirectory = await Directory.systemTemp.createTemp(
      'posehub-v43-audio-',
    );
    final sample = File('${audioDirectory.path}/clip.m4a');
    var decodedClips = 0;
    try {
      for (final clip in samples) {
        final bytes = (await cacheStore.read(clip.cacheName))!;
        expect(bytes.length, clip.bytes, reason: clip.path);
        expect(
          sha256.convert(bytes).toString(),
          clip.sha256,
          reason: clip.path,
        );
        await sample.writeAsBytes(bytes);
        final playback = await Process.run('ffmpeg', [
          '-v',
          'error',
          '-xerror',
          '-nostdin',
          '-i',
          sample.path,
          '-map',
          '0:a:0',
          '-f',
          'null',
          '-',
        ]);
        expect(playback.exitCode, 0, reason: playback.stderr);
        decodedClips++;
      }
    } finally {
      if (await sample.exists()) await sample.delete();
      await audioDirectory.delete();
    }
    print(
      'R43_PREFLIGHT ${jsonEncode({'sdk': poseHubCatalogSdkVersion, 'mode': mode, 'channel': mode == 'local' ? 'local' : channel.name, 'pack': poseHubPackVersionOf(loaded), 'outcome': outcome.name, 'catalogSha256': catalogSha, 'parsedActions': loaded.allActions.length, 'untouched': before.length, 'added': addedIds.length, 'checkedMedia': checked, 'decodedVideos': decoded, 'decodedClips': decodedClips, 'checkedClips': mode == 'local' ? all.length : samples.length})}',
    );
  }, timeout: const Timeout(Duration(minutes: 6)));
}
