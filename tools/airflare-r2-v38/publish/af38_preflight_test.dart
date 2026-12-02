// r2-v38（r2-v37 的 breaking-airflare motionTrack.deformation 从 r5 描述换成 AF dev 形变包 af-dev-r6-r1 的运行时描述；包内 36 个文件是新上传对象；不渲染）SDK 目录预检。
// 由 tools/airflare-r2-v37/publish/af37_preflight_test.dart 改：基线 r2-v37、pack r2-v38、环境变量前缀 AF38_、结果行 AF38_PREFLIGHT；
// AF 只允许 motionTrack 变、且只允许 motionTrack.deformation 的值变（键位置不变；fixDiffPaths 只到 motionTrack.deformation 一层）；成片 / 循环轨道（含 segments）/ r9f 轨道 / 阶段封面 / 首启图仍是 r2-v35 / r2-v34 / r2-v33 对象
// （local 模式：r9f 轨道读 AF38_TRACK_FILE、循环轨道读 AF38_LOOP_FILE = 仓库原文件，成片 / 阶段封面 / 首启图核描述 = r2-v37 原样；online 按 downloadUrl 下载核字节）。
// 新增：旧 SDK 兼容 —— 基线与新目录都由本 SDK 解析出 300 个动作（parsedActions / baseParsedActions），AF 的成片 / 封面 / 缩略图 / 可用状态与 r2-v37 相同，
// motionTrack.deformation 以原始 JSON 原样保留在 action.raw 里、能被 PoseHubPackFile.fromJson 读成文件描述；
// 形变包：描述 = 写死值；af-r6-deformation.json 字节 / SHA 对（local 读 AF38_PACK_DIR 下的 media/…，online 按 downloadUrl 下载），它引用的 29 个文件按包内相对路径
// 解析（相对 af-r6-deformation.json 所在目录）逐个核字节 / SHA；full / loop 源轨 SHA = 目录里 motionTrack / motionTrack.loop 的 SHA。
// plans 另见 plans38_preflight_test.dart（1.0.2 起）。复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（六版各一遍）：
//   本地：AF38_MODE=local AF38_PACK_DIR=<build_r2_v38 --out> AF38_BASE_DIR=<…/base-r2-v37> AF38_PLANS_DIR=<…/r2-v35 的 base-plans-r5> \
//         AF38_TRACK_FILE=<…/breaking-airflare-r9f.json> AF38_LOOP_FILE=<…/breaking-airflare-r9f-loop.json> flutter test test/af38_preflight_test.dart
//   线上：AF38_MODE=online AF38_CHANNEL=dev AF38_BASE_DIR=<…/base-r2-v37> flutter test test/af38_preflight_test.dart
// 结果打印一行：AF38_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _afId = 'breaking-airflare';
const _count = 300;
const _allowed = {'motionTrack'};
const _prev = 'r2-v37';
const _coverKeys = ['122', '178', '348', '368', '426'];
const _trackPath = 'media/breaking-airflare/r2-v33/breaking-airflare.track.json';
const _trackSha = '5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351';
const _trackBytes = 686997;
const _trackFrames = 661;
const _keptStillPrefix = 'media/breaking-airflare/r2-v34/';
const _keptMediaPrefix = 'media/breaking-airflare/r2-v35/';
const _loopPath = 'media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json';
const _loopSha = 'a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1';
const _loopBytes = 262571;
const _loopFrames = 248;
// [phaseKey, nameZh, nameEn, startFrame, endFrame, coverFrame, wraps, parts]
const _loopSegments = <List<Object>>[
  ['loop3', '循环3 右手单撑接回', 'Loop 3 · Right-hand support & return', 18, 58, 58, false, [[18, 58]]],
  ['loop1', '循环1 左手单撑', 'Loop 1 · Left-hand support', 58, 102, 102, false, [[58, 102]]],
  ['loop2', '循环2 推地腾空', 'Loop 2 · Push off & airborne', 102, 142, 122, false, [[102, 142]]],
  ['loop3', '循环3 右手单撑接回', 'Loop 3 · Right-hand support & return', 142, 180, 180, false, [[142, 180]]],
  ['loop1', '循环1 左手单撑', 'Loop 1 · Left-hand support', 180, 226, 203, false, [[180, 226]]],
  ['loop2', '循环2 推地腾空', 'Loop 2 · Push off & airborne', 226, 266, 246, true, [[226, 248], [0, 18]]],
];
const _deformation = <String, Object>{
  'path': 'media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json',
  'bytes': 9718,
  'sha256': '4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b',
  'assetName': 'af-r6-deformation.json',
  'contentType': 'application/json',
  'downloadUrl': 'https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json',
  'status': 'ready',
};
const _deformRefs = 29;
const _prevDeformationSha = 'a254e2a43bfd7c5dc1a5cbc5feb305190f85662c44b6f488de0347d9ea457ac3'; // r2-v37 的 r5 描述（被替换）
const _segSource = 'hark-mhgd 2026-11-29 20:40 定：6 段等宽，标签循环1/2/3 轮转（开哥 20:38 要求首页进度条跟托马斯一样均匀分段）';
const _joints = [
  'pelvis', 'spineLower', 'spineUpper', 'torso', 'neck', 'head', 'leftScapula', 'leftUpperArm', 'leftForearm', 'leftHand',
  'rightScapula', 'rightUpperArm', 'rightForearm', 'rightHand', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot',
];
const _start = {'S1': 0, 'S2': 72, 'S3': 95, 'S4': 129, 'S5': 178};
const _angles = {'1': 303, '2': 315, '3': 335, '4': 345, '5': 369, '6': 388, '7': 401, '8': 418};
// phaseKey → [nameZh, nameEn, [[lap, start, end, cover], …]]
const _segments = <String, List<Object>>{
  'start1': ['起步1', 'Start 1', [[1, 0, 122, 122]]],
  'start2': ['起步2', 'Start 2', [[1, 122, 178, 178]]],
  'loop1': ['循环1 左手单撑', 'Loop 1 · Left-hand support', [[1, 178, 223, 223], [2, 304, 348, 348]]],
  'loop2': ['循环2 推地腾空', 'Loop 2 · Push off & airborne', [[1, 223, 264, 241], [2, 348, 388, 368]]],
  'loop3': ['循环3 右手单撑接回', 'Loop 3 · Right-hand support & return', [[1, 264, 304, 304], [2, 388, 426, 426]]],
};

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

Future<List<int>> _download(String url) async {
  final client = HttpClient();
  try {
    final req = await client.getUrl(Uri.parse(url));
    req.headers.set('User-Agent', 'curl/8.5.0');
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

int _sentences(Iterable<coach.PoseHubPackAction> actions) {
  var n = 0;
  for (final a in actions) {
    final g = a.voiceGuide;
    if (g == null) continue;
    for (final c in [...g.set, ...g.reminders, ...g.steps]) {
      if (c.clipId != null) n++;
    }
  }
  return n;
}

/// af-r6-deformation.json 里所有文件引用（带 path + sha256 的对象）：{包内相对路径: [bytes, sha256]}。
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

List<String> _diffPaths(Object? a, Object? b, String prefix, int depth) {
  if (jsonEncode(a) == jsonEncode(b)) return const [];
  if (depth == 0 || a is! Map || b is! Map) return [prefix];
  final out = <String>[];
  for (final k in {...a.keys.cast<String>(), ...b.keys.cast<String>()}) {
    out.addAll(_diffPaths(a[k], b[k], prefix.isEmpty ? k : '$prefix.$k', depth - 1));
  }
  return out..sort();
}

void main() {
  final env = Platform.environment;
  final baseDir = env['AF38_BASE_DIR']!;
  final mode = env['AF38_MODE'] ?? 'local';
  final dir = env['AF38_PACK_DIR'] ?? '';
  final expectPack = env['AF38_EXPECT_PACK'] ?? 'r2-v38';

  test('Air Flare motionTrack.deformation r2-v38 (af-dev-r6-r1) pack preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final localPack = poseHubPackVersionOf(local);
    final baseTop = jsonDecode(utf8.decode(baseCatalog)) as Map;
    final baseRaw = {
      for (final a in baseTop['actions'] as List) (a as Map)['id'] as String: a,
    };
    final baseSentences = _sentences(local.allActions);
    final baseParsed = local.allActions.length;
    final PoseHubCatalogChannel channel;
    _FileHttp? http;
    String? semPath;
    if (mode != 'local' && mode != 'online') throw ArgumentError('AF38_MODE 只能 local / online：$mode');
    if (mode == 'local') {
      final ptr = jsonDecode(await File('$dir/pointer-preview.json').readAsString()) as Map<String, Object?>;
      final catUrl = ptr['catalog'] as String;
      semPath = '$dir/catalog/catalog.json';
      final routes = {
        'https://media.uuugk.win/pack/channels/dev.json': '$dir/pointer-preview.json',
        catUrl: '$dir/catalog.json',
        Uri.parse(catUrl).resolve('catalog/catalog.json').toString(): semPath,
      };
      final plans = ptr['plans'];
      final pd = env['AF38_PLANS_DIR'];
      if (plans is Map && pd != null) {
        routes[plans['url'] as String] = '$pd/flare-plans.json';
        final pj = jsonDecode(await File('$pd/flare-plans.json').readAsString()) as Map;
        routes[(pj['voice_manifest'] as Map)['url'] as String] = '$pd/flare-plan-voice-r4.manifest.json';
      }
      http = _FileHttp(routes);
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['AF38_CHANNEL'] ?? 'dev');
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

    final result = <String, Object?>{
      'mode': mode,
      'channel': channel.name,
      'sdk': poseHubCatalogSdkVersion,
      'localPack': localPack,
      'outcome': outcome.name,
      'events': events.map((e) => e.toString()).toList(),
      'unrouted': http?.unrouted ?? const <String>[],
    };
    final problems = <String>[];
    void p(String s) {
      if (problems.length < 30) problems.add(s);
    }

    if (outcome != PoseHubCatalogUpdateOutcome.updated) p('outcome ${outcome.name}');
    if (loaded == null) {
      p('读回缓存目录失败');
    } else {
      final pack = poseHubPackVersionOf(loaded);
      result['pack'] = pack;
      if (pack != expectPack) p('pack $pack ≠ $expectPack');
      final catBytes = await store.read('packs/$pack/catalog.json');
      result['catalogSha256'] = sha256.convert(catBytes!).toString();
      result['catalogBytes'] = catBytes.length;
      final catTop = jsonDecode(utf8.decode(catBytes)) as Map;
      final topDiff = [
        for (final k in {...catTop.keys.cast<String>(), ...baseTop.keys.cast<String>()})
          if (k != 'actions' && jsonEncode(catTop[k]) != jsonEncode(baseTop[k])) k,
      ]..sort();
      result['topLevelDiff'] = topDiff;
      if (topDiff.join(',') != 'id,mediaDistribution,pack,previousPack,sourceCommit') p('顶层变了的键 $topDiff（应只有 pack 标识）');
      final mdDiff = _diffPaths(catTop['mediaDistribution'], baseTop['mediaDistribution'], 'mediaDistribution', 1);
      if (mdDiff.join(',') != 'mediaDistribution.note,mediaDistribution.version') p('mediaDistribution 变了的键 $mdDiff');
      if (catTop['previousPack'] != _prev) p('previousPack ${catTop['previousPack']}');
      final semBytes = semPath != null ? await File(semPath).readAsBytes() : await store.read('packs/$pack/semantic.json');
      var aiAf = true;
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        aiAf = ai[_afId] != null;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
        if (aiAf) p('AI catalog 里出现了 $_afId（训练说明待补，不该进 AI 教练）');
      }
      result['aiHasAf'] = aiAf;

      var untouchedDiff = 0, newMedia = 0, keptMedia = 0, badMedia = 0;
      var fixPaths = <String>[];
      var guides = 0, sentences = 0, missingClip = 0, textMismatch = 0;
      final changed = <String>[], outside = <String>[], noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id];
        if (old == null) {
          p('${a.id} 不在 $_prev');
          continue;
        }
        final keys = {...old.keys.cast<String>(), ...a.raw.keys};
        final diff = [for (final k in keys) if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) k]..sort();
        if (diff.isNotEmpty) changed.add(a.id);
        if (a.id != _afId) {
          untouchedDiff += diff.length;
          for (final k in diff) {
            p('${a.id} 未改动作字段 $k 与 $_prev 不同');
          }
        } else {
          outside.addAll(diff.where((k) => !_allowed.contains(k)));
          fixPaths = _diffPaths(a.raw, old, '', 2);
          if (fixPaths.join(',') != 'motionTrack.deformation') p('$_afId 变了的路径 $fixPaths（应只有 motionTrack.deformation）');
          // 旧 SDK 兼容：typed 字段与基线一致（SDK 不认识 deformation，只当原始 JSON 保留）
          final baseAct = local.tryGet(_afId)!;
          if (a.video.sha256 != baseAct.video.sha256 || a.cover.sha256 != baseAct.cover.sha256 || a.thumbnail.sha256 != baseAct.thumbnail.sha256 ||
              a.availableForApp != baseAct.availableForApp || a.availableForTraining != baseAct.availableForTraining) {
            p('$_afId 的成片 / 封面 / 缩略图 / 可用状态与 $_prev 不同（SDK 解析结果被新键影响）');
          }
          for (final f in [a.video, a.cover, a.thumbnail]) {
            if (f.path.startsWith('media/$_afId/$expectPack/')) {
              newMedia++;
              p('$_afId 媒体路径 ${f.path}（本批不换成片）');
            } else if (f.path.startsWith(_keptMediaPrefix)) {
              keptMedia++;
            } else {
              badMedia++;
              p('$_afId 媒体路径 ${f.path}');
            }
          }
          if (a.trainingDefinitionComplete || a.availableForTraining || !a.availableForApp) p('$_afId 应为训练说明待补、不可训练、App 可见');
          if (a.raw.containsKey('voice') || a.voiceGuide != null) p('$_afId 不应有语音 / voiceGuide');
        }
        final g = a.voiceGuide;
        if (g == null) {
          noGuide.add(a.id);
          continue;
        }
        guides++;
        final files = <String, String?>{};
        final voice = a.raw['voice'];
        if (voice is Map) {
          for (final f in (voice['files'] as List? ?? const [])) {
            if (f is Map) files['${f['clipId']}|${f['language']}'] = f['text'] as String?;
          }
        }
        for (final c in [...g.set, ...g.reminders, ...g.steps]) {
          if (c.clipId == null) continue;
          sentences++;
          for (final lang in const ['zh', 'en']) {
            final k = '${c.clipId}|$lang';
            if (!files.containsKey(k)) {
              missingClip++;
              p('${a.id} 缺语音 $k');
            } else if (files[k] != c.text(lang)) {
              textMismatch++;
              p('${a.id} 文字不一致 $k');
            }
          }
        }
      }
      if (outside.isNotEmpty) p('$_afId 改了不允许的字段 $outside');
      final complete = loaded.semanticCompleteActions.map((a) => a.id).toList();
      final pending = loaded.pendingActions.map((a) => a.id).toList();
      if (complete.contains(_afId)) p('$_afId 出现在 semanticCompleteActions');
      if (pending.join(',') != _afId) p('pendingActions = $pending（应只有 $_afId）');

      // ---- motionTrack（App 读 action.raw['motionTrack']）
      final mt = loaded.tryGet(_afId)?.raw['motionTrack'];
      var markersMatch = false, segmentsMatch = false, trackFileOk = false;
      int? trackFrames, segPhases, segCount, startMarkers, angleMarkers;
      String? trackRevision;
      if (mt is! Map) {
        p('$_afId 没有 motionTrack');
      } else {
        trackRevision = mt['revision'] as String?;
        if (mt['fps'] != 120 || mt['frames'] != _trackFrames || mt['revision'] != 'r9f') p('motionTrack fps/frames/revision ${mt['fps']}/${mt['frames']}/${mt['revision']}');
        if (mt['path'] != _trackPath) p('motionTrack path ${mt['path']}（应仍是 r2-v33 的 r9f 对象）');
        final oldMt = (baseRaw[_afId] as Map)['motionTrack'] as Map;
        final keysNow = mt.keys.cast<String>().toList(), keysOld = oldMt.keys.cast<String>().toList();
        if (keysNow.join(',') != keysOld.join(',') || keysNow.last != 'deformation') p('motionTrack 键 $keysNow ≠ $_prev（deformation 最后）');
        for (final k in keysOld) {
          if (k != 'deformation' && jsonEncode(mt[k]) != jsonEncode(oldMt[k])) p('motionTrack.$k 与 $_prev 不同（本批只换 deformation）');
        }
        if ((oldMt['deformation'] as Map?)?['sha256'] != _prevDeformationSha) p('$_prev 基线 motionTrack.deformation 不是 r5 描述 a254e2a4');
        if (mt['bytes'] != _trackBytes || mt['sha256'] != _trackSha) p('motionTrack bytes/sha ${mt['bytes']}/${mt['sha256']} 不是 r9f');
        final sk = mt['skeleton'];
        if (sk is! Map || sk['id'] != 'v5' || (sk['joints'] as List?)?.join(',') != _joints.join(',')) p('motionTrack skeleton 不是 V5 20 关节');
        final mk = mt['markers'];
        final st = mk is Map ? (mk['start'] as List?) ?? const [] : const [];
        final la = mk is Map ? ((mk['loopAngles'] as Map?)?['points'] as List?) ?? const [] : const [];
        final stGot = {for (final m in st) '${(m as Map)['id']}': m['frame']};
        final laGot = {for (final m in la) '${(m as Map)['id']}': m['frame']};
        startMarkers = stGot.length;
        angleMarkers = laGot.length;
        markersMatch = jsonEncode(stGot) == jsonEncode(_start) && jsonEncode(laGot) == jsonEncode(_angles) &&
            mk is Map && mk['unit'] == 'trackFrame' && (mk['loopAngles'] as Map?)?['lap'] == 2;
        if (!markersMatch) p('教学标记 $stGot / $laGot ≠ $_start / $_angles');
        final sg = mt['segments'];
        if (sg is! Map || sg['format'] != 'airflare-segments@1' || sg['unit'] != 'trackFrame' || sg['fps'] != 120) {
          p('motionTrack.segments 缺失或格式不对');
        } else {
          final phs = (sg['phases'] as List).cast<Map<String, Object?>>();
          segPhases = phs.length;
          segCount = phs.fold<int>(0, (n, x) => n + (x['segments'] as List).length);
          final got = {
            for (final x in phs)
              '${x['phaseKey']}': [
                x['nameZh'],
                x['nameEn'],
                [for (final s in (x['segments'] as List).cast<Map<String, Object?>>()) [s['lap'], s['startFrame'], s['endFrame'], s['coverFrame']]],
              ],
          };
          segmentsMatch = jsonEncode(got) == jsonEncode(_segments) && phs.map((x) => x['phaseKey']).join(',') == _segments.keys.join(',');
          if (!segmentsMatch) p('segments ${jsonEncode(got)} ≠ 写死值');
        }
        List<int>? tb;
        try {
          tb = mode == 'local' ? await File(env['AF38_TRACK_FILE']!).readAsBytes() : await _download(mt['downloadUrl'] as String);
        } catch (e) {
          p('读不到轨道文件：$e');
        }
        if (tb != null) {
          final tsha = sha256.convert(tb).toString();
          trackFileOk = tb.length == mt['bytes'] && tsha == mt['sha256'] && tsha == _trackSha;
          if (!trackFileOk) p('轨道文件 ${tb.length}/$tsha ≠ motionTrack ${mt['bytes']}/${mt['sha256']}');
          final tj = jsonDecode(utf8.decode(tb)) as Map;
          final frames = tj['frames'] as List;
          final badFrames = frames.where((f) => ((f as Map)['q'] as Map).keys.toSet().difference(_joints.toSet()).isNotEmpty ||
              _joints.any((j) => !(f['q'] as Map).containsKey(j))).length;
          trackFrames = frames.length;
          if (frames.length != _trackFrames || tj['fps'] != 120 || tj['id'] != _afId || badFrames != 0) {
            p('轨道文件 id/帧数/fps/关节 ${tj['id']}/${frames.length}/${tj['fps']}/坏帧 $badFrames');
          }
        }
      }
      // ---- phaseCovers / onboardingFigure（AirFlare-App 读法：raw['motionTrack']['phaseCovers'][coverFrame] → PoseHubPackFile）
      var coverOk = 0;
      var onboardingOk = false;
      List<String>? coverKeys;
      // r2-v34 的阶段封面 / 首启图沿用：local 核描述 = r2-v37 原样（不联网）；online 按 downloadUrl 下载核字节
      Future<bool> fileOk(Object? raw, String what, {Object? baseDesc}) async {
        try {
          final f = coach.PoseHubPackFile.fromJson(raw);
          if (!f.path.startsWith(_keptStillPrefix)) {
            p('$what 路径 ${f.path}（应仍是 r2-v34 对象）');
            return false;
          }
          if (mode == 'local') {
            final same = jsonEncode(raw) == jsonEncode(baseDesc);
            if (!same) p('$what 描述与 $_prev 不同');
            return same;
          }
          final b = await _download((raw as Map)['downloadUrl'] as String);
          final good = b.length == f.bytes && sha256.convert(b).toString() == f.sha256;
          if (!good) p('$what 文件 ${b.length}/${sha256.convert(b)} ≠ 描述 ${f.bytes}/${f.sha256}');
          return good;
        } catch (e) {
          p('$what 读不到：$e');
          return false;
        }
      }
      if (mt is Map) {
        final pc = mt['phaseCovers'];
        if (pc is! Map) {
          p('motionTrack.phaseCovers 缺失');
        } else {
          coverKeys = pc.keys.cast<String>().toList();
          if (coverKeys.join(',') != _coverKeys.join(',')) p('phaseCovers 键 $coverKeys ≠ $_coverKeys');
          final oldPc = ((baseRaw[_afId] as Map)['motionTrack'] as Map)['phaseCovers'] as Map;
          for (final e in pc.entries) {
            if (await fileOk(e.value, 'phaseCovers[${e.key}]', baseDesc: oldPc[e.key])) coverOk++;
          }
        }
        onboardingOk = await fileOk(mt['onboardingFigure'], 'onboardingFigure', baseDesc: ((baseRaw[_afId] as Map)['motionTrack'] as Map)['onboardingFigure']);
      }
      // ---- motionTrack.loop（AF 首页 3D 永续循环用；App 读法同 motionTrack 本体：PoseHubPackFile.fromJson）
      var loopTrackOk = false, loopFileOk = false, loopSegMatch = false, loopSegLock = false;
      int? loopSegCount;
      int? loopFrames;
      List<Object?>? loopRange;
      final lp = mt is Map ? mt['loop'] : null;
      if (lp is! Map) {
        p('motionTrack.loop 缺失');
      } else {
        try {
          final f = coach.PoseHubPackFile.fromJson(lp);
          final url = f.downloadUri;
          loopTrackOk = f.path == _loopPath && f.bytes == _loopBytes && f.sha256 == _loopSha && lp['frames'] == _loopFrames && lp['fps'] == 120 &&
              lp['format'] == 'pose-studio-anim@v3' && url != null && url.toString() == 'https://media.uuugk.win/pack/r2-v1/$_loopPath' &&
              jsonEncode((lp['source'] as Map?)?['range']) == '[246,493]' && (lp['videoMapping'] as Map?)?['videoFrames'] == 124;
          if (!loopTrackOk) p('motionTrack.loop 收据 ${f.path}/${f.bytes}/${f.sha256}/${lp['frames']}');
          final lb = mode == 'local' ? await File(env['AF38_LOOP_FILE']!).readAsBytes() : await _download(lp['downloadUrl'] as String);
          final lsha = sha256.convert(lb).toString();
          final lj = jsonDecode(utf8.decode(lb)) as Map;
          final frames = lj['frames'] as List;
          final badFrames = frames.where((x) => ((x as Map)['q'] as Map).keys.toSet().difference(_joints.toSet()).isNotEmpty ||
              _joints.any((j) => !(x['q'] as Map).containsKey(j))).length;
          final meta = lj['loop'] as Map?;
          loopFrames = frames.length;
          loopRange = (meta?['srcRange'] as List?)?.cast<Object?>();
          loopFileOk = lb.length == f.bytes && lsha == f.sha256 && lsha == _loopSha && frames.length == _loopFrames && lj['count'] == _loopFrames &&
              lj['fps'] == 120 && lj['id'] == _afId && badFrames == 0 && meta?['srcSha256'] == _trackSha && jsonEncode(meta?['srcRange']) == '[246,493]';
          if (!loopFileOk) p('循环轨道文件 ${lb.length}/$lsha 帧 ${frames.length} 坏帧 $badFrames 来源 ${meta?['srcSha256']} ${meta?['srcRange']}');
          // ---- motionTrack.loop.segments（r2-v37 加的，本批不变，照核）
          final sg = lp['segments'];
          if (sg is! Map) {
            p('motionTrack.loop.segments 缺失');
          } else {
            final items = ((sg['segments'] as List?) ?? const []).cast<Map<String, Object?>>();
            loopSegCount = items.length;
            final got = [
              for (final x in items) [x['phaseKey'], x['nameZh'], x['nameEn'], x['startFrame'], x['endFrame'], x['coverFrame'], x['wraps'], x['parts']],
            ];
            final idxOk = [for (var i = 0; i < items.length; i++) items[i]['index'] == i].every((v) => v);
            final names = {
              for (final ph in (((mt as Map)['segments'] as Map)['phases'] as List).cast<Map<String, Object?>>()) ph['phaseKey']: '${ph['nameZh']}|${ph['nameEn']}',
            };
            final namesOk = items.every((x) => names[x['phaseKey']] == '${x['nameZh']}|${x['nameEn']}');
            loopSegMatch = jsonEncode(got) == jsonEncode(_loopSegments) && idxOk && namesOk && sg['format'] == 'airflare-segments@1' &&
                sg['unit'] == 'loopTrackFrame' && sg['fps'] == 120 && sg['frames'] == _loopFrames && sg['revision'] == 'r9f-loop-r1' &&
                sg['display'] == 'equal-width' && sg['order'] == 'playback' && sg['source'] == _segSource && sg['seam'] is String && sg['boundary'] is String;
            if (!loopSegMatch) p('motionTrack.loop.segments ${jsonEncode(got)} ≠ 写死值（或头部 / 名称不对）');
            // 每段起点的锁地标记（frames[].lock = [左手, 右手]）
            String lk(int f) => jsonEncode((frames[f % _loopFrames] as Map)['lock']);
            loopSegLock = items.isNotEmpty;
            for (final x in items) {
              final f = x['startFrame'] as int;
              final cur = lk(f), prev = lk(f - 1 + _loopFrames);
              final bool good;
              if (x['phaseKey'] == 'loop2') {
                good = cur == '[false,false]' && prev != '[false,false]';
              } else if (x['phaseKey'] == 'loop3') {
                good = cur == '[false,true]';
              } else {
                good = cur == '[true,true]';
              }
              if (!good) {
                loopSegLock = false;
                p('segments[${x['index']}] 起点 $f 锁地 $cur（前一帧 $prev）与 ${x['phaseKey']} 不符');
              }
            }
          }
        } catch (e) {
          p('motionTrack.loop 读不到：$e');
        }
      }
      // ---- motionTrack.deformation（本批唯一改动；SDK 没有 typed 读取器，App 读 raw['motionTrack']['deformation']）
      var defDescOk = false, defParsed = false, defFileOk = false, defTracksOk = false;
      var defRefs = 0, defRefsOk = 0;
      final dm = mt is Map ? mt['deformation'] : null;
      if (dm is! Map) {
        p('motionTrack.deformation 缺失');
      } else {
        defDescOk = jsonEncode(dm) == jsonEncode(_deformation);
        if (!defDescOk) p('motionTrack.deformation ${jsonEncode(dm)} ≠ 写死描述（含键顺序）');
        try {
          final f = coach.PoseHubPackFile.fromJson(dm);
          defParsed = f.path == _deformation['path'] && f.bytes == _deformation['bytes'] && f.sha256 == _deformation['sha256'] &&
              f.downloadUri?.toString() == _deformation['downloadUrl'];
          if (!defParsed) p('PoseHubPackFile.fromJson(deformation) = ${f.path}/${f.bytes}/${f.sha256}/${f.downloadUri}');
          final url = dm['downloadUrl'] as String;
          Future<List<int>> fetch(String rel) async {
            // rel = 包内相对路径；local 读 AF38_PACK_DIR/<catalog path 目录>/rel，online 按 downloadUrl 所在目录解析
            if (mode == 'local') {
              final dirPath = (dm['path'] as String).substring(0, (dm['path'] as String).lastIndexOf('/') + 1);
              return File('$dir/$dirPath$rel').readAsBytes();
            }
            return _download(Uri.parse(url).resolve(rel).toString());
          }
          final db = await fetch('af-r6-deformation.json');
          defFileOk = db.length == f.bytes && sha256.convert(db).toString() == f.sha256;
          if (!defFileOk) p('af-r6-deformation.json ${db.length}/${sha256.convert(db)} ≠ 描述');
          final dj = jsonDecode(utf8.decode(db)) as Map;
          if (dj['format'] != 'posehub.motion-deformation/1' || dj['version'] != 'af-dev-r6-r1' || dj['actionId'] != _afId || dj['pathBase'] != 'packageRoot') p('af-r6-deformation.json format / version / actionId / pathBase 不对');
          final refs = _deformRefMap(dj);
          defRefs = refs.length;
          for (final e in refs.entries) {
            try {
              final b = await fetch(e.key);
              if (b.length == e.value[0] && sha256.convert(b).toString() == e.value[1]) {
                defRefsOk++;
              } else {
                p('形变包 ${e.key} ${b.length}/${sha256.convert(b)} ≠ ${e.value}');
              }
            } catch (err) {
              p('形变包 ${e.key} 读不到：$err');
            }
          }
          final full = dj['full'] as Map?, loop = dj['loop'] as Map?;
          defTracksOk = mt is Map && (full?['source'] as Map?)?['sha256'] == mt['sha256'] && (loop?['source'] as Map?)?['sha256'] == (mt['loop'] as Map?)?['sha256'] &&
              full?['frames'] == mt['frames'] && loop?['frames'] == (mt['loop'] as Map?)?['frames'];
          if (!defTracksOk) p('形变包 full / loop 源轨与目录 motionTrack / motionTrack.loop 不一致');
        } catch (e) {
          p('motionTrack.deformation 读不到：$e');
        }
      }
      final af = loaded.tryGet(_afId);
      final rh = af?.raw['rhythm'] as Map?;
      if (rh?['frames'] != 124 || rh?['coverFrame'] != 61) p('rhythm frames/coverFrame ${rh?['frames']}/${rh?['coverFrame']} ≠ 124/61');
      result.addAll({
        'phaseCoverKeys': coverKeys,
        'loopTrackOk': loopTrackOk,
        'loopFileOk': loopFileOk,
        'loopFrames': loopFrames,
        'loopSourceRange': loopRange,
        'loopSegments': loopSegCount,
        'loopSegmentsMatch': loopSegMatch,
        'loopSegmentsLockOk': loopSegLock,
        'fixDiffPaths': fixPaths,
        'deformationDescriptorOk': defDescOk,
        'deformationParsedByPackFile': defParsed,
        'deformationFileOk': defFileOk,
        'deformationRefs': defRefs,
        'deformationRefsOk': defRefsOk,
        'deformationTracksMatchCatalog': defTracksOk,
        'parsedActions': loaded.allActions.length,
        'baseParsedActions': baseParsed,
        'videoFrames': rh?['frames'],
        'coverFrame': rh?['coverFrame'],
        'phaseCoverFilesOk': coverOk,
        'onboardingFileOk': onboardingOk,
        'actions': loaded.allActions.length,
        'changedActions': changed,
        'untouchedFieldDiff': untouchedDiff,
        'fixFieldsOutsideAllowed': outside,
        'newMediaFiles': newMedia,
        'keptMediaFiles': keptMedia,
        'badMediaFiles': badMedia,
        'semanticComplete': complete.length,
        'pending': pending,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'baseGuideSentences': baseSentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
        'trackRevision': trackRevision,
        'trackFileOk': trackFileOk,
        'trackFrames': trackFrames,
        'startMarkers': startMarkers,
        'loopAngleMarkers': angleMarkers,
        'markersMatch': markersMatch,
        'segmentPhases': segPhases,
        'segmentCount': segCount,
        'segmentsMatch': segmentsMatch,
      });
      if (loaded.allActions.length != _count) p('动作数 ${loaded.allActions.length} ≠ $_count');
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 $_prev 不同');
      if (changed.join(',') != _afId) p('变了的动作 $changed（应只有 $_afId）');
      if (newMedia != 0 || keptMedia != 3) p('新成片 $newMedia ≠ 0 或沿用成片 $keptMedia ≠ 3');
      if (defRefs != _deformRefs || defRefsOk != _deformRefs) p('形变包引用 $defRefsOk/$defRefs ≠ $_deformRefs');
      if (baseParsed != _count) p('基线解析动作数 $baseParsed ≠ $_count');
      if (coverOk != 5) p('phaseCovers 文件通过 $coverOk ≠ 5');
      if (!onboardingOk) p('onboardingFigure 文件不对');
      if (complete.length != _count - 1) p('semanticComplete ${complete.length}');
      if (noGuide.join(',') != _afId) p('voiceGuide 为空的动作 $noGuide（应只有 $_afId）');
      if (sentences != baseSentences) p('讲解句 $sentences ≠ 基线 $baseSentences（本批不加句子）');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('AF38_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
