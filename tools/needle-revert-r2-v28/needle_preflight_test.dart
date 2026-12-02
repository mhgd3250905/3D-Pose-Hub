// r2-v28（r2-v27 + 05 跪姿穿针 h-kneeling-thread-needle 退回 r2-v24 版）SDK 预检。
// 照抄 tools/flare-warmup-r2/publish/warmup_preflight_test.dart（r2-v27），把「追加新动作」换成「一个动作退回旧条目」。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（SDK 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 临时锁 e43d383 五版各一遍）：
//
//   本地（上传前；fake http 读本地目录文件，线上指针不读不写）：
//     NPF_PACK_DIR=<build_r2_v28 --out> NPF_BASE_DIR=<tools/needle-revert-r2-v28/base-r2-v27> NPF_OLD_DIR=<tools/needle-revert-r2-v28/base-r2-v24> \
//       flutter test test/needle_preflight_test.dart
//
// 把 r2-v27（本版基线）注入为本地当前版 → 用 <out>/pointer-preview.json 当作 dev 渠道（只在 fake http 里）
// → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v28，293 个动作，顺序与 r2-v27 相同；
//   - 除穿针外 292 个 raw JSON 与 r2-v27 逐字段相同（untouchedFieldDiff = 0）；
//   - 穿针 raw JSON 与 r2-v24 条目只差 repairReason（needleFieldDiff = [repairReason]）；
//     video / cover / thumbnail 在 media/h-kneeling-thread-needle/r2-v24/ 下（needleMediaR2v24 = 3）、可训练；
//   - 每个动作 voiceGuide 可解析，讲解句中英都有 voice.files 且文字一致（missingClips = 0、textMismatch = 0），
//     讲解句总数 = r2-v27 的 603（NPF_EXPECT_SENTENCES，默认 603）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验并能转成 AI catalog，穿针在里面。
// pointer-preview 带着线上 dev 指针的 plans（min_sdk 1.0.2）：fake http 不给 plans 地址，SDK ≥1.0.2 的 plans 更新失败只记在
// events / unrouted，不影响目录（同 r2-v26 / r2-v27 预检）。
// 结果打印一行：NEEDLE_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _needle = 'h-kneeling-thread-needle';
const _count = 293;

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
  final baseDir = env['NPF_BASE_DIR']!;
  final oldDir = env['NPF_OLD_DIR']!;
  final dir = env['NPF_PACK_DIR']!;
  final expectPack = env['NPF_EXPECT_PACK'] ?? 'r2-v28';

  test('needle revert r2-v28 pack preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final localPack = poseHubPackVersionOf(local);
    final baseRaw = {
      for (final a in (jsonDecode(utf8.decode(baseCatalog)) as Map)['actions'] as List) (a as Map)['id'] as String: a,
    };
    final oldCatalog = jsonDecode(utf8.decode(await File('$oldDir/catalog.json').readAsBytes())) as Map;
    final oldNeedle = (oldCatalog['actions'] as List).cast<Map>().firstWhere((a) => a['id'] == _needle);

    final ptr = jsonDecode(await File('$dir/pointer-preview.json').readAsString()) as Map<String, Object?>;
    final catUrl = ptr['catalog'] as String;
    final semPath = '$dir/catalog/catalog.json';
    final http = _FileHttp({
      'https://media.uuugk.win/pack/channels/dev.json': '$dir/pointer-preview.json',
      catUrl: '$dir/catalog.json',
      Uri.parse(catUrl).resolve('catalog/catalog.json').toString(): semPath,
    });
    final store = MemoryPoseHubCatalogStore();
    final events = <PoseHubCatalogUpdateEvent>[];
    final updater = PoseHubCatalogUpdater(
      config: PoseHubCatalogUpdateConfig(channel: PoseHubCatalogChannel.dev),
      store: store,
      http: http,
      loadLocal: () async => local,
      onEvent: events.add,
    );
    final outcome = await updater.checkNow();
    final loaded = await readVerifiedPoseHubCatalog(store);

    final result = <String, Object?>{
      'mode': 'local',
      'channel': 'dev',
      'sdk': poseHubCatalogSdkVersion,
      'localPack': localPack,
      'outcome': outcome.name,
      'events': events.map((e) => e.toString()).toList(),
      'unrouted': http.unrouted,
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
      final semBytes = await File(semPath).readAsBytes();
      final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
      final ai = strict.toAiCatalog();
      if (ai[_needle] == null) p('AI catalog 缺 $_needle');
      result['aiCatalogProblems'] = ai.problems.length;
      if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');

      var untouchedDiff = 0, needleMedia = 0;
      var guides = 0, sentences = 0, missingClip = 0, textMismatch = 0;
      final needleDiff = <String>[];
      final noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id] as Map?;
        if (a.id == _needle) {
          final keys = {...oldNeedle.keys.cast<String>(), ...a.raw.keys};
          for (final k in keys) {
            if (jsonEncode(a.raw[k]) != jsonEncode(oldNeedle[k])) needleDiff.add(k);
          }
          for (final f in [a.video, a.cover, a.thumbnail]) {
            if (f.path.startsWith('media/$_needle/r2-v24/')) {
              needleMedia++;
            } else {
              p('$_needle 媒体路径 ${f.path}');
            }
          }
          if (!a.trainingDefinitionComplete || !a.availableForTraining) p('$_needle 训练定义不完整或不可训练');
        } else if (old != null) {
          final keys = {...old.keys.cast<String>(), ...a.raw.keys};
          for (final k in keys) {
            if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
              untouchedDiff++;
              p('${a.id} 未改动作字段 $k 与 r2-v27 不同');
            }
          }
        } else {
          p('${a.id} 不在 r2-v27');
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
        'needleFieldDiff': needleDiff,
        'needleMediaR2v24': needleMedia,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
      });
      if (loaded.allActions.length != _count) p('动作数 ${loaded.allActions.length} ≠ $_count');
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 r2-v27 不同');
      if (needleDiff.join(',') != 'repairReason') p('$_needle 与 r2-v24 条目差异字段 $needleDiff ≠ [repairReason]');
      if (needleMedia != 3) p('穿针 r2-v24 媒体 $needleMedia ≠ 3');
      if (noGuide.isNotEmpty) p('${noGuide.length} 个动作 voiceGuide 解析为空');
      final want = int.tryParse(env['NPF_EXPECT_SENTENCES'] ?? '603');
      if (want != null && sentences != want) p('讲解句 $sentences ≠ $want');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('NEEDLE_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
