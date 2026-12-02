// r2-v31（r2-v30 + 4 个热身 r4 动作，训练说明完整、配语音）SDK 目录预检。由 tools/airflare-r2-v30/publish/airflare_preflight_test.dart（r2-v30）改：
// 只换版本、名单、环境变量前缀；去掉 motionTrack 核对；新动作改核「训练说明完整、进 AI catalog、有 voiceGuide 与 ready 的语音（同 r2-v27 热身新动作）」。
// plans r5 另见 plans31_preflight_test.dart（1.0.2 起）。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（六版各一遍：0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：
//
//   本地（上传前；fake http 读本地目录文件，线上指针不读不写）：
//     W31_MODE=local（默认） W31_PACK_DIR=<build_r2_v31 --out> W31_BASE_DIR=<tools/flare-warmup-r2-v31/publish/base-r2-v30> \
//       W31_VOICE_MANIFEST=<计划口播目录>/manifest.json（voice_plan_r4.py 产出的 flare-plan-voice-r4） flutter test test/warmup31_preflight_test.dart
//   线上（切某个渠道指针之后；真实网络读该渠道线上指针，只读）：
//     W31_MODE=online W31_CHANNEL=dev|beta|stable W31_BASE_DIR=<…/base-r2-v30> flutter test test/warmup31_preflight_test.dart
//
// 把 r2-v30 注入为本地当前版 → 用 <out>/pointer-preview.json 当作 dev 渠道（只在 fake http 里；plans 地址也路由到 <out>/plans/… 与本地 voice manifest）/
// 或真实读线上渠道 → PoseHubCatalogUpdater.checkNow() 必须 updated → 读回缓存的新目录：
//   - pack = r2-v31，300 个动作；前 296 个顺序与 r2-v30 相同、raw JSON 逐字段相同（untouchedFieldDiff = 0，含媒体、语音、breaking-airflare 的 motionTrack）；
//   - 新 4 个：video/cover/thumbnail 在 media/<id>/r2-v31/ 下（newMediaFiles = 12）；训练说明完整、可训练（在 semanticCompleteActions、AI catalog 里）；
//     有 voiceGuide、voice.status ready、voice.files 14 段都在 voice/<id>/r2-v31/ 下（newVoiceFiles = 56）；pendingActions 仍只有 breaking-airflare；
//   - 299 个有 voiceGuide 的动作（只有 breaking-airflare 没有）讲解句中英都有 voice.files 且文字一致；讲解句总数 = r2-v30 基线 + 8（newGuideSentences = 8，
//     W31_EXPECT_NEW_SENTENCES 可改）；
//   - 目录 + semantic catalog 用 SDK 的 fromBytes 严格校验并能转成 AI catalog（新 4 个都在）。
// 结果打印一行：WARMUP31_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _newIds = ['t-wall-leg-arc-swing', 't-high-plank-back-kick', 'glute-max-A-straight-line', 't-prone-straight-leg-raise'];
const _pendingIds = ['breaking-airflare'];
const _oldCount = 296;
const _voicePerNew = 14;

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
  final baseDir = env['W31_BASE_DIR']!;
  final mode = env['W31_MODE'] ?? 'local';
  final dir = env['W31_PACK_DIR'] ?? '';
  final expectPack = env['W31_EXPECT_PACK'] ?? 'r2-v31';
  final expectNewSentences = int.parse(env['W31_EXPECT_NEW_SENTENCES'] ?? '8');

  test('warm-up r4 r2-v31 pack preflight', () async {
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
    if (mode != 'local' && mode != 'online') throw ArgumentError('W31_MODE 只能 local / online：$mode');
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
      final vm = env['W31_VOICE_MANIFEST'];
      if (plans is Map) {
        routes[plans['url'] as String] = '$dir/plans/${plans['version']}/flare-plans.json';
        if (vm != null) {
          final pj = jsonDecode(await File(routes[plans['url'] as String]!).readAsString()) as Map;
          routes[(pj['voice_manifest'] as Map)['url'] as String] = vm;
        }
      }
      http = _FileHttp(routes);
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['W31_CHANNEL'] ?? 'dev');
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
      var aiNew = 0;
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        for (final id in _newIds) {
          if (ai[id] != null) aiNew++;
        }
        result['aiHasNew'] = aiNew == _newIds.length;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
        if (aiNew != _newIds.length) p('AI catalog 只有 $aiNew / ${_newIds.length} 个新动作（计划里的 drill 必须都在 AI catalog）');
      }

      var untouchedDiff = 0, newMedia = 0, badMedia = 0, newVoice = 0;
      var newVoiceReady = true;
      var guides = 0, sentences = 0, newSentences = 0, missingClip = 0, textMismatch = 0;
      final noGuide = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id] as Map?;
        final isNew = _newIds.contains(a.id);
        if (old != null) {
          final keys = {...old.keys.cast<String>(), ...a.raw.keys};
          for (final k in keys) {
            if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) {
              untouchedDiff++;
              p('${a.id} 未改动作字段 $k 与 r2-v30 不同');
            }
          }
        } else if (!isNew) {
          p('${a.id} 既不在 r2-v30 也不是新动作');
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
          if (!a.trainingDefinitionComplete || !a.availableForTraining || !a.availableForApp) {
            p('${a.id} 应为训练说明完整、可训练、App 可见（complete=${a.trainingDefinitionComplete} training=${a.availableForTraining} app=${a.availableForApp}）');
          }
          final v = a.raw['voice'];
          final vf = v is Map ? (v['files'] as List? ?? const []) : const [];
          if (v is! Map || v['status'] != 'ready' || vf.length != _voicePerNew) {
            newVoiceReady = false;
            p('${a.id} 语音应 ready、$_voicePerNew 段（${v is Map ? v['status'] : v} ${vf.length}）');
          }
          for (final f in vf) {
            final path = (f as Map)['path'] as String? ?? '';
            if (path.startsWith('voice/${a.id}/$expectPack/')) {
              newVoice++;
            } else {
              p('${a.id} 语音路径 $path');
            }
          }
          if (a.voiceGuide == null) p('${a.id} 没有 voiceGuide');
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
      final complete = loaded.semanticCompleteActions.map((a) => a.id).toList();
      final pending = loaded.pendingActions.map((a) => a.id).toList();
      for (final id in _newIds) {
        if (!complete.contains(id)) p('$id 不在 semanticCompleteActions');
      }
      if (pending.join(',') != _pendingIds.join(',')) p('pendingActions = $pending（应只有 $_pendingIds）');
      result.addAll({
        'actions': loaded.allActions.length,
        'newPresent': _newIds.every(ids.contains),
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
        'newVoiceFiles': newVoice,
        'newVoiceReady': newVoiceReady,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
      });
      if (loaded.allActions.length != _oldCount + _newIds.length) p('动作数 ${loaded.allActions.length} ≠ ${_oldCount + _newIds.length}');
      if (baseRaw.length != _oldCount) p('基线动作数 ${baseRaw.length} ≠ $_oldCount');
      if (ids.take(_oldCount).join(',') != baseRaw.keys.join(',')) p('前 $_oldCount 个动作顺序与 r2-v30 不同');
      if (ids.skip(_oldCount).join(',') != _newIds.join(',')) p('新动作 ${ids.skip(_oldCount).toList()}');
      if (newMedia != 12) p('新媒体 $newMedia ≠ 12');
      if (complete.length != _oldCount - _pendingIds.length + _newIds.length) p('semanticComplete ${complete.length}');
      if (noGuide.join(',') != _pendingIds.join(',')) p('voiceGuide 为空的动作 $noGuide（应只有 $_pendingIds）');
      if (newSentences != expectNewSentences || sentences != baseSentences + newSentences) {
        p('讲解句 $sentences ≠ 基线 $baseSentences + 新 $expectNewSentences（新动作实际 $newSentences）');
      }
      if (newVoice != _newIds.length * _voicePerNew) p('新语音 $newVoice ≠ ${_newIds.length * _voicePerNew}');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('WARMUP31_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
