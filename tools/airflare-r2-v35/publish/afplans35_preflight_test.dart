// AF 渠道（pack/channels/af-plans/<渠道>.json）+ AF 计划包 af-plans-r1 在 r2-v35 上的 SDK 预检，只跑 SDK 1.0.4（bc1055e8 = AirFlare-App 锁的版本）。
// AirFlare-App（qua/af-content-r2 @42bc4596；计划来源 codex/af-home-hub-r3 @cad2a39）读法：PoseHubCatalogUpdateConfig(channel, channelBaseUri: 'https://media.uuugk.win/pack/channels/af-plans/')
// → 指针 plans 是 AF 描述（version 以 af-plans- 开头、url 文件名 af-plans.json）就原样交给 SDK → planSnapshotFor('af-plans', catalogPack: <当前目录>)
// → Catalog.readSnapshotPlans（snapshot.app 必须是 af-plans）。本测试走同一个 PoseHubCatalogUpdater：
//   本地（上传前；fake http 读本地文件，线上指针不读不写）：
//     AF35_MODE=local AF35_PACK_DIR=<build_r2_v35 --out> AF35_BASE_DIR=<…/base-r2-v34> AF35_PLANS_DIR=<…/base-plans-r5> flutter test test/afplans35_preflight_test.dart
//   线上（写 pack/channels/af-plans/dev.json 之后；真实网络只读）：
//     AF35_MODE=online AF35_CHANNEL=dev AF35_BASE_DIR=<…/base-r2-v34> flutter test test/afplans35_preflight_test.dart
// 核：outcome updated、events 有 plans.updated、pack r2-v35、指针 plans = af-plans-r1；快照 app af-plans / version af-plans-r1 / sha = 指针 / min_catalog_pack r2-v34（≤ r2-v35 放行）/
// 96 个计划、必需的 af-warmup-t1 / af-warmup / af-warmup-t3 + af-cooldown-t1..t3 + 5 个新肌群 × 3 档都在、所有 drill / trainingDrill / secondaryStretchDrill 都在 r2-v35 AI catalog、
// 热身三档在 plans 里（kind warmup，tier 1/2/3 依次 af-warmup-t1 / af-warmup / af-warmup-t3）、没有 pendingWarmupTiers、口播清单 185 条；r2-v33 目录不会选中它；phaseCovers 5 个 + onboardingFigure（r2-v34 对象：local 核描述 = r2-v34 原样，online 下载核字节）
// 与 motionTrack.loop 循环轨道（local 读 <out>/<path>，online 下载）字节 / SHA 对。
// 结果打印一行：AFPLANS35_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _afBase = 'https://media.uuugk.win/pack/channels/af-plans/';
const _afId = 'breaking-airflare';
final _required = [
  'af-warmup-t1', 'af-warmup', 'af-warmup-t3', 'af-cooldown-t1', 'af-cooldown-t2', 'af-cooldown-t3',
  for (final g in ['rotator-cuff', 'chest', 'lats', 'quadriceps', 'hamstrings']) for (final t in [1, 2, 3]) 'af-muscle-$g-t$t',
];

class _FileHttp implements PoseHubCatalogHttpClient {
  _FileHttp(this.routes);
  final Map<String, String> routes;
  final unrouted = <String>[];
  @override
  Future<PoseHubCatalogHttpResponse> get(Uri uri, {Map<String, String> headers = const {}, int maxBytes = 64 * 1024 * 1024}) async {
    final path = routes[uri.toString()];
    if (path == null) {
      unrouted.add(uri.toString());
      throw SocketException('no route $uri');
    }
    return PoseHubCatalogHttpResponse(200, await File(path).readAsBytes());
  }
}

Future<List<int>> _download(String url) async {
  final client = HttpClient();
  try {
    final req = await client.getUrl(Uri.parse(url));
    req.headers.set('User-Agent', 'curl/8.5.0');
    req.headers.set('Cache-Control', 'no-cache');
    final res = await req.close();
    if (res.statusCode != 200) throw HttpException('HTTP ${res.statusCode} $url');
    final out = <int>[];
    await for (final c in res) {
      out.addAll(c);
    }
    return out;
  } finally {
    client.close();
  }
}

void main() {
  final env = Platform.environment;
  final baseDir = env['AF35_BASE_DIR']!;
  final mode = env['AF35_MODE'] ?? 'local';
  final dir = env['AF35_PACK_DIR'] ?? '';
  const expectPack = 'r2-v35';
  const expectMinPack = 'r2-v34';
  const expectPlans = 'af-plans-r1';

  test('af-plans-r1 on AF channel (r2-v35) preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    if (mode != 'local' && mode != 'online') throw ArgumentError('AF35_MODE 只能 local / online：$mode');
    final channel = mode == 'local' ? PoseHubCatalogChannel.dev : PoseHubCatalogChannel.values.byName(env['AF35_CHANNEL'] ?? 'dev');
    final config = PoseHubCatalogUpdateConfig(channel: channel, channelBaseUri: _afBase);
    _FileHttp? http;
    Map<String, Object?> pointer;
    if (mode == 'local') {
      pointer = jsonDecode(await File('$dir/pointer-preview-af.json').readAsString()) as Map<String, Object?>;
      final catUrl = pointer['catalog'] as String;
      final plans = pointer['plans'] as Map;
      final pd = env['AF35_PLANS_DIR']!;
      final aj = jsonDecode(await File('$dir/af-plans/af-plans-r1/af-plans.json').readAsString()) as Map;
      http = _FileHttp({
        config.pointerUri.toString(): '$dir/pointer-preview-af.json',
        catUrl: '$dir/catalog.json',
        Uri.parse(catUrl).resolve('catalog/catalog.json').toString(): '$dir/catalog/catalog.json',
        plans['url'] as String: '$dir/af-plans/af-plans-r1/af-plans.json',
        (aj['voice_manifest'] as Map)['url'] as String: '$pd/flare-plan-voice-r4.manifest.json',
      });
    } else {
      pointer = jsonDecode(utf8.decode(await _download(config.pointerUri.toString()))) as Map<String, Object?>;
    }
    final store = MemoryPoseHubCatalogStore();
    final events = <PoseHubCatalogUpdateEvent>[];
    final updater = PoseHubCatalogUpdater(config: config, store: store, http: http, loadLocal: () async => local, onEvent: events.add);
    final outcome = await updater.checkNow();
    final loaded = await readVerifiedPoseHubCatalog(store);
    final ptrPlans = (pointer['plans'] as Map?) ?? const {};
    final result = <String, Object?>{
      'mode': mode,
      'channel': channel.name,
      'channelBase': _afBase,
      'pointerUri': config.pointerUri.toString(),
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
      result['catalogSha256'] = sha256.convert(catBytes).toString();
      final semBytes = mode == 'local' ? await File('$dir/catalog/catalog.json').readAsBytes() : (await store.read('packs/$pack/semantic.json'))!;
      final ai = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes).toAiCatalog();
      final snap = await updater.planSnapshotFor('af-plans', catalogPack: pack);
      final older = await updater.planSnapshotFor('af-plans', catalogPack: 'r2-v33');
      result['olderCatalogBlocked'] = older == null || older.id != snap?.id;
      if (older != null && older.id == snap?.id) p('r2-v33 目录也选中了 ${older.version}（min_catalog_pack 没拦住）');
      if (snap == null) {
        p('planSnapshotFor(af-plans, $pack) = null');
      } else {
        result['plansApp'] = snap.app;
        result['plansVersion'] = snap.version;
        result['plansSha256'] = snap.id;
        result['minCatalogPack'] = snap.minCatalogPack;
        result['voiceFiles'] = snap.voiceManifest.files.length;
        if (snap.app != 'af-plans' || snap.version != expectPlans) p('快照 app / version ${snap.app} / ${snap.version}');
        if (snap.id != ptrPlans['sha256']) p('plans sha ${snap.id} ≠ 指针 ${ptrPlans['sha256']}');
        if (snap.minCatalogPack != expectMinPack) p('min_catalog_pack ${snap.minCatalogPack} ≠ $expectMinPack');
        final plans = snap.plans.cast<Map<String, Object?>>();
        final ids = plans.map((x) => x['id'] as String).toList();
        result['planCount'] = plans.length;
        result['requiredPlansMissing'] = [for (final r in _required) if (!ids.contains(r)) r];
        if (plans.length != 96 || (result['requiredPlansMissing'] as List).isNotEmpty) p('计划 ${plans.length} 个，缺 ${result['requiredPlansMissing']}');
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
        if (unknown.isNotEmpty) p('af-plans drill 不在 AI catalog：$unknown');
        final pend = snap.planPack.raw['pendingWarmupTiers'];
        result['pendingWarmupTiers'] = pend is Map ? [for (final x in (pend['plans'] as List)) (x as Map)['id']] : null;
        if (pend != null) p('还带 pendingWarmupTiers（cad2a39 已移进 plans）');
        final warm = [for (final pl in plans) if (pl['kind'] == 'warmup') '${pl['id']}:${pl['tier']}'];
        result['warmupTiers'] = warm;
        if (warm.join(',') != 'af-warmup-t1:1,af-warmup:2,af-warmup-t3:3') p('热身三档 $warm');
        if (snap.voiceManifest.files.length != 185) p('voice manifest ${snap.voiceManifest.files.length} 条 ≠ 185');
      }
      // phaseCovers / onboardingFigure（r2-v34 对象沿用）+ motionTrack.loop（r2-v35 新对象）；AirFlare-App 读 raw['motionTrack']
      final mt = loaded.tryGet(_afId)?.raw['motionTrack'];
      final baseAf = ((jsonDecode(utf8.decode(baseCatalog)) as Map)['actions'] as List).firstWhere((a) => (a as Map)['id'] == _afId) as Map;
      final baseMt = baseAf['motionTrack'] as Map;
      var coverOk = 0;
      var onboardingOk = false, loopOk = false;
      Future<bool> fileOk(Object? raw, {Object? baseDesc, bool kept = true}) async {
        try {
          final f = coach.PoseHubPackFile.fromJson(raw);
          if (mode == 'local' && kept) return jsonEncode(raw) == jsonEncode(baseDesc) && f.path.startsWith('media/$_afId/r2-v34/');
          final b = mode == 'local' ? await File('$dir/${f.path}').readAsBytes() : await _download((raw as Map)['downloadUrl'] as String);
          return b.length == f.bytes && sha256.convert(b).toString() == f.sha256;
        } catch (e) {
          p('文件读不到：$e');
          return false;
        }
      }
      if (mt is Map && mt['phaseCovers'] is Map) {
        for (final e in (mt['phaseCovers'] as Map).entries) {
          if (await fileOk(e.value, baseDesc: (baseMt['phaseCovers'] as Map)[e.key])) coverOk++;
        }
        onboardingOk = await fileOk(mt['onboardingFigure'], baseDesc: baseMt['onboardingFigure']);
        loopOk = mt['loop'] is Map && (mt['loop'] as Map)['sha256'] == 'a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1' && await fileOk(mt['loop'], kept: false);
      }
      result['phaseCoverFilesOk'] = coverOk;
      result['onboardingFileOk'] = onboardingOk;
      result['loopFileOk'] = loopOk;
      if (coverOk != 5 || !onboardingOk || !loopOk) p('phaseCovers $coverOk/5、onboarding $onboardingOk、loop $loopOk');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('AFPLANS35_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
