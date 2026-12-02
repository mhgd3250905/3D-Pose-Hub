// r2-v33（r2-v32 + Air Flare breaking-airflare 换轨 r9f、13 个标记新帧号、motionTrack.segments、新成片）SDK 目录预检。
// 由 tools/flare-warmup-r2-v32/publish/warmup32_preflight_test.dart（只换一个动作的核法）+ tools/airflare-r2-v30/publish/airflare_preflight_test.dart
// （训练说明待补的 AF、motionTrack 轨道与标记）合并改出。plans 另见 plans33_preflight_test.dart（1.0.2 起）。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（六版各一遍：0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：
//
//   本地（上传前；fake http 读本地目录文件，线上指针不读不写）：
//     AF33_MODE=local（默认） AF33_PACK_DIR=<build_r2_v33 --out> AF33_BASE_DIR=<tools/airflare-r2-v33/publish/base-r2-v32> \
//       AF33_PLANS_DIR=<tools/airflare-r2-v33/publish/base-plans-r5> flutter test test/af33_preflight_test.dart
//   线上（切某个渠道指针之后；真实网络读该渠道线上指针，只读）：
//     AF33_MODE=online AF33_CHANNEL=dev|beta|stable AF33_BASE_DIR=<…/base-r2-v32> flutter test test/af33_preflight_test.dart
//
// 把 r2-v32 注入为本地当前版 → 用 <out>/pointer-preview.json 当作 dev 渠道（只在 fake http 里；plans 与口播清单路由到 base-plans-r5/ 的线上原字节）/
// 或真实读线上渠道 → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v33，300 个动作，顺序与 r2-v32 相同；除 breaking-airflare 外 299 个 raw JSON 逐字段相同（untouchedFieldDiff = 0）；
//   - breaking-airflare 只改 rhythm / source / revision / trainingSemantics / sourceRevision / mediaRevision / packRevision / repairReason / files / motionTrack
//     （fixFieldsOutsideAllowed = []）；video / cover / thumbnail 在 media/breaking-airflare/r2-v33/（newMediaFiles = 3）；仍训练说明待补（pending，不在 AI catalog）、
//     App 可见、无语音 / voiceGuide；
//   - motionTrack（App 读 action.raw['motionTrack']）：r9f（fps 120、frames 661、revision r9f、path media/breaking-airflare/r2-v33/breaking-airflare.track.json）；
//     13 个标记帧号与写死值相同；segments = airflare-segments@1、5 个 phaseKey、中英名、8 段帧号与写死值相同；
//     轨道文件本身：local 读 <out>/<path>，online 按 downloadUrl 真实下载（只读），字节数与 SHA 必须与 motionTrack 相同（= r9f 原字节），661 帧 × V5 20 关节；
//   - 299 个有 voiceGuide 的动作讲解句中英都有 voice.files 且文字一致；讲解句总数 = r2-v32 基线（本批不加句子）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验并能转成 AI catalog（semantic 逐字节 = r2-v32）。
// 结果打印一行：AF33_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _afId = 'breaking-airflare';
const _count = 300;
const _allowed = {
  'rhythm', 'source', 'revision', 'trainingSemantics', 'sourceRevision', 'mediaRevision', 'packRevision', 'repairReason', 'files', 'motionTrack',
};
const _trackSha = '5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351';
const _trackBytes = 686997;
const _trackFrames = 661;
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

void main() {
  final env = Platform.environment;
  final baseDir = env['AF33_BASE_DIR']!;
  final mode = env['AF33_MODE'] ?? 'local';
  final dir = env['AF33_PACK_DIR'] ?? '';
  final expectPack = env['AF33_EXPECT_PACK'] ?? 'r2-v33';

  test('Air Flare r9f r2-v33 pack preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final localPack = poseHubPackVersionOf(local);
    final baseRaw = {
      for (final a in (jsonDecode(utf8.decode(baseCatalog)) as Map)['actions'] as List) (a as Map)['id'] as String: a,
    };
    final baseSentences = _sentences(local.allActions);
    final PoseHubCatalogChannel channel;
    _FileHttp? http;
    String? semPath;
    if (mode != 'local' && mode != 'online') throw ArgumentError('AF33_MODE 只能 local / online：$mode');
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
      final pd = env['AF33_PLANS_DIR'];
      if (plans is Map && pd != null) {
        routes[plans['url'] as String] = '$pd/flare-plans.json';
        final pj = jsonDecode(await File('$pd/flare-plans.json').readAsString()) as Map;
        routes[(pj['voice_manifest'] as Map)['url'] as String] = '$pd/flare-plan-voice-r4.manifest.json';
      }
      http = _FileHttp(routes);
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['AF33_CHANNEL'] ?? 'dev');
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

      var untouchedDiff = 0, newMedia = 0, badMedia = 0;
      var guides = 0, sentences = 0, missingClip = 0, textMismatch = 0;
      final changed = <String>[], outside = <String>[], noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id];
        if (old == null) {
          p('${a.id} 不在 r2-v32');
          continue;
        }
        final keys = {...old.keys.cast<String>(), ...a.raw.keys};
        final diff = [for (final k in keys) if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) k]..sort();
        if (diff.isNotEmpty) changed.add(a.id);
        if (a.id != _afId) {
          untouchedDiff += diff.length;
          for (final k in diff) {
            p('${a.id} 未改动作字段 $k 与 r2-v32 不同');
          }
        } else {
          outside.addAll(diff.where((k) => !_allowed.contains(k)));
          if (!diff.contains('files') || !diff.contains('motionTrack')) p('$_afId 成片或轨道没换');
          for (final f in [a.video, a.cover, a.thumbnail]) {
            if (f.path.startsWith('media/$_afId/$expectPack/')) {
              newMedia++;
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
        if (mt['path'] != 'media/$_afId/$expectPack/$_afId.track.json') p('motionTrack path ${mt['path']}');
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
          tb = mode == 'local' ? await File('$dir/${mt['path']}').readAsBytes() : await _download(mt['downloadUrl'] as String);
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
      result.addAll({
        'actions': loaded.allActions.length,
        'changedActions': changed,
        'untouchedFieldDiff': untouchedDiff,
        'fixFieldsOutsideAllowed': outside,
        'newMediaFiles': newMedia,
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
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 r2-v32 不同');
      if (changed.join(',') != _afId) p('变了的动作 $changed（应只有 $_afId）');
      if (newMedia != 3) p('新媒体 $newMedia ≠ 3');
      if (complete.length != _count - 1) p('semanticComplete ${complete.length}');
      if (noGuide.join(',') != _afId) p('voiceGuide 为空的动作 $noGuide（应只有 $_afId）');
      if (sentences != baseSentences) p('讲解句 $sentences ≠ 基线 $baseSentences（本批不加句子）');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('AF33_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
