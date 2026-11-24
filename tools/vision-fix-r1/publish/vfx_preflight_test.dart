// r2-v25（vision-fix-r1：r2-v24 + 20 个动作换片，文字/语音不变；h-good-morning 新渲染与 r2-v24 逐字节相同，沿用）SDK 预检。照抄 tools/legacy-fix-r2/publish/lfx2_preflight_test.dart（r2-v24，c3ca6145），
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（SDK 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 四版各一遍）：
//
//   本地（上传前，fake http 读本地目录文件，线上指针不读不写；plans 等名单外的地址一律不给，SDK ≥1.0.2 的 plans 更新失败只记事件，不影响目录）：
//     VPF_MODE=local VPF_PACK_DIR=<build_r2_v25 --out> VPF_BASE_DIR=<tools/vision-fix-r1/publish/base-r2-v24> \
//       flutter test test/vfx_preflight_test.dart
//   线上（切 dev 之后，真实网络读线上 dev 指针；只读）：
//     VPF_MODE=online VPF_CHANNEL=dev VPF_BASE_DIR=<tools/vision-fix-r1/publish/base-r2-v24> \
//       flutter test test/vfx_preflight_test.dart
//
// 两种模式都：把 r2-v24 注入为本地当前版 → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v25（VPF_EXPECT_PACK 可改），285 个动作，顺序与 r2-v24 相同；
//   - 不在换片名单的 265 个动作（含 unchanged 的 h-good-morning）raw JSON 与 r2-v24 逐字段相同（untouchedFieldDiff = 0，含媒体、语音）；
//   - 换片名单 20 个（actions-vfx.json renderOrder 去掉 unchanged）：SDK 解析出的 video/cover/thumbnail 都在 media/<id>/r2-v25/ 下（changedMediaFiles = 60）；
//     除换片字段（files/source/mediaRevision/revision/repairReason）和 fixed 9 个的配方/节奏字段外与 r2-v24 相同（语音、voiceGuide、文字都不变）；
//   - 每个动作 voiceGuide 可解析，讲解句中英都有 voice.files 且文字一致（missingClips = 0、textMismatch = 0），
//     讲解句总数 = VPF_EXPECT_SENTENCES（默认 576 = r2-v24 原数，没有文字改动）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验（定义字段逐字一致）并能转成 AI catalog，换片的 20 个都在。
// 结果打印一行：VFX_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _mediaFields = {'files', 'source', 'mediaRevision', 'revision', 'repairReason'};
const _fixedFields = {..._mediaFields, 'recipe', 'sourceRevision', 'rhythm', 'trainingSemantics'};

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
  final mode = env['VPF_MODE'] ?? 'local';
  final baseDir = env['VPF_BASE_DIR']!;
  final expectPack = env['VPF_EXPECT_PACK'] ?? 'r2-v25';

  test('vision-fix r1 r2-v25 pack preflight ($mode)', () async {
    final plan = jsonDecode(await File('$baseDir/../actions-vfx.json').readAsString()) as Map<String, Object?>;
    final fixedIds = {
      for (final x in plan['actions'] as List)
        if ((x as Map)['kind'] == 'fixed') x['id'] as String,
    };
    final unchangedIds = {
      for (final x in (plan['unchanged'] as List? ?? const [])) (x as Map)['id'] as String,
    };
    final allIds = {
      for (final x in plan['renderOrder'] as List)
        if (!unchangedIds.contains(x)) x as String,
    };
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final localPack = poseHubPackVersionOf(local);
    final baseList = (jsonDecode(utf8.decode(baseCatalog)) as Map)['actions'] as List;
    final baseRaw = {for (final a in baseList) (a as Map)['id'] as String: a};

    final PoseHubCatalogChannel channel;
    _FileHttp? http;
    String? semPath;
    if (mode == 'local') {
      final dir = env['VPF_PACK_DIR']!;
      final ptr = jsonDecode(await File('$dir/channels/dev.json').readAsString()) as Map<String, Object?>;
      final catUrl = ptr['catalog'] as String;
      semPath = '$dir/catalog/catalog.json';
      http = _FileHttp({
        'https://media.uuugk.win/pack/channels/dev.json': '$dir/channels/dev.json',
        catUrl: '$dir/catalog.json',
        Uri.parse(catUrl).resolve('catalog/catalog.json').toString(): semPath,
      });
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['VPF_CHANNEL'] ?? 'dev');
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
    };
    if (http != null) result['unrouted'] = http.unrouted;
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
      // 严格解析：目录 + semantic catalog → AI catalog（本地用本地文件；线上读 SDK 缓存的 packs/<pack>/semantic.json，SDK 0.8.0 与 1.0.1 同名）
      final semBytes = semPath != null ? await File(semPath).readAsBytes() : await store.read('packs/$pack/semantic.json');
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        final aiMissing = allIds.where((id) => ai[id] == null).toList();
        if (aiMissing.isNotEmpty) p('AI catalog 缺 $aiMissing');
        result['aiCatalogProblems'] = ai.problems.length;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
      }
      var untouchedDiff = 0, otherFieldDiff = 0, newMedia = 0, badMedia = 0, guides = 0, sentences = 0;
      var missingClip = 0, textMismatch = 0;
      final noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id] as Map?;
        if (old == null) {
          p('${a.id} 不在 r2-v24');
          continue;
        }
        final keys = {...old.keys.cast<String>(), ...a.raw.keys};
        if (!allIds.contains(a.id)) {
          for (final k in keys) {
            if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
              untouchedDiff++;
              p('${a.id} 未改动作字段 $k 与 r2-v24 不同');
            }
          }
        } else {
          final allowed = fixedIds.contains(a.id) ? _fixedFields : _mediaFields;
          for (final k in keys) {
            if (!allowed.contains(k) && jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
              otherFieldDiff++;
              p('${a.id} 不该改的字段 $k 与 r2-v24 不同');
            }
          }
          for (final f in [a.video, a.cover, a.thumbnail]) {
            if (f.path.startsWith('media/${a.id}/$expectPack/')) {
              newMedia++;
            } else {
              badMedia++;
              p('${a.id} 媒体路径 ${f.path}');
            }
          }
          if (!a.trainingDefinitionComplete || !a.availableForTraining) p('${a.id} 训练定义不完整或不可训练');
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
      result.addAll({
        'actions': loaded.allActions.length,
        'untouchedFieldDiff': untouchedDiff,
        'otherFieldDiff': otherFieldDiff,
        'changedMediaFiles': newMedia,
        'badMediaFiles': badMedia,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
      });
      if (loaded.allActions.length != baseRaw.length) p('动作数 ${loaded.allActions.length} ≠ ${baseRaw.length}');
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 r2-v24 不同');
      if (newMedia != 3 * allIds.length) p('换片媒体 $newMedia ≠ ${3 * allIds.length}');
      if (noGuide.isNotEmpty) p('${noGuide.length} 个动作 voiceGuide 解析为空');
      final want = int.tryParse(env['VPF_EXPECT_SENTENCES'] ?? '576');
      if (want != null && sentences != want) p('讲解句 $sentences ≠ $want');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('VFX_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
