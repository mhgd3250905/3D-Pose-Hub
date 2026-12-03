import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _public = 'https://media.uuugk.win/pack';
const _samples = {
  'h-feet-elevated-pike-pushup',
  'h-doorway-bar-negative-pull-up',
  't-lsit-tuck-planche-switch',
  't-wall-handstand-straddle-lower',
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
  final base = environment['R41_BASE_DIR']!;
  final root = environment['R41_PACK_DIR']!;
  final mode = environment['R41_MODE'] ?? 'local';
  final channel = PoseHubCatalogChannel.values.byName(
    environment['R41_CHANNEL'] ?? 'dev',
  );

  test('r2-v41 adds 28 actions and updates from r2-v40', () async {
    final baseBytes = await File('$base/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(
      baseBytes,
      semanticCatalogBytes: await File('$base/catalog/catalog.json')
          .readAsBytes(),
    );
    final expected =
        jsonDecode(await File('$root/report.json').readAsString()) as Map;
    final addedIds = (expected['newActions'] as List).cast<String>().toSet();
    final http = _CatalogHttp(
      mode == 'local'
          ? {
              '$_public/channels/${channel.name}.json':
                  '$root/pointer-preview.json',
              '$_public/r2-v41/catalog.json': '$root/catalog.json',
              '$_public/r2-v41/catalog/catalog.json':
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
    expect(poseHubPackVersionOf(loaded), 'r2-v41');
    final stored = (await store.read('packs/r2-v41/catalog.json'))!;
    final catalogSha = sha256.convert(stored).toString();
    expect(catalogSha, (expected['catalog'] as Map)['sha256']);
    expect(loaded.allActions.length, 328);
    final before = {
      for (final action in local.allActions) action.id: action.raw,
    };
    final after = {for (final action in loaded.allActions) action.id: action};
    expect(before.length, 300);
    expect(after.keys.toSet().difference(before.keys.toSet()), addedIds);
    for (final id in before.keys) {
      expect(jsonEncode(after[id]!.raw), jsonEncode(before[id]), reason: id);
    }
    final ai = loaded.toAiCatalog();
    expect(ai.problems, isEmpty);
    expect(ai['breaking-airflare'], isNull);
    var checked = 0;
    var decoded = 0;
    final temp = await Directory.systemTemp.createTemp('posehub-r41-smoke-');
    try {
      for (final id in addedIds) {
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
          expect(file.path, startsWith('media/$id/r2-v41/'));
          expect(file.path, descriptor['path']);
          expect(file.bytes, descriptor['bytes']);
          expect(file.sha256, descriptor['sha256']);
          if (mode != 'local' && !_samples.contains(id)) continue;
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
    expect(checked, mode == 'local' ? 84 : 12);
    expect(decoded, 4);
    print(
      'R41_PREFLIGHT ${jsonEncode({'sdk': poseHubCatalogSdkVersion, 'mode': mode, 'channel': channel.name, 'pack': poseHubPackVersionOf(loaded), 'outcome': outcome.name, 'catalogSha256': catalogSha, 'parsedActions': loaded.allActions.length, 'untouched': before.length, 'added': addedIds.length, 'checkedMedia': checked, 'decodedVideos': decoded})}',
    );
  }, timeout: const Timeout(Duration(minutes: 4)));
}
