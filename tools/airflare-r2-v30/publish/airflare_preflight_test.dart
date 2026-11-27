// r2-v30（Air Flare：r2-v29 + 追加 breaking-airflare 1 个）SDK 预检。由 tools/fingers-out-r1/publish/fingers_preflight_test.dart（r2-v29）改：
// 只换版本、名单、环境变量前缀，另加 Air Flare 特有的核对（训练说明待补的动作、motionTrack 轨道与教学标记）。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（六版各一遍：0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：
//
//   本地（上传前；fake http 读本地目录文件，线上指针不读不写）：
//     AFP_MODE=local（默认） AFP_PACK_DIR=<build_r2_v30 --out> AFP_BASE_DIR=<tools/airflare-r2-v30/publish/base-r2-v29> \
//       flutter test test/airflare_preflight_test.dart
//   线上（切某个渠道指针之后；真实网络读该渠道线上指针，只读）：
//     AFP_MODE=online AFP_CHANNEL=dev|beta|stable AFP_BASE_DIR=<…/base-r2-v29> flutter test test/airflare_preflight_test.dart
//
// 把 r2-v29 注入为本地当前版 → 用 <out>/pointer-preview.json 当作 dev 渠道（只在 fake http 里）/ 或真实读线上渠道
// → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v30，296 个动作；前 295 个顺序与 r2-v29 相同、raw JSON 逐字段相同（untouchedFieldDiff = 0，含媒体、语音）；
//   - 新 1 个 breaking-airflare：video/cover/thumbnail 在 media/breaking-airflare/r2-v30/ 下（newMediaFiles = 3）；
//     trainingDefinitionComplete=false、availableForTraining=false（训练说明待补）：不在 semanticCompleteActions（动作库 / AI 教练读这个），
//     在 pendingActions；AI catalog 里没有它、problems 0；
//   - motionTrack：raw 里能读到；path / downloadUrl / bytes / sha256 / fps 120 / frames 621；起步标记 S1–S5、循环角度 1–8（第 2 圈）帧号与写死值相同；
//     轨道文件本身：local 读 <out>/media/…/breaking-airflare.track.json，online 按 downloadUrl 真实下载（只读），字节数与 SHA 必须与 motionTrack 相同，
//     且 V5 骨架 20 关节、621 帧；
//   - 其余 295 个动作 voiceGuide 可解析，讲解句中英都有 voice.files 且文字一致；讲解句总数 = r2-v29 基线算出来的同一个数（newGuideSentences = 0）；
//     breaking-airflare 没有 voiceGuide（noVoiceGuide = [breaking-airflare]）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验并能转成 AI catalog。
// 结果打印一行：AIRFLARE_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _newId = 'breaking-airflare';
const _oldCount = 295;
const _joints = [
  'pelvis', 'spineLower', 'spineUpper', 'torso', 'neck', 'head', 'leftScapula', 'leftUpperArm', 'leftForearm', 'leftHand',
  'rightScapula', 'rightUpperArm', 'rightForearm', 'rightHand', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot',
];
const _start = {'S1': 0, 'S2': 72, 'S3': 100, 'S4': 150, 'S5': 176};
const _angles = {1: 306, 2: 324, 3: 340, 4: 354, 5: 366, 6: 378, 7: 392, 8: 410};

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

void main() {
  final env = Platform.environment;
  final baseDir = env['AFP_BASE_DIR']!;
  final mode = env['AFP_MODE'] ?? 'local';
  final dir = env['AFP_PACK_DIR'] ?? '';
  final expectPack = env['AFP_EXPECT_PACK'] ?? 'r2-v30';

  test('Air Flare r2-v30 pack preflight', () async {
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
    if (mode != 'local' && mode != 'online') throw ArgumentError('AFP_MODE 只能 local / online：$mode');
    if (mode == 'local') {
      final ptr = jsonDecode(await File('$dir/pointer-preview.json').readAsString()) as Map<String, Object?>;
      final catUrl = ptr['catalog'] as String;
      semPath = '$dir/catalog/catalog.json';
      http = _FileHttp({
        'https://media.uuugk.win/pack/channels/dev.json': '$dir/pointer-preview.json',
        catUrl: '$dir/catalog.json',
        Uri.parse(catUrl).resolve('catalog/catalog.json').toString(): semPath,
      });
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['AFP_CHANNEL'] ?? 'dev');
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
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        result['aiHasNew'] = ai[_newId] != null;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
        if (ai[_newId] != null) p('AI catalog 里出现了 $_newId（训练说明待补的动作不该进 AI 教练）');
      }

      var untouchedDiff = 0, newMedia = 0, badMedia = 0;
      var guides = 0, sentences = 0, newSentences = 0, missingClip = 0, textMismatch = 0;
      final noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id] as Map?;
        final isNew = a.id == _newId;
        if (old != null) {
          final keys = {...old.keys.cast<String>(), ...a.raw.keys};
          for (final k in keys) {
            if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
              untouchedDiff++;
              p('${a.id} 未改动作字段 $k 与 r2-v29 不同');
            }
          }
        } else if (!isNew) {
          p('${a.id} 既不在 r2-v29 也不是 $_newId');
        }
        if (isNew) {
          for (final f in [a.video, a.cover, a.thumbnail]) {
            if (f.path.startsWith('media/${a.id}/$expectPack/')) {
              newMedia++;
            } else {
              badMedia++;
              p('${a.id} 媒体路径 ${f.path}');
            }
          }
          if (a.trainingDefinitionComplete || a.availableForTraining || !a.availableForApp) {
            p('$_newId 应为训练说明待补、不可训练、App 可见（complete=${a.trainingDefinitionComplete} training=${a.availableForTraining} app=${a.availableForApp}）');
          }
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
          if (isNew) newSentences++;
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
      // ---- 训练说明待补：不进动作库 / AI 教练读的 semanticCompleteActions
      final complete = loaded.semanticCompleteActions.map((a) => a.id).toList();
      final pending = loaded.pendingActions.map((a) => a.id).toList();
      if (complete.contains(_newId)) p('$_newId 出现在 semanticCompleteActions');
      if (pending.join(',') != _newId) p('pendingActions = $pending（应只有 $_newId）');
      // ---- motionTrack（App 读 action.raw['motionTrack']）
      final na = loaded.tryGet(_newId);
      final mt = na?.raw['motionTrack'];
      final track = <String, Object?>{};
      if (mt is! Map) {
        p('$_newId 没有 motionTrack');
      } else {
        track.addAll({'path': mt['path'], 'bytes': mt['bytes'], 'sha256': mt['sha256'], 'fps': mt['fps'], 'frames': mt['frames']});
        if (mt['fps'] != 120 || mt['frames'] != 621) p('motionTrack fps/frames ${mt['fps']}/${mt['frames']}');
        if (mt['path'] != 'media/$_newId/$expectPack/$_newId.track.json') p('motionTrack path ${mt['path']}');
        final sk = mt['skeleton'];
        if (sk is! Map || sk['id'] != 'v5' || (sk['joints'] as List?)?.join(',') != _joints.join(',')) p('motionTrack skeleton 不是 V5 20 关节');
        final mk = mt['markers'];
        final st = mk is Map ? (mk['start'] as List?) ?? const [] : const [];
        final la = mk is Map ? ((mk['loopAngles'] as Map?)?['points'] as List?) ?? const [] : const [];
        final stGot = {for (final m in st) (m as Map)['id']: m['frame']};
        final laGot = {for (final m in la) (m as Map)['id']: m['frame']};
        if (jsonEncode(stGot) != jsonEncode(_start)) p('起步标记 $stGot ≠ $_start');
        if (jsonEncode(laGot.map((k, v) => MapEntry('$k', v))) != jsonEncode(_angles.map((k, v) => MapEntry('$k', v)))) p('循环角度 $laGot ≠ $_angles');
        if (mk is! Map || mk['unit'] != 'trackFrame' || (mk['loopAngles'] as Map?)?['lap'] != 2) p('标记 unit / lap 不对');
        track['startMarkers'] = stGot.length;
        track['loopAngleMarkers'] = laGot.length;
        // 轨道文件
        List<int>? tb;
        try {
          tb = mode == 'local' ? await File('$dir/${mt['path']}').readAsBytes() : await _download(mt['downloadUrl'] as String);
        } catch (e) {
          p('读不到轨道文件：$e');
        }
        if (tb != null) {
          final tsha = sha256.convert(tb).toString();
          track['fileOk'] = tb.length == mt['bytes'] && tsha == mt['sha256'];
          if (track['fileOk'] != true) p('轨道文件 ${tb.length}/$tsha ≠ motionTrack ${mt['bytes']}/${mt['sha256']}');
          final tj = jsonDecode(utf8.decode(tb)) as Map;
          final frames = tj['frames'] as List;
          final badFrames = frames.where((f) => ((f as Map)['q'] as Map).keys.toSet().difference(_joints.toSet()).isNotEmpty ||
              _joints.any((j) => !(f['q'] as Map).containsKey(j))).length;
          track['trackFrames'] = frames.length;
          if (frames.length != 621 || tj['fps'] != 120 || badFrames != 0) p('轨道文件帧数/fps/关节 ${frames.length}/${tj['fps']}/坏帧 $badFrames');
        }
      }
      result.addAll({
        'actions': loaded.allActions.length,
        'newPresent': ids.contains(_newId),
        'untouchedFieldDiff': untouchedDiff,
        'newMediaFiles': newMedia,
        'badMediaFiles': badMedia,
        'semanticComplete': complete.length,
        'pending': pending,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'baseGuideSentences': baseSentences,
        'newGuideSentences': newSentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
        'track': track,
      });
      if (loaded.allActions.length != _oldCount + 1) p('动作数 ${loaded.allActions.length} ≠ ${_oldCount + 1}');
      if (baseRaw.length != _oldCount) p('基线动作数 ${baseRaw.length} ≠ $_oldCount');
      if (ids.take(_oldCount).join(',') != baseRaw.keys.join(',')) p('前 $_oldCount 个动作顺序与 r2-v29 不同');
      if (ids.skip(_oldCount).join(',') != _newId) p('新动作 ${ids.skip(_oldCount).toList()}');
      if (newMedia != 3) p('新媒体 $newMedia ≠ 3');
      if (complete.length != _oldCount) p('semanticComplete ${complete.length} ≠ $_oldCount');
      if (noGuide.join(',') != _newId) p('voiceGuide 为空的动作 $noGuide（应只有 $_newId）');
      if (sentences != baseSentences || newSentences != 0) p('讲解句 $sentences ≠ 基线 $baseSentences');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('AIRFLARE_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
