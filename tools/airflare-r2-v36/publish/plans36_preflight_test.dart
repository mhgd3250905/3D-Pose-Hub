// flare-plans-r5 在 r2-v36 上的 SDK plans 预检（plans 不重发，只核「r2-v36 目录 + 原样 r5 指针」组合），只给 SDK 1.0.2 起（1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）。
// 由 tools/airflare-r2-v35/publish/plans35_preflight_test.dart 改：基线换 r2-v35、pack 换 r2-v36、环境变量前缀 AF36_、结果行 PLANS36_PREFLIGHT；判定逐条不变
// （本批只改目录里 breaking-airflare 的 motionTrack.loop.segments，它不在任何计划里；plans 仍是 flare-plans-r5，min_catalog_pack r2-v31）。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（0.8.0 / 1.0.1 没有 plans API，编译不过，不要跑）：
//
//   本地（上传前；fake http 读本地文件）：
//     AF36_MODE=local AF36_PACK_DIR=<build_r2_v36 --out> AF36_BASE_DIR=<…/base-r2-v35> AF36_PLANS_DIR=<…/r2-v35 的 base-plans-r5> flutter test test/plans36_preflight_test.dart
//   线上（切某个渠道指针之后；真实网络，只读）：
//     AF36_MODE=online AF36_CHANNEL=dev|beta|stable AF36_BASE_DIR=<…/base-r2-v35> flutter test test/plans36_preflight_test.dart
//
// PoseHubCatalogUpdater.checkNow()（r2-v35 为本地当前版、空缓存）必须 updated，事件里有 plans.updated；然后
//   - planSnapshotFor('flare', catalogPack: r2-v36) = 指针 plans.sha256 的那份（flare-plans-r5、min_catalog_pack r2-v31 —— SDK 按 r<系列>-v<号> 数字比较，r2-v36 放行；
//     voice manifest = flare-plan-voice-r4，185 条）；planSnapshotFor('flare', catalogPack: r2-v30) 不是它（旧目录仍被拦）；
//   - general-warmup 25 项、18 stretch + 7 activation；计划里所有 drill / trainingDrill / secondaryStretchDrill 都在 r2-v36 的 AI catalog 里；
//   - 4 个热身 r4 项的 voiceKey 各恰好有自己那 1 条录音、不会被其他项选中；t-wall-leg-arc-swing 的 voiceCue = r2-v36 目录里它的主要领原句（该条目 r2-v36 未改）。
// 结果打印一行：PLANS36_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _newIds = ['t-wall-leg-arc-swing', 't-high-plank-back-kick', 't-prone-straight-leg-raise', 'glute-max-A-straight-line'];
const _fixId = 't-wall-leg-arc-swing';

class _FileHttp implements PoseHubCatalogHttpClient {
  _FileHttp(this.routes);
  final Map<String, String> routes;
  final unrouted = <String>[];
  @override
  Future<PoseHubCatalogHttpResponse> get(
    Uri uri, {
    Map<String, String> headers = const {},
    int maxBytes = 64 * 1024 * 1024,
  }) async {
    final path = routes[uri.toString()];
    if (path == null) {
      unrouted.add(uri.toString());
      throw SocketException('no route $uri');
    }
    return PoseHubCatalogHttpResponse(200, await File(path).readAsBytes());
  }
}

void main() {
  final env = Platform.environment;
  final baseDir = env['AF36_BASE_DIR']!;
  final mode = env['AF36_MODE'] ?? 'local';
  final dir = env['AF36_PACK_DIR'] ?? '';
  final expectPack = env['AF36_EXPECT_PACK'] ?? 'r2-v36';
  const expectPlans = 'flare-plans-r5';
  const expectMinPack = 'r2-v31';

  test('flare-plans-r5 on r2-v36 preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final PoseHubCatalogChannel channel;
    _FileHttp? http;
    Map<String, Object?> pointer;
    if (mode != 'local' && mode != 'online') throw ArgumentError('AF36_MODE 只能 local / online：$mode');
    if (mode == 'local') {
      pointer = jsonDecode(await File('$dir/pointer-preview.json').readAsString()) as Map<String, Object?>;
      final catUrl = pointer['catalog'] as String;
      final plans = pointer['plans'] as Map;
      final pd = env['AF36_PLANS_DIR']!;
      final pj = jsonDecode(await File('$pd/flare-plans.json').readAsString()) as Map;
      http = _FileHttp({
        'https://media.uuugk.win/pack/channels/dev.json': '$dir/pointer-preview.json',
        catUrl: '$dir/catalog.json',
        Uri.parse(catUrl).resolve('catalog/catalog.json').toString(): '$dir/catalog/catalog.json',
        plans['url'] as String: '$pd/flare-plans.json',
        (pj['voice_manifest'] as Map)['url'] as String: '$pd/flare-plan-voice-r4.manifest.json',
      });
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['AF36_CHANNEL'] ?? 'dev');
      final client = HttpClient();
      try {
        final req = await client.getUrl(Uri.parse('https://media.uuugk.win/pack/channels/${channel.name}.json'));
        req.headers.set('User-Agent', 'curl/8.5.0');
        req.headers.set('Cache-Control', 'no-cache');
        final res = await req.close();
        pointer = jsonDecode(await res.transform(utf8.decoder).join()) as Map<String, Object?>;
      } finally {
        client.close();
      }
    }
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
    final loaded = await readVerifiedPoseHubCatalog(store);
    final ptrPlans = (pointer['plans'] as Map?) ?? const {};
    final result = <String, Object?>{
      'mode': mode,
      'channel': channel.name,
      'sdk': poseHubCatalogSdkVersion,
      'outcome': outcome.name,
      'events': events.map((e) => e.toString()).toList(),
      'unrouted': http?.unrouted ?? const <String>[],
      'pointerPlans': ptrPlans['version'],
    };
    final problems = <String>[];
    void p(String s) {
      if (problems.length < 30) problems.add(s);
    }

    if (outcome != PoseHubCatalogUpdateOutcome.updated) p('outcome ${outcome.name}');
    if (!events.any((e) => e.name == PoseHubCatalogUpdateEvent.plansUpdated)) p('没有 plans.updated 事件');
    if (ptrPlans['version'] != expectPlans) p('指针 plans.version ${ptrPlans['version']} ≠ $expectPlans');
    if (loaded == null) {
      p('读回缓存目录失败');
    } else {
      final pack = poseHubPackVersionOf(loaded);
      result['pack'] = pack;
      if (pack != expectPack) p('pack $pack ≠ $expectPack');
      final catBytes = (await store.read('packs/$pack/catalog.json'))!;
      final semBytes = mode == 'local' ? await File('$dir/catalog/catalog.json').readAsBytes() : (await store.read('packs/$pack/semantic.json'))!;
      final ai = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes).toAiCatalog();
      final catRaw = jsonDecode(utf8.decode(catBytes)) as Map;
      final fixRaw = (catRaw['actions'] as List).cast<Map<String, Object?>>().firstWhere((a) => a['id'] == _fixId);
      final fixCue = ((fixRaw['cues'] as Map)['zh'] as List)[fixRaw['primaryCue'] as int] as String;
      final snap = await updater.planSnapshotFor('flare', catalogPack: pack);
      final old = await updater.planSnapshotFor('flare', catalogPack: 'r2-v30');
      if (snap == null) {
        p('planSnapshotFor(flare, $pack) = null（min_catalog_pack 拦住了 r2-v36？）');
      } else {
        result['plansVersion'] = snap.version;
        result['plansSha256'] = snap.id;
        result['minCatalogPack'] = snap.minCatalogPack;
        result['minSdk'] = snap.minSdk;
        result['voiceFiles'] = snap.voiceManifest.files.length;
        if (snap.version != expectPlans) p('plans version ${snap.version}');
        if (snap.id != ptrPlans['sha256']) p('plans sha ${snap.id} ≠ 指针 ${ptrPlans['sha256']}');
        if (snap.minCatalogPack != expectMinPack) p('min_catalog_pack ${snap.minCatalogPack} ≠ $expectMinPack');
        final plans = snap.plans.cast<Map<String, Object?>>();
        final warm = plans.firstWhere((x) => x['id'] == 'general-warmup');
        final items = (warm['items']! as List).cast<Map<String, Object?>>();
        final sections = <String, int>{};
        for (final it in items) {
          sections['${it['section']}'] = (sections['${it['section']}'] ?? 0) + 1;
        }
        result['warmupItems'] = items.length;
        result['sections'] = sections;
        result['activation'] = [for (final it in items) if (it['section'] == 'activation') it['drill']];
        if (items.length != 25 || sections['stretch'] != 18 || sections['activation'] != 7) p('general-warmup $sections');
        final unknown = <String>[];
        for (final pl in plans) {
          for (final it in [...(pl['items'] as List), ...((pl['strengtheningItems'] as List?) ?? const [])]) {
            for (final k in const ['drill', 'trainingDrill', 'secondaryStretchDrill']) {
              final id = (it as Map)[k];
              if (id is String && ai[id] == null) unknown.add('${pl['id']}:$id');
            }
          }
        }
        result['unknownDrills'] = unknown;
        if (unknown.isNotEmpty) p('plans drill 不在 AI catalog：$unknown');
        final fixItems = items.where((it) => it['drill'] == _fixId).toList();
        final cueOk = fixItems.length == 1 && fixItems.first['voiceCue'] == fixCue;
        result['fixCueMatchesCatalog'] = cueOk;
        if (!cueOk) p('$_fixId 的 voiceCue ${fixItems.map((x) => x['voiceCue']).toList()} ≠ 目录主要领 $fixCue（要发新 plans + 口播）');
        final keys = snap.voiceManifest.files.keys.map((x) => x.split('/').last.replaceFirst(RegExp(r'\.m4a$'), '')).toSet();
        // Flare trainer_voice.dart：_guideKey = voiceKey ?? supplemental.<plan>.<序号>；_planVoicePaths 选 == key 或以 key. 开头的录音。
        final clips = <String>[], missing = <String>[];
        final newKeys = <String>{};
        for (final it in items.where((it) => _newIds.contains(it['drill']))) {
          final vk = it['voiceKey'] as String?;
          final sel = vk == null ? <String>[] : keys.where((k) => k == vk || k.startsWith('$vk.')).toList();
          if (vk != null && sel.length == 1 && sel.first == vk && (it['voiceCue'] as String? ?? '').isNotEmpty) {
            clips.add('${it['drill']}:$vk');
            newKeys.add(vk);
          } else {
            missing.add('${it['drill']}:$vk:$sel');
          }
        }
        for (final pl in plans) {
          final all = [...(pl['items'] as List), ...((pl['strengtheningItems'] as List?) ?? const [])];
          for (var i = 0; i < all.length; i++) {
            final it = all[i] as Map;
            if (pl['id'] == 'general-warmup' && _newIds.contains(it['drill'])) continue;
            final g = it['voiceKey'] as String? ?? 'supplemental.${pl['id']}.${i + 1}';
            for (final k in newKeys) {
              if (k == g || k.startsWith('$g.')) missing.add('${pl['id']}:${i + 1} 会选中新口播 $k');
            }
          }
        }
        result['newVoiceClips'] = clips;
        result['newVoiceMissing'] = missing;
        if (missing.isNotEmpty || clips.length != _newIds.length) p('热身 r4 新项口播缺失或串项 $missing');
        if (snap.voiceManifest.files.length != 185) p('voice manifest ${snap.voiceManifest.files.length} 条 ≠ 185');
      }
      result['r2v30Snapshot'] = old?.version;
      if (old != null && old.id == snap?.id) p('r2-v30 目录也选中了 ${old.version}（min_catalog_pack 没拦住）');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('PLANS36_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
