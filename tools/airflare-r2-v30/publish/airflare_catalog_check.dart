// r2-v30 目录的纯 Dart 解析核对（不需要 Flutter 引擎；hark-sk 沙箱用来逐版核 SDK 兼容，渲染机可选跑）。
// 只用 ugk_coach（SDK 仓库根包）的 PoseHubAppTestCatalog —— 它就是 PoseHubCatalogUpdater 下载新目录后调用的同一个解析器
// （catalog_invalid / semantic_invalid 都出自这里）。指针、SHA、下载、缓存那一层由 airflare_preflight_test.dart（flutter test）在渲染机核。
//
//   在 SDK worktree 外建一个临时包：pubspec 写 dependencies: ugk_coach: {path: <SDK worktree 根>}，把本文件放进 bin/，
//   dart pub get --offline（或联网），然后：
//   dart run bin/airflare_catalog_check.dart <base-r2-v29 目录> <r2-v30 目录（含 catalog.json、catalog/catalog.json、media/…/track.json）> <sdk 标签>
// 最后一行打印 AIRFLARE_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _newId = 'breaking-airflare';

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
    // 1) 只读目录（updater 第一步 fromBytes(catalogBytes)）
    coach.PoseHubAppTestCatalog.fromBytes(cat);
    // 2) 带 semantic catalog 严格校验（updater 第二步）
    final c = coach.PoseHubAppTestCatalog.fromBytes(cat, semanticCatalogBytes: sem);
    r['actions'] = c.allActions.length;
    r['semanticComplete'] = c.semanticCompleteActions.length;
    r['pending'] = c.pendingActions.map((a) => a.id).toList();
    // updater 的「只增不删」核对
    final ids = {for (final a in c.allActions) a.id};
    final missing = [for (final a in old.allActions) if (!ids.contains(a.id)) a.id];
    if (missing.isNotEmpty) problems.add('missing_action_ids $missing');
    final ai = c.toAiCatalog();
    r['aiCatalogProblems'] = ai.problems.length;
    r['aiHasNew'] = ai[_newId] != null;
    if (ai.problems.isNotEmpty) problems.add('AI catalog problems ${ai.problems.take(5).toList()}');
    if (ai[_newId] != null) problems.add('AI catalog 出现 $_newId');
    final a = c.tryGet(_newId);
    if (a == null) {
      problems.add('缺 $_newId');
    } else {
      r['newFlags'] = {
        'complete': a.trainingDefinitionComplete,
        'training': a.availableForTraining,
        'app': a.availableForApp,
        'status': a.status.wireName,
        'voiceGuide': a.voiceGuide != null,
        'video': a.video.path,
      };
      if (a.trainingDefinitionComplete || a.availableForTraining || !a.availableForApp) problems.add('$_newId 标志不对');
      final mt = a.raw['motionTrack'];
      if (mt is! Map) {
        problems.add('$_newId 读不到 motionTrack');
      } else {
        final tb = await File('$dir/${mt['path']}').readAsBytes();
        final ok = tb.length == mt['bytes'] && sha256.convert(tb).toString() == mt['sha256'];
        final mk = mt['markers'] as Map;
        r['motionTrack'] = {
          'path': mt['path'], 'bytes': mt['bytes'], 'fps': mt['fps'], 'frames': mt['frames'], 'fileOk': ok,
          'start': [for (final m in mk['start'] as List) '${m['id']}@${m['frame']}'],
          'loopAngles': [for (final m in (mk['loopAngles'] as Map)['points'] as List) '${m['id']}@${m['frame']}'],
        };
        if (!ok) problems.add('轨道文件字节 / SHA 与 motionTrack 不符');
      }
    }
    // 旧 295 个：raw 逐字段相同、voiceGuide 解析结果与基线相同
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
    r['baseVoiceGuideActions'] = baseGuides;
    if (diff != 0) problems.add('$diff 个旧动作 raw 与 r2-v29 不同');
    if (guides != baseGuides) problems.add('voiceGuide 动作数 $guides ≠ 基线 $baseGuides');
    if (c.allActions.length != old.allActions.length + 1) problems.add('动作数 ${c.allActions.length}');
    if (c.semanticCompleteActions.length != old.semanticCompleteActions.length) problems.add('semanticComplete 数变了');
  } catch (e) {
    problems.add('解析失败（= updater catalog_invalid / semantic_invalid）：$e');
  }
  r['problems'] = problems;
  print('AIRFLARE_CATALOG_CHECK ${jsonEncode(r)}');
  exit(problems.isEmpty ? 0 : 1);
}
