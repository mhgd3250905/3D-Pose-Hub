// r2-v31 目录 + flare-plans-r5 的纯 Dart 核对（不需要 Flutter 引擎；hark-sk 沙箱用来逐版核 SDK 兼容，渲染机可选跑）。
// 只用 ugk_coach（SDK 仓库根包）的 PoseHubAppTestCatalog —— 它就是 PoseHubCatalogUpdater 下载新目录后调用的同一个解析器
// （catalog_invalid / semantic_invalid 都出自这里）。指针、SHA、下载、缓存、plans 安装那一层由 warmup31_preflight_test.dart /
// plans31_preflight_test.dart（flutter test）在渲染机核。plans 这里只按 App 的读法核：计划里每个 drill 都在本目录的 AI catalog 里
// （Flare validateTrainingPlan：不在就 UnknownTrainingDrills，整个热身不能开始），section 只取 stretch / activation。
// 新 4 个动作配语音（voiceGuide + voice ready 14 段，voice/<id>/r2-v31/），voiceGuide 动作数 = 基线 + 4。
//
//   在 SDK worktree 外建一个临时包：pubspec 写 dependencies: ugk_coach: {path: <SDK worktree 根>}，把本文件放进 bin/，dart pub get，然后：
//   dart run bin/catalog31_check.dart <base-r2-v30 目录> <r2-v31 目录（含 catalog.json、catalog/catalog.json、plans/flare-plans-r5/flare-plans.json）> <sdk 标签>
// 最后一行打印 WARMUP31_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _newIds = ['t-wall-leg-arc-swing', 't-high-plank-back-kick', 'glute-max-A-straight-line', 't-prone-straight-leg-raise'];
const _pending = ['breaking-airflare'];

Future<void> main(List<String> args) async {
  final base = args[0], dir = args[1], label = args.length > 2 ? args[2] : '?';
  final problems = <String>[];
  final r = <String, Object?>{'sdk': label};
  final baseCat = await File('$base/catalog.json').readAsBytes();
  final baseSem = await File('$base/catalog/catalog.json').readAsBytes();
  final cat = await File('$dir/catalog.json').readAsBytes();
  final sem = await File('$dir/catalog/catalog.json').readAsBytes();
  r['catalogSha256'] = sha256.convert(cat).toString();
  r['catalogBytes'] = cat.length;
  try {
    final old = coach.PoseHubAppTestCatalog.fromBytes(baseCat, semanticCatalogBytes: baseSem);
    coach.PoseHubAppTestCatalog.fromBytes(cat); // updater 第一步
    final c = coach.PoseHubAppTestCatalog.fromBytes(cat, semanticCatalogBytes: sem); // 第二步（严格）
    r['actions'] = c.allActions.length;
    r['semanticComplete'] = c.semanticCompleteActions.length;
    r['pending'] = c.pendingActions.map((a) => a.id).toList();
    final ids = {for (final a in c.allActions) a.id};
    final missing = [for (final a in old.allActions) if (!ids.contains(a.id)) a.id];
    if (missing.isNotEmpty) problems.add('missing_action_ids $missing');
    final ai = c.toAiCatalog();
    r['aiCatalogProblems'] = ai.problems.length;
    r['aiDrills'] = ai.drills.length;
    if (ai.problems.isNotEmpty) problems.add('AI catalog problems ${ai.problems.take(5).toList()}');
    final newFlags = <String, Object?>{};
    var newMedia = 0, newVoice = 0;
    for (final id in _newIds) {
      final a = c.tryGet(id);
      if (a == null) {
        problems.add('缺 $id');
        continue;
      }
      final d = ai[id];
      newFlags[id] = {
        'complete': a.trainingDefinitionComplete,
        'training': a.availableForTraining,
        'app': a.availableForApp,
        'voiceGuide': a.voiceGuide != null,
        'ai': d != null,
        'dose': d == null ? null : '${d.defaultDose.mode.name}:${d.defaultDose.sets}x${d.defaultDose.reps ?? d.defaultDose.seconds}',
        'unilateral': d?.unilateral,
      };
      if (!a.trainingDefinitionComplete || !a.availableForTraining || !a.availableForApp) problems.add('$id 标志不对');
      if (d == null) problems.add('$id 不在 AI catalog');
      if (a.voiceGuide == null) problems.add('$id 没有 voiceGuide（新动作要配语音）');
      final v = a.raw['voice'];
      final vf = v is Map ? (v['files'] as List? ?? const []) : const [];
      if (v is! Map || v['status'] != 'ready' || vf.length != 14) problems.add('$id 语音不是 ready 14 段');
      for (final f in vf) {
        if (!((f as Map)['path'] as String).startsWith('voice/$id/r2-v31/')) problems.add('$id 语音路径 ${f['path']}');
      }
      newVoice += vf.length;
      for (final f in [a.video, a.cover, a.thumbnail]) {
        if (f.path.startsWith('media/$id/r2-v31/')) {
          newMedia++;
        } else {
          problems.add('$id 媒体路径 ${f.path}');
        }
      }
    }
    r['new'] = newFlags;
    r['newMediaFiles'] = newMedia;
    r['newVoiceFiles'] = newVoice;
    if (newVoice != 56) problems.add('新语音 $newVoice ≠ 56');
    final oldById = {for (final x in old.allActions) x.id: x};
    var diff = 0, guides = 0, baseGuides = 0;
    for (final x in c.allActions) {
      final y = oldById[x.id];
      if (x.voiceGuide != null) guides++;
      if (y == null) continue;
      if (y.voiceGuide != null) baseGuides++;
      if (jsonEncode(x.raw) != jsonEncode(y.raw)) diff++;
    }
    r['untouchedFieldDiff'] = diff;
    r['voiceGuideActions'] = guides;
    if (diff != 0) problems.add('$diff 个旧动作 raw 与 r2-v30 不同');
    if (guides != baseGuides + _newIds.length) problems.add('voiceGuide 动作数 $guides ≠ 基线 $baseGuides + ${_newIds.length}');
    if (c.allActions.length != old.allActions.length + _newIds.length) problems.add('动作数 ${c.allActions.length}');
    if (c.semanticCompleteActions.length != old.semanticCompleteActions.length + _newIds.length) problems.add('semanticComplete 数 ${c.semanticCompleteActions.length}');
    if ((r['pending'] as List).join(',') != _pending.join(',')) problems.add('pending ${r['pending']}');
    if (newMedia != 12) problems.add('新媒体 $newMedia ≠ 12');
    // ---- plans r5：App 的读法（每个 drill 都在 AI catalog；section 合法；冷身与 r4 相同 drill 集合由 build 核）
    final pf = File('$dir/plans/flare-plans-r5/flare-plans.json');
    final pb = await pf.readAsBytes();
    final plans = jsonDecode(utf8.decode(pb)) as Map;
    r['plans'] = {'version': plans['version'], 'min_catalog_pack': plans['min_catalog_pack'], 'sha256': sha256.convert(pb).toString(), 'bytes': pb.length};
    final unknown = <String>[];
    final sections = <String, int>{};
    for (final p in plans['plans'] as List) {
      for (final it in [...(p['items'] as List), ...((p['strengtheningItems'] as List?) ?? const [])]) {
        for (final k in const ['drill', 'trainingDrill', 'secondaryStretchDrill']) {
          final id = (it as Map)[k];
          if (id is String && ai[id] == null) unknown.add('${p['id']}:$id');
        }
        if (p['id'] == 'general-warmup') {
          final s = (it as Map)['section'];
          sections['$s'] = (sections['$s'] ?? 0) + 1;
          if (s != 'stretch' && s != 'activation') problems.add('section $s');
        }
      }
    }
    (r['plans'] as Map)['unknownDrills'] = unknown;
    (r['plans'] as Map)['sections'] = sections;
    if (unknown.isNotEmpty) problems.add('plans drill 不在 AI catalog：$unknown');
    if (sections['stretch'] != 18 || sections['activation'] != 7) problems.add('sections $sections');
    // 同样的计划配 r2-v30 目录：新 drill 不在 → min_catalog_pack 必须是 r2-v31（SDK 会拦）
    final oldAi = old.toAiCatalog();
    final unknownOld = [for (final id in _newIds) if (oldAi[id] == null) id];
    (r['plans'] as Map)['unknownOnR2v30'] = unknownOld.length;
    if (plans['min_catalog_pack'] != 'r2-v31') problems.add('min_catalog_pack ${plans['min_catalog_pack']}');
  } catch (e, st) {
    problems.add('解析失败（= updater catalog_invalid / semantic_invalid）：$e ${st.toString().split('\n').first}');
  }
  r['problems'] = problems;
  print('WARMUP31_CATALOG_CHECK ${jsonEncode(r)}');
  exit(problems.isEmpty ? 0 : 1);
}
