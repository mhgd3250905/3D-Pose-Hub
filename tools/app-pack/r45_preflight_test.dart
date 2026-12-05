// r2-v45 candidate preflight (local mode): run from the SDK's packages/ugk_trainer_runtime with
//   R45_BASE_DIR=<repo>/release/app-pack-r2-v44 R45_PACK_DIR=<candidate dir> R45_CHANNEL=dev|beta|stable \
//   flutter test --no-pub <this file copied under test/>
// Checks: the channel pointer candidate updates a r2-v44 install to r2-v45 through PoseHubCatalogUpdater with
// verified catalog + semantic SHA; every action parses (allActions, toAiCatalog without problems); every
// voiceGuide that the pack marks ready parses with PoseHubVoiceGuide.forAction; every clip a guide can speak
// (name, primaryCue, custom g.* clipIds) resolves through CatalogVoiceIndex; media of every action is the
// SDK standard set (video 720x1440 rgb-alpha, cover/thumbnail alpha webp). Network is never used.
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _public = 'https://media.uuugk.win/pack';
const _pack = 'r2-v45';

class _LocalHttp implements PoseHubCatalogHttpClient {
  _LocalHttp(this.routes);
  final Map<String, String> routes;
  final requests = <String>[];

  @override
  Future<PoseHubCatalogHttpResponse> get(
    Uri uri, {
    Map<String, String> headers = const {},
    int maxBytes = 64 * 1024 * 1024,
  }) async {
    requests.add(uri.toString());
    final route = routes[uri.toString()];
    if (route == null) throw StateError('Unexpected remote request: $uri');
    return PoseHubCatalogHttpResponse(200, await File(route).readAsBytes());
  }
}

String _hash(List<int> data) => sha256.convert(data).toString();

void main() {
  final env = Platform.environment;
  final base = env['R45_BASE_DIR']!;
  final root = env['R45_PACK_DIR']!;
  final channel = PoseHubCatalogChannel.values.byName(env['R45_CHANNEL'] ?? 'stable');

  test('r2-v45 candidate updates a r2-v44 install and every action parses', () async {
    final local = coach.PoseHubAppTestCatalog.fromBytes(
      await File('$base/catalog.json').readAsBytes(),
      semanticCatalogBytes: await File('$base/catalog/catalog.json').readAsBytes(),
    );
    expect(poseHubPackVersionOf(local), 'r2-v44');
    final report = jsonDecode(await File('$root/report.json').readAsString()) as Map;
    final http = _LocalHttp({
      '$_public/channels/${channel.name}.json': '$root/channels/${channel.name}.candidate.json',
      '$_public/$_pack/catalog.json': '$root/catalog.json',
      '$_public/$_pack/catalog/catalog.json': '$root/catalog/catalog.json',
    });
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
    expect(outcome, PoseHubCatalogUpdateOutcome.updated, reason: events.join('\n'));
    final loaded = (await readVerifiedPoseHubCatalog(store))!;
    expect(poseHubPackVersionOf(loaded), _pack);
    final stored = (await store.read('packs/$_pack/catalog.json'))!;
    final semantic = (await store.read('packs/$_pack/semantic.json'))!;
    expect(_hash(stored), report['catalog']['sha256']);
    expect(_hash(semantic), report['semanticCatalog']['sha256']);

    expect(loaded.allActions.length, report['actions']);
    final ai = loaded.toAiCatalog();
    expect(ai.problems, isEmpty);

    final voice = CatalogVoiceIndex.fromBytes(stored);
    var guides = 0, clips = 0;
    for (final action in loaded.allActions) {
      final raw = action.raw;
      final files = raw['files'] as Map;
      expect(files.keys.toSet(), {'video', 'cover', 'thumbnail'}, reason: action.id);
      expect([files['video']['width'], files['video']['height']], [720, 1440], reason: action.id);
      final g = raw['voiceGuide'];
      final vf = (raw['voice'] is Map) ? (raw['voice'] as Map)['files'] as List? : null;
      if (g is! Map || g['status'] != 'ready' || vf == null || vf.isEmpty) {
        continue;
      }
      final guide = coach.PoseHubVoiceGuide.forAction(raw);
      expect(guide, isNotNull, reason: 'guide ${action.id}');
      guides++;
      final ids = <String>{'name', 'primaryCue'};
      for (final sec in ['set', 'reminders', 'steps']) {
        for (final it in (g[sec] as List? ?? const [])) {
          if (it is Map && it['clipId'] is String) ids.add(it['clipId'] as String);
        }
      }
      for (final lang in ['zh', 'en']) {
        for (final id in ids) {
          expect(voice.clip(action.id, id, lang), isNotNull, reason: '${action.id} $lang/$id');
          clips++;
        }
      }
    }
    // ignore: avoid_print
    print('R45_PREFLIGHT ${jsonEncode({'sdk': poseHubCatalogSdkVersion, 'channel': channel.name, 'pack': poseHubPackVersionOf(loaded), 'outcome': outcome.name, 'catalogSha256': _hash(stored), 'semanticCatalogSha256': _hash(semantic), 'parsedActions': loaded.allActions.length, 'aiActions': ai.length, 'guides': guides, 'clipsResolved': clips, 'requests': http.requests.length})}');
  });
}
