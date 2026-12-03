import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _public = 'https://media.uuugk.win/pack';
const _pack = 'r2-v44';
const _target = 'h-supported-dumbbell-wrist-ulnar-deviation';
const _oldName = '前臂支撑轻哑铃腕尺偏';
const _name = '手腕哑铃下摆';
const _english = 'Supported Offset-Dumbbell Wrist Ulnar Deviation';
const _namePath = 'voice/$_target/$_pack/zh/name.m4a';
const _nameUrl = '$_public/r2-v1/$_namePath';
const _nameKey = 'zh/name';

class _CatalogHttp implements PoseHubCatalogHttpClient {
  _CatalogHttp(this.routes, {this.allowRemote = false});

  final Map<String, String> routes;
  final bool allowRemote;
  final requests = <String>[];

  @override
  Future<PoseHubCatalogHttpResponse> get(
    Uri uri, {
    Map<String, String> headers = const {},
    int maxBytes = 64 * 1024 * 1024,
  }) async {
    final url = uri.toString();
    requests.add(url);
    final route = routes[url];
    if (route != null) {
      final data = await File(route).readAsBytes();
      if (data.length > maxBytes) {
        throw StateError('Object exceeds limit: $uri');
      }
      return PoseHubCatalogHttpResponse(200, data);
    }
    if (!allowRemote ||
        uri.scheme != 'https' ||
        uri.host != 'media.uuugk.win') {
      throw StateError('Unexpected remote request: $uri');
    }
    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 20);
    try {
      final request = await client.getUrl(uri);
      request.followRedirects = false;
      headers.forEach(request.headers.set);
      request.headers.set('User-Agent', 'curl/8.5.0');
      request.headers.set('Cache-Control', 'no-cache');
      final response = await request.close().timeout(
        const Duration(seconds: 25),
      );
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

Map<String, dynamic> _byId(Object? rows) => {
  for (final row in (rows as List).cast<Map>()) row['id'] as String: row,
};

Map<String, Map> _voiceFiles(Map action) => {
  for (final file in (action['voice']['files'] as List).cast<Map>())
    '${file['language']}/${file['clipId']}': file,
};

Map _without(Map fields, Set<String> allowed) => {
  for (final entry in fields.entries)
    if (!allowed.contains(entry.key)) entry.key: entry.value,
};

String _hash(List<int> data) => sha256.convert(data).toString();

void main() {
  final environment = Platform.environment;
  final base = environment['R44_BASE_DIR']!;
  final baseVoiceDir = environment['R44_BASE_VOICE_DIR']!;
  final root = environment['R44_PACK_DIR']!;
  final mode = environment['R44_MODE']!;
  final channel = PoseHubCatalogChannel.values.byName(
    environment['R44_CHANNEL']!,
  );

  test('r2-v44 updates one Chinese name and retains the prior voice cache', () async {
    expect(['local', 'candidate', 'online'], contains(mode));
    final baseBytes = await File('$base/catalog.json').readAsBytes();
    final baseSemantic = await File('$base/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(
      baseBytes,
      semanticCatalogBytes: baseSemantic,
    );
    expect(poseHubPackVersionOf(local), 'r2-v43');

    final expected =
        jsonDecode(await File('$root/report.json').readAsString()) as Map;
    final voiceReceipt = jsonDecode(
      await File('$root/voice-receipt.json').readAsString(),
    ) as Map;
    expect(expected['updatedActions'], [_target]);
    expect(expected['newActions'], isEmpty);
    expect(expected['newVoiceObjects'], 1);
    final pointerUrl = '$_public/channels/${channel.name}.json';
    final http = _CatalogHttp({
      if (mode != 'online')
        pointerUrl: '$root/channels/${channel.name}.candidate.json',
      if (mode == 'local') ...{
        '$_public/$_pack/catalog.json': '$root/catalog.json',
        '$_public/$_pack/catalog/catalog.json': '$root/catalog/catalog.json',
        _nameUrl: '$root/$_namePath',
      },
    }, allowRemote: mode != 'local');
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
    final stored = (await store.read('packs/$_pack/catalog.json'))!;
    final semantic = (await store.read('packs/$_pack/semantic.json'))!;
    final catalogSha = _hash(stored);
    expect(catalogSha, expected['catalog']['sha256']);
    expect(_hash(semantic), expected['semanticCatalog']['sha256']);

    final before = {
      for (final action in local.allActions) action.id: action.raw,
    };
    final after = {
      for (final action in loaded.allActions) action.id: action.raw,
    };
    expect(before.length, 340);
    expect(after.keys.toSet(), before.keys.toSet());
    for (final id in before.keys.where((id) => id != _target)) {
      expect(after[id], before[id], reason: id);
    }
    expect(loaded.raw['voiceCommon'], local.raw['voiceCommon']);
    final prior = before[_target]!;
    final current = after[_target]!;
    expect(loaded.tryGet(_target)!.nameZh, _name);
    expect(prior['nameZh'], _oldName);
    expect(current['nameEn'], _english);
    expect(prior['nameEn'], _english);
    const fieldsWithNewMetadata = {
      'nameZh',
      'poseHubText',
      'voice',
      'recipe',
      'trainingSemantics',
    };
    expect(
      _without(current, fieldsWithNewMetadata),
      _without(prior, fieldsWithNewMetadata),
    );
    final priorText = prior['poseHubText'] as Map;
    final currentText = current['poseHubText'] as Map;
    expect(currentText['name'], {'zh': _name, 'en': _english});
    expect(
      _without(currentText, {'name', 'sources'}),
      _without(priorText, {'name', 'sources'}),
    );

    final oldDrills = _byId(
      (jsonDecode(utf8.decode(baseSemantic)) as Map)['drills'],
    );
    final newDrills = _byId(
      (jsonDecode(utf8.decode(semantic)) as Map)['drills'],
    );
    expect(oldDrills.length, 339);
    expect(newDrills.keys.toSet(), oldDrills.keys.toSet());
    for (final id in oldDrills.keys.where((id) => id != _target)) {
      expect(newDrills[id], oldDrills[id], reason: 'semantic $id');
    }
    expect(newDrills[_target]['name'], {'zh': _name, 'en': _english});
    expect(
      _without(newDrills[_target] as Map, {'name'}),
      _without(oldDrills[_target] as Map, {'name'}),
    );
    final ai = loaded.toAiCatalog();
    expect(ai.problems, isEmpty);
    expect(ai[_target]!.name.of('zh'), _name);
    expect(ai[_target]!.name.of('en'), _english);

    final oldFiles = _voiceFiles(prior);
    final newFiles = _voiceFiles(current);
    expect(oldFiles.length, 10);
    expect(newFiles.keys.toSet(), oldFiles.keys.toSet());
    for (final key in oldFiles.keys.where((key) => key != _nameKey)) {
      expect(newFiles[key], oldFiles[key], reason: 'voice $key');
    }
    final oldVoice = CatalogVoiceIndex.fromBytes(baseBytes);
    final voice = CatalogVoiceIndex.fromBytes(stored);
    expect(voice.pending, oldVoice.pending);
    expect(voice.name(_target, 'zh'), _name);
    expect(voice.name(_target, 'en'), _english);
    final oldName = oldVoice.clip(_target, 'name', 'zh')!;
    final name = voice.clip(_target, 'name', 'zh')!;
    expect(oldName.text, _oldName);
    expect(name.text, _name);
    expect(name.path, _namePath);
    expect(name.url.toString(), _nameUrl);
    expect(name.sha256, voiceReceipt['sha256']);
    expect(name.bytes, voiceReceipt['bytes']);
    expect(name.cacheName, isNot(oldName.cacheName));

    final oldClips = [
      ...oldVoice.clipsOf(_target, 'zh'),
      ...oldVoice.clipsOf(_target, 'en'),
    ];
    final clips = [
      ...voice.clipsOf(_target, 'zh'),
      ...voice.clipsOf(_target, 'en'),
    ];
    expect(oldClips.length, 10);
    expect(clips.length, 10);
    final cacheStore = MemoryPoseHubCatalogStore();
    final primingHttp = _CatalogHttp({
      for (final clip in oldClips)
        clip.url.toString(): '$baseVoiceDir/${clip.path}',
    });
    final priming = await CatalogVoiceCache(
      store: cacheStore,
      pathOf: (key) => key,
      http: primingHttp,
    ).prefetch(oldClips);
    expect(priming.failed, isEmpty);
    expect(priming.ready, 10);
    final fetchStart = http.requests.length;
    final ready = await CatalogVoiceCache(
      store: cacheStore,
      pathOf: (key) => key,
      http: http,
    ).prefetch(clips);
    expect(ready.failed, isEmpty);
    expect(ready.ready, 10);
    expect(http.requests.skip(fetchStart), [_nameUrl]);
    expect(_hash((await cacheStore.read(oldName.cacheName))!), oldName.sha256);
    final nameBytes = (await cacheStore.read(name.cacheName))!;
    expect(nameBytes.length, name.bytes);
    expect(_hash(nameBytes), name.sha256);

    final scratch = await Directory.systemTemp.createTemp('posehub-r44-audio-');
    final sample = File('${scratch.path}/name.m4a');
    try {
      await sample.writeAsBytes(nameBytes);
      final decode = await Process.run('ffmpeg', [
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
      expect(decode.exitCode, 0, reason: decode.stderr);
    } finally {
      if (await sample.exists()) await sample.delete();
      await scratch.delete();
    }

    print(
      'R44_PREFLIGHT ${jsonEncode({'sdk': poseHubCatalogSdkVersion, 'mode': mode, 'channel': mode == 'local' ? 'local' : channel.name, 'pack': poseHubPackVersionOf(loaded), 'outcome': outcome.name, 'catalogSha256': catalogSha, 'semanticCatalogSha256': _hash(semantic), 'parsedActions': loaded.allActions.length, 'semanticActions': newDrills.length, 'checkedName': true, 'nameZh': name.text, 'voiceSha256': name.sha256, 'voiceBytes': name.bytes, 'decodedClips': 1, 'reusedVoiceClips': ready.ready - (http.requests.length - fetchStart)})}',
    );
  }, timeout: const Timeout(Duration(minutes: 3)));
}
