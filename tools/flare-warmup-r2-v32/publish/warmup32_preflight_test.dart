// r2-v32（r2-v31 只换 t-wall-leg-arc-swing 成片，r5 圆弧）SDK 目录预检。由 tools/flare-warmup-r2-v31/publish/warmup31_preflight_test.dart 改：
// 基线换成 r2-v31；不再有新动作，改核「只有 t-wall-leg-arc-swing 变了、只变成片相关字段、语音沿用 r2-v31」。plans 另见 plans32_preflight_test.dart（1.0.2 起）。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（六版各一遍：0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：
//
//   本地（上传前；fake http 读本地目录文件，线上指针不读不写）：
//     W32_MODE=local（默认） W32_PACK_DIR=<build_r2_v32 --out> W32_BASE_DIR=<tools/flare-warmup-r2-v32/publish/base-r2-v31> \
//       W32_PLANS_DIR=<tools/flare-warmup-r2-v32/publish/base-plans-r5> flutter test test/warmup32_preflight_test.dart
//   线上（切某个渠道指针之后；真实网络读该渠道线上指针，只读）：
//     W32_MODE=online W32_CHANNEL=dev|beta|stable W32_BASE_DIR=<…/base-r2-v31> flutter test test/warmup32_preflight_test.dart
//
// 把 r2-v31 注入为本地当前版 → 用 <out>/pointer-preview.json 当作 dev 渠道（只在 fake http 里；plans 与口播清单路由到 base-plans-r5/ 里的线上原字节）/
// 或真实读线上渠道 → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v32，300 个动作，顺序与 r2-v31 相同；除 t-wall-leg-arc-swing 外 299 个 raw JSON 逐字段相同（untouchedFieldDiff = 0）；
//   - t-wall-leg-arc-swing 只改 files / source / mediaRevision / revision / repairReason / recipe / rhythm / trainingSemantics（fixFieldsOutsideAllowed = []），
//     video / cover / thumbnail 在 media/t-wall-leg-arc-swing/r2-v32/ 下（newMediaFiles = 3），source.renderCommit = 5562c4b，
//     voice 与 voiceGuide 与 r2-v31 逐字节相同（fixVoiceSameAsBase，语音键仍 voice/<id>/r2-v31/）；仍训练说明完整、在 AI catalog 里；
//   - 299 个有 voiceGuide 的动作讲解句中英都有 voice.files 且文字一致；讲解句总数 = r2-v31 基线（本批不加句子）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验并能转成 AI catalog。
// 结果打印一行：WARMUP32_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _fixId = 't-wall-leg-arc-swing';
const _pendingIds = ['breaking-airflare'];
const _count = 300;
const _allowed = {'files', 'source', 'mediaRevision', 'revision', 'repairReason', 'recipe', 'rhythm', 'trainingSemantics'};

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

void main() {
  final env = Platform.environment;
  final baseDir = env['W32_BASE_DIR']!;
  final mode = env['W32_MODE'] ?? 'local';
  final dir = env['W32_PACK_DIR'] ?? '';
  final expectPack = env['W32_EXPECT_PACK'] ?? 'r2-v32';

  test('warm-up r5 r2-v32 pack preflight', () async {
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
    if (mode != 'local' && mode != 'online') throw ArgumentError('W32_MODE 只能 local / online：$mode');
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
      final pd = env['W32_PLANS_DIR'];
      if (plans is Map && pd != null) {
        routes[plans['url'] as String] = '$pd/flare-plans.json';
        final pj = jsonDecode(await File('$pd/flare-plans.json').readAsString()) as Map;
        routes[(pj['voice_manifest'] as Map)['url'] as String] = '$pd/flare-plan-voice-r4.manifest.json';
      }
      http = _FileHttp(routes);
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['W32_CHANNEL'] ?? 'dev');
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
      var aiFix = false;
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        aiFix = ai[_fixId] != null;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
        if (!aiFix) p('AI catalog 没有 $_fixId（计划里的 drill 必须都在 AI catalog）');
      }
      result['aiHasFix'] = aiFix;

      var untouchedDiff = 0, newMedia = 0, badMedia = 0;
      var guides = 0, sentences = 0, missingClip = 0, textMismatch = 0;
      var fixVoiceSame = false;
      String? fixRender;
      final changed = <String>[], outside = <String>[], noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id];
        if (old == null) {
          p('${a.id} 不在 r2-v31');
          continue;
        }
        final keys = {...old.keys.cast<String>(), ...a.raw.keys};
        final diff = [for (final k in keys) if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) k]..sort();
        if (diff.isNotEmpty) changed.add(a.id);
        if (a.id != _fixId) {
          untouchedDiff += diff.length;
          for (final k in diff) {
            p('${a.id} 未改动作字段 $k 与 r2-v31 不同');
          }
        } else {
          outside.addAll(diff.where((k) => !_allowed.contains(k)));
          if (!diff.contains('files')) p('$_fixId 成片没换');
          for (final f in [a.video, a.cover, a.thumbnail]) {
            if (f.path.startsWith('media/$_fixId/$expectPack/')) {
              newMedia++;
            } else {
              badMedia++;
              p('$_fixId 媒体路径 ${f.path}');
            }
          }
          fixVoiceSame = jsonEncode(a.raw['voice']) == jsonEncode(old['voice']) && jsonEncode(a.raw['voiceGuide']) == jsonEncode(old['voiceGuide']);
          if (!fixVoiceSame) p('$_fixId 语音 / voiceGuide 与 r2-v31 不同（本批沿用 r2-v31 语音）');
          final src = a.raw['source'];
          fixRender = src is Map ? src['renderCommit'] as String? : null;
          if (!a.trainingDefinitionComplete || !a.availableForTraining || !a.availableForApp) p('$_fixId 应为训练说明完整、可训练、App 可见');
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
      if (outside.isNotEmpty) p('$_fixId 改了不允许的字段 $outside');
      final complete = loaded.semanticCompleteActions.map((a) => a.id).toList();
      final pending = loaded.pendingActions.map((a) => a.id).toList();
      if (!complete.contains(_fixId)) p('$_fixId 不在 semanticCompleteActions');
      if (pending.join(',') != _pendingIds.join(',')) p('pendingActions = $pending（应只有 $_pendingIds）');
      result.addAll({
        'actions': loaded.allActions.length,
        'changedActions': changed,
        'untouchedFieldDiff': untouchedDiff,
        'fixFieldsOutsideAllowed': outside,
        'newMediaFiles': newMedia,
        'badMediaFiles': badMedia,
        'fixVoiceSameAsBase': fixVoiceSame,
        'fixRenderCommit': fixRender,
        'semanticComplete': complete.length,
        'pending': pending,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'baseGuideSentences': baseSentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
      });
      if (loaded.allActions.length != _count) p('动作数 ${loaded.allActions.length} ≠ $_count');
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 r2-v31 不同');
      if (changed.join(',') != _fixId) p('变了的动作 $changed（应只有 $_fixId）');
      if (newMedia != 3) p('新媒体 $newMedia ≠ 3');
      if (fixRender != '5562c4bef229edc3a290010466c591525e47a782') p('$_fixId renderCommit $fixRender');
      if (complete.length != _count - _pendingIds.length) p('semanticComplete ${complete.length}');
      if (noGuide.join(',') != _pendingIds.join(',')) p('voiceGuide 为空的动作 $noGuide（应只有 $_pendingIds）');
      if (sentences != baseSentences) p('讲解句 $sentences ≠ 基线 $baseSentences（本批不加句子）');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('WARMUP32_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
