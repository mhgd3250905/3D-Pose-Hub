// r2-v26（Flare 练前热身 r1：r2-v25 + s-9090 换双脚不动修正成片 + 追加 5 个热身新动作）SDK 预检。
// 照抄 tools/flare2-moves-r3/publish/flare2_preflight_test.dart（r2-v22，新动作）与 tools/vision-fix-r1/publish/vfx_preflight_test.dart（r2-v25，换片）。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（SDK 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 四版各一遍）：
//
//   本地（上传前；fake http 读本地目录文件，线上指针不读不写）：
//     WPF_MODE=local（默认） WPF_PACK_DIR=<build_r2_v26 --out> WPF_BASE_DIR=<tools/flare-warmup-r1/publish/base-r2-v25> \
//       flutter test test/warmup_preflight_test.dart
//   线上（切某个渠道指针之后；真实网络读该渠道线上指针，只读；POINTER-WARMUP-R1.md 用）：
//     WPF_MODE=online WPF_CHANNEL=dev|beta|stable WPF_BASE_DIR=<tools/flare-warmup-r1/publish/base-r2-v25> \
//       flutter test test/warmup_preflight_test.dart
//
// 把 r2-v25（线上三个渠道当前版）注入为本地当前版 → 用 <out>/pointer-preview.json 当作 dev 渠道（只在 fake http 里）
// → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v26，290 个动作；前 285 个顺序与 r2-v25 相同；
//   - 除 s-9090 外 284 个 raw JSON 与 r2-v25 逐字段相同（untouchedFieldDiff = 0，含媒体、语音）；
//   - s-9090：SDK 解析出的 video/cover/thumbnail 在 media/s-9090/r2-v26/ 下（changedMediaFiles = 3），
//     换片字段（files/source/mediaRevision/revision/repairReason/recipe/sourceRevision/rhythm/trainingSemantics）以外与 r2-v25 相同（otherFieldDiff = 0：文字、语音、voiceGuide、剂量不变）；
//   - 新 5 个：video/cover/thumbnail 在 media/<id>/r2-v26/ 下（newMediaFiles = 15）、可训练；
//   - 每个动作 voiceGuide 可解析，讲解句中英都有 voice.files 且文字一致（missingClips = 0、textMismatch = 0），
//     讲解句总数 = r2-v25 的 576 + 新 10（WPF_EXPECT_SENTENCES，默认 586）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验（semantic 定义字段逐字一致）并能转成 AI catalog，新 5 个与 s-9090 都在。
// pointer-preview 带着线上 dev 指针的 plans（min_sdk 1.0.2）：fake http 不给 plans 地址，SDK ≥1.0.2 的 plans 更新失败只记在 events / unrouted，不影响目录（同 r2-v25 预检）。
// 结果打印一行：WARMUP_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _newIds = [
  't-quadruped-wrist-shift', 't-quadruped-wrist-circle', 't-quadruped-backhand-press',
  't-9090-back-knee-lift', 't-9090-hip-switch-planted',
];
const _replaced = 's-9090';
const _fixedFields = {
  'files', 'source', 'mediaRevision', 'revision', 'repairReason', 'recipe', 'sourceRevision', 'rhythm', 'trainingSemantics',
};
const _oldCount = 285, _newCount = 5;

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
  final baseDir = env['WPF_BASE_DIR']!;
  final mode = env['WPF_MODE'] ?? 'local';
  final dir = env['WPF_PACK_DIR'] ?? '';
  final expectPack = env['WPF_EXPECT_PACK'] ?? 'r2-v26';

  test('Flare warm-up r1 r2-v26 pack preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final localPack = poseHubPackVersionOf(local);
    final baseRaw = {
      for (final a in (jsonDecode(utf8.decode(baseCatalog)) as Map)['actions'] as List) (a as Map)['id'] as String: a,
    };
    final PoseHubCatalogChannel channel;
    _FileHttp? http;
    String? semPath;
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
      // 线上（切指针之后，真实网络读该渠道线上指针；只读）：WPF_MODE=online WPF_CHANNEL=dev|beta|stable
      channel = PoseHubCatalogChannel.values.byName(env['WPF_CHANNEL'] ?? 'dev');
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
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        final aiMissing = [..._newIds, _replaced].where((id) => ai[id] == null).toList();
        if (aiMissing.isNotEmpty) p('AI catalog 缺 $aiMissing');
        result['aiCatalogProblems'] = ai.problems.length;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
      }

      var untouchedDiff = 0, otherFieldDiff = 0, changedMedia = 0, newMedia = 0, badMedia = 0;
      var guides = 0, sentences = 0, newSentences = 0, missingClip = 0, textMismatch = 0;
      final noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id] as Map?;
        final isNew = _newIds.contains(a.id);
        if (old != null) {
          final keys = {...old.keys.cast<String>(), ...a.raw.keys};
          if (a.id == _replaced) {
            for (final k in keys) {
              if (!_fixedFields.contains(k) && jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
                otherFieldDiff++;
                p('${a.id} 不该改的字段 $k 与 r2-v25 不同');
              }
            }
            for (final f in [a.video, a.cover, a.thumbnail]) {
              if (f.path.startsWith('media/${a.id}/$expectPack/')) {
                changedMedia++;
              } else {
                badMedia++;
                p('${a.id} 媒体路径 ${f.path}');
              }
            }
            if (!a.trainingDefinitionComplete || !a.availableForTraining) p('${a.id} 训练定义不完整或不可训练');
          } else {
            for (final k in keys) {
              if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
                untouchedDiff++;
                p('${a.id} 未改动作字段 $k 与 r2-v25 不同');
              }
            }
          }
        } else if (!isNew) {
          p('${a.id} 既不在 r2-v25 也不在练前热身新动作名单');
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
      final missingNew = _newIds.where((id) => !ids.contains(id)).toList();
      result.addAll({
        'actions': loaded.allActions.length,
        'missingNew': missingNew,
        'untouchedFieldDiff': untouchedDiff,
        'otherFieldDiff': otherFieldDiff,
        'changedMediaFiles': changedMedia,
        'newMediaFiles': newMedia,
        'badMediaFiles': badMedia,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'newGuideSentences': newSentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
      });
      if (loaded.allActions.length != _oldCount + _newCount) p('动作数 ${loaded.allActions.length} ≠ ${_oldCount + _newCount}');
      if (missingNew.isNotEmpty) p('缺新动作 $missingNew');
      if (baseRaw.length != _oldCount) p('基线动作数 ${baseRaw.length} ≠ $_oldCount');
      if (ids.take(_oldCount).join(',') != baseRaw.keys.join(',')) p('前 $_oldCount 个动作顺序与 r2-v25 不同');
      if (ids.skip(_oldCount).join(',') != _newIds.join(',')) p('新动作顺序 ${ids.skip(_oldCount).toList()}');
      if (changedMedia != 3) p('s-9090 换片媒体 $changedMedia ≠ 3');
      if (newMedia != 3 * _newCount) p('新媒体 $newMedia ≠ ${3 * _newCount}');
      if (noGuide.isNotEmpty) p('${noGuide.length} 个动作 voiceGuide 解析为空');
      final want = int.tryParse(env['WPF_EXPECT_SENTENCES'] ?? '586');
      if (want != null && sentences != want) p('讲解句 $sentences ≠ $want');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('WARMUP_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
