// AF 渠道（pack/channels/af-plans/<渠道>.json）+ AF 计划包 af-plans-r1 在 r2-v39 上的 SDK 预检，只跑 SDK 1.0.4（bc1055e8 = AirFlare-App 锁的版本）。
// 由 tools/airflare-r2-v38/publish/afplans38_preflight_test.dart 改：pack r2-v39、基线 r2-v38、环境变量前缀 AF39_、结果行 AFPLANS39_PREFLIGHT；
// 另核 motionTrack 三个新描述：主轨道 r9g（r2-v39 对象，字节 / SHA 对）、motionTrack.loop r9g-loop-r1（r2-v39 对象，字节 / SHA 对）、
// motionTrack.deformation af-dev-r6-r2（描述 = 写死值；af-r6-deformation.json 与它引用的 29 个文件字节 / SHA 对；full / loop 源轨 SHA = 目录轨道）
// （local 读 AF39_PACK_DIR 下 media/… 与 AF39_TRACK_FILE / AF39_LOOP_FILE，online 按 downloadUrl 下载）；motionTrack.loop.segments 仍 = 写死 6 段。
// AirFlare-App 读法：PoseHubCatalogUpdateConfig(channel, channelBaseUri: 'https://media.uuugk.win/pack/channels/af-plans/')
// → 指针 plans 是 AF 描述（version 以 af-plans- 开头、url 文件名 af-plans.json）就原样交给 SDK → planSnapshotFor('af-plans', catalogPack: <当前目录>)
// → Catalog.readSnapshotPlans（snapshot.app 必须是 af-plans）。本测试走同一个 PoseHubCatalogUpdater：
//   本地（上传前；fake http 读本地文件，线上指针不读不写）：
//     AF39_MODE=local AF39_PACK_DIR=<build_r2_v39 --out> AF39_BASE_DIR=<…/base-r2-v38> AF39_PLANS_DIR=<…/r2-v35 的 base-plans-r5> AF39_TRACK_FILE=<…/tools/airflare-r2-v39/track/breaking-airflare-r9g.json> AF39_LOOP_FILE=<…/tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json> \
//       flutter test test/afplans39_preflight_test.dart
//   线上（写 pack/channels/af-plans/dev.json 之后；真实网络只读）：
//     AF39_MODE=online AF39_CHANNEL=dev AF39_BASE_DIR=<…/base-r2-v38> flutter test test/afplans39_preflight_test.dart
// 核：outcome updated、events 有 plans.updated、pack r2-v39、指针 plans = af-plans-r1；快照 app af-plans / version af-plans-r1 / sha = 指针 / min_catalog_pack r2-v34（≤ r2-v39 放行）/
// 96 个计划、必需的 af-warmup-t1 / af-warmup / af-warmup-t3 + af-cooldown-t1..t3 + 5 个新肌群 × 3 档都在、所有 drill 都在 r2-v39 AI catalog、热身三档、没有 pendingWarmupTiers、口播清单 185 条；
// r2-v33 目录不会选中它；phaseCovers 5 个 + onboardingFigure（r2-v34 对象：local 核描述 = r2-v38 原样，online 下载核字节）与 r9g 主轨道 / r9g-loop-r1 循环轨道字节 / SHA 对。
// 结果打印一行：AFPLANS39_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _afBase = 'https://media.uuugk.win/pack/channels/af-plans/';
const _afId = 'breaking-airflare';
// [phaseKey, startFrame, endFrame, coverFrame, wraps, parts]
const _loopSegments = <List<Object>>[
  ['loop3', 18, 58, 58, false, [[18, 58]]],
  ['loop1', 58, 102, 102, false, [[58, 102]]],
  ['loop2', 102, 142, 122, false, [[102, 142]]],
  ['loop3', 142, 180, 180, false, [[142, 180]]],
  ['loop1', 180, 226, 203, false, [[180, 226]]],
  ['loop2', 226, 266, 246, true, [[226, 248], [0, 18]]],
];
const _deformation = <String, Object>{
  'path': 'media/breaking-airflare/r2-v39/af-dev-r6-r2/af-r6-deformation.json',
  'bytes': 9718,
  'sha256': 'dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6',
  'assetName': 'af-r6-deformation.json',
  'contentType': 'application/json',
  'downloadUrl': 'https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/af-r6-deformation.json',
  'status': 'ready',
};
const _deformRefs = 29;

Map<String, List<Object?>> _deformRefMap(Object? o, [Map<String, List<Object?>>? acc]) {
  final out = acc ?? <String, List<Object?>>{};
  if (o is Map) {
    if (o['path'] is String && o['sha256'] is String) {
      out[o['path'] as String] = [o['bytes'], o['sha256']];
      return out;
    }
    for (final v in o.values) {
      _deformRefMap(v, out);
    }
  } else if (o is List) {
    for (final v in o) {
      _deformRefMap(v, out);
    }
  }
  return out;
}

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
  final baseDir = env['AF39_BASE_DIR']!;
  final mode = env['AF39_MODE'] ?? 'local';
  final dir = env['AF39_PACK_DIR'] ?? '';
  const expectPack = 'r2-v39';
  const expectMinPack = 'r2-v34';
  const expectPlans = 'af-plans-r1';

  test('af-plans-r1 on AF channel (r2-v39) preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    if (mode != 'local' && mode != 'online') throw ArgumentError('AF39_MODE 只能 local / online：$mode');
    final channel = mode == 'local' ? PoseHubCatalogChannel.dev : PoseHubCatalogChannel.values.byName(env['AF39_CHANNEL'] ?? 'dev');
    final config = PoseHubCatalogUpdateConfig(channel: channel, channelBaseUri: _afBase);
    _FileHttp? http;
    Map<String, Object?> pointer;
    if (mode == 'local') {
      pointer = jsonDecode(await File('$dir/pointer-preview-af.json').readAsString()) as Map<String, Object?>;
      final catUrl = pointer['catalog'] as String;
      final plans = pointer['plans'] as Map;
      final pd = env['AF39_PLANS_DIR']!;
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
      // phaseCovers / onboardingFigure（r2-v34 对象沿用）+ motionTrack 主轨道 r9g / motionTrack.loop r9g-loop-r1（r2-v39 新对象）+ motionTrack.loop.segments；AirFlare-App 读 raw['motionTrack']
      final mt = loaded.tryGet(_afId)?.raw['motionTrack'];
      final baseAf = ((jsonDecode(utf8.decode(baseCatalog)) as Map)['actions'] as List).firstWhere((a) => (a as Map)['id'] == _afId) as Map;
      final baseMt = baseAf['motionTrack'] as Map;
      var coverOk = 0;
      var onboardingOk = false, loopOk = false, trackOk = false;
      Future<bool> fileOk(Object? raw, {Object? baseDesc, bool kept = true, String localEnv = 'AF39_LOOP_FILE'}) async {
        try {
          final f = coach.PoseHubPackFile.fromJson(raw);
          if (mode == 'local' && kept) return jsonEncode(raw) == jsonEncode(baseDesc) && f.path.startsWith('media/$_afId/r2-v34/');
          final b = mode == 'local' ? await File(env[localEnv]!).readAsBytes() : await _download((raw as Map)['downloadUrl'] as String);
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
        loopOk = mt['loop'] is Map && (mt['loop'] as Map)['sha256'] == '31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2' &&
            (mt['loop'] as Map)['path'] == 'media/$_afId/r2-v39/$_afId.loop-track.json' && await fileOk(mt['loop'], kept: false);
        trackOk = mt['sha256'] == '2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a' && mt['revision'] == 'r9g' &&
            mt['path'] == 'media/$_afId/r2-v39/$_afId.track.json' && await fileOk(mt, kept: false, localEnv: 'AF39_TRACK_FILE');
      }
      result['trackFileOk'] = trackOk;
      if (!trackOk) p('motionTrack 主轨道（r9g）文件不对');
      result['phaseCoverFilesOk'] = coverOk;
      result['onboardingFileOk'] = onboardingOk;
      result['loopFileOk'] = loopOk;
      if (coverOk != 5 || !onboardingOk || !loopOk) p('phaseCovers $coverOk/5、onboarding $onboardingOk、loop $loopOk');
      final sg = mt is Map && mt['loop'] is Map ? (mt['loop'] as Map)['segments'] : null;
      final items = sg is Map ? ((sg['segments'] as List?) ?? const []).cast<Map<String, Object?>>() : const <Map<String, Object?>>[];
      final got = [for (final x in items) [x['phaseKey'], x['startFrame'], x['endFrame'], x['coverFrame'], x['wraps'], x['parts']]];
      final segOk = sg is Map && sg['display'] == 'equal-width' && sg['unit'] == 'loopTrackFrame' && sg['frames'] == 248 && jsonEncode(got) == jsonEncode(_loopSegments);
      result['loopSegments'] = items.length;
      result['loopSegmentsMatch'] = segOk;
      if (!segOk) p('motionTrack.loop.segments ${jsonEncode(got)} ≠ 写死值');
      // ---- motionTrack.deformation（AirFlare-App 读 raw['motionTrack']['deformation'] → PoseHubPackFile）
      final dm = mt is Map ? mt['deformation'] : null;
      var defDescOk = false, defFileOk = false, defTracksOk = false;
      var defRefsOk = 0, defRefs = 0;
      if (dm is! Map) {
        p('motionTrack.deformation 缺失');
      } else {
        defDescOk = jsonEncode(dm) == jsonEncode(_deformation);
        if (!defDescOk) p('motionTrack.deformation ${jsonEncode(dm)} ≠ 写死描述');
        try {
          final f = coach.PoseHubPackFile.fromJson(dm);
          final dirPath = f.path.substring(0, f.path.lastIndexOf('/') + 1);
          Future<List<int>> fetch(String rel) =>
              mode == 'local' ? File('$dir/$dirPath$rel').readAsBytes() : _download(f.downloadUri!.resolve(rel).toString());
          final db = await fetch('af-r6-deformation.json');
          defFileOk = db.length == f.bytes && sha256.convert(db).toString() == f.sha256;
          if (!defFileOk) p('af-r6-deformation.json ${db.length} ≠ ${f.bytes}');
          final dj = jsonDecode(utf8.decode(db)) as Map;
          final refs = _deformRefMap(dj);
          defRefs = refs.length;
          defTracksOk = dj['version'] == 'af-dev-r6-r2' && ((dj['full'] as Map)['source'] as Map)['sha256'] == (mt as Map)['sha256'] &&
              ((dj['loop'] as Map)['source'] as Map)['sha256'] == (mt['loop'] as Map)['sha256'];
          if (!defTracksOk) p('形变包 version / full / loop 源轨与目录轨道不一致');
          for (final e in refs.entries) {
            final b = await fetch(e.key);
            if (b.length == e.value[0] && sha256.convert(b).toString() == e.value[1]) {
              defRefsOk++;
            } else {
              p('形变包 ${e.key} 字节 / SHA 不对');
            }
          }
        } catch (e) {
          p('形变包读不到：$e');
        }
      }
      result['deformationDescriptorOk'] = defDescOk;
      result['deformationFileOk'] = defFileOk;
      result['deformationRefsOk'] = defRefsOk;
      result['deformationTracksMatchCatalog'] = defTracksOk;
      if (defRefs != _deformRefs || defRefsOk != _deformRefs) p('形变包引用 $defRefsOk/$defRefs ≠ $_deformRefs');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('AFPLANS39_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
