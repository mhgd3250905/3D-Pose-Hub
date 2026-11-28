// r2-v32 目录 + flare-plans-r5 的纯 Dart 核对（不需要 Flutter 引擎；hark-sk 沙箱用来逐版核 SDK 兼容，渲染机可选跑）。由 catalog31_check.dart 改。
// 只用 ugk_coach（SDK 仓库根包）的 PoseHubAppTestCatalog —— 它就是 PoseHubCatalogUpdater 下载新目录后调用的同一个解析器
// （catalog_invalid / semantic_invalid 都出自这里）。指针、SHA、下载、缓存、plans 安装那一层由 warmup32_preflight_test.dart /
// plans32_preflight_test.dart（flutter test）在渲染机核。plans 这里只按 App 的读法核：计划里每个 drill 都在 r2-v32 的 AI catalog 里，
// t-wall-leg-arc-swing 的 voiceCue = 目录主要领；min_catalog_pack 按 SDK 规则（r<系列>-v<号> 数字比较）r2-v32 ≥ r2-v31。
//
//   在 SDK worktree 外建一个临时包：pubspec 写 dependencies: ugk_coach: {path: <SDK 根>}，把本文件放进 bin/，dart pub get，然后：
//   dart run bin/catalog32_check.dart <base-r2-v31 目录> <r2-v32 目录（含 catalog.json 或 catalog.draft.json、catalog/catalog.json）> <base-plans-r5 目录> <sdk 标签>
// 最后一行打印 WARMUP32_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _fixId = 't-wall-leg-arc-swing';
const _pending = ['breaking-airflare'];
const _allowed = {'files', 'source', 'mediaRevision', 'revision', 'repairReason', 'recipe', 'rhythm', 'trainingSemantics'};

int? _cmp(String a, String b) {
  final re = RegExp(r'^r(\d+)-v(\d+)$');
  final x = re.firstMatch(a), y = re.firstMatch(b);
  if (x == null || y == null) return null;
  final s = int.parse(x.group(1)!).compareTo(int.parse(y.group(1)!));
  return s != 0 ? s : int.parse(x.group(2)!).compareTo(int.parse(y.group(2)!));
}

Future<void> main(List<String> args) async {
  final base = args[0], dir = args[1], plansDir = args[2], label = args.length > 3 ? args[3] : '?';
  final problems = <String>[];
  final r = <String, Object?>{'sdk': label};
  final baseCat = await File('$base/catalog.json').readAsBytes();
  final baseSem = await File('$base/catalog/catalog.json').readAsBytes();
  final cf = File('$dir/catalog.json').existsSync() ? File('$dir/catalog.json') : File('$dir/catalog.draft.json');
  final cat = await cf.readAsBytes();
  final sem = await File('$dir/catalog/catalog.json').readAsBytes();
  r['catalog'] = cf.path.split('/').last;
  r['catalogSha256'] = sha256.convert(cat).toString();
  r['catalogBytes'] = cat.length;
  try {
    final old = coach.PoseHubAppTestCatalog.fromBytes(baseCat, semanticCatalogBytes: baseSem);
    coach.PoseHubAppTestCatalog.fromBytes(cat); // updater 第一步
    final c = coach.PoseHubAppTestCatalog.fromBytes(cat, semanticCatalogBytes: sem); // 第二步（严格）
    r['actions'] = c.allActions.length;
    r['semanticComplete'] = c.semanticCompleteActions.length;
    r['pending'] = c.pendingActions.map((a) => a.id).toList();
    final ai = c.toAiCatalog();
    r['aiCatalogProblems'] = ai.problems.length;
    r['aiDrills'] = ai.drills.length;
    if (ai.problems.isNotEmpty) problems.add('AI catalog problems ${ai.problems.take(5).toList()}');
    if (ai[_fixId] == null) problems.add('$_fixId 不在 AI catalog');
    final oldById = {for (final x in old.allActions) x.id: x};
    final changed = <String>[], outside = <String>[];
    var media = 0;
    for (final x in c.allActions) {
      final y = oldById[x.id];
      if (y == null) {
        problems.add('${x.id} 不在 r2-v31');
        continue;
      }
      final keys = {...x.raw.keys, ...y.raw.keys};
      final diff = [for (final k in keys) if (jsonEncode(x.raw[k]) != jsonEncode(y.raw[k])) k];
      if (diff.isEmpty) continue;
      changed.add(x.id);
      if (x.id == _fixId) {
        outside.addAll(diff.where((k) => !_allowed.contains(k)));
        for (final f in [x.video, x.cover, x.thumbnail]) {
          if (f.path.startsWith('media/$_fixId/r2-v32/')) media++;
        }
        if (jsonEncode(x.raw['voice']) != jsonEncode(y.raw['voice']) || x.voiceGuide == null) problems.add('$_fixId 语音与 r2-v31 不同');
      }
    }
    r['changedActions'] = changed;
    r['fixFieldsOutsideAllowed'] = outside;
    r['newMediaFiles'] = media;
    if (changed.join(',') != _fixId) problems.add('变了的动作 $changed');
    if (outside.isNotEmpty) problems.add('$_fixId 改了不允许的字段 $outside');
    if (media != 3 && cf.path.endsWith('catalog.json')) problems.add('新媒体 $media ≠ 3');
    if (c.allActions.length != 300) problems.add('动作数 ${c.allActions.length}');
    if (c.semanticCompleteActions.length != old.semanticCompleteActions.length) problems.add('semanticComplete 数 ${c.semanticCompleteActions.length}');
    if ((r['pending'] as List).join(',') != _pending.join(',')) problems.add('pending ${r['pending']}');
    // ---- plans r5（沿用）：App 的读法
    final pb = await File('$plansDir/flare-plans.json').readAsBytes();
    final plans = jsonDecode(utf8.decode(pb)) as Map;
    final unknown = <String>[];
    String? fixCue;
    for (final p in plans['plans'] as List) {
      for (final it in [...(p['items'] as List), ...((p['strengtheningItems'] as List?) ?? const [])]) {
        for (final k in const ['drill', 'trainingDrill', 'secondaryStretchDrill']) {
          final id = (it as Map)[k];
          if (id is String && ai[id] == null) unknown.add('${p['id']}:$id');
        }
        if ((it as Map)['drill'] == _fixId) fixCue = it['voiceCue'] as String?;
      }
    }
    final fx = c.tryGet(_fixId)!;
    final catCue = ((fx.raw['cues'] as Map)['zh'] as List)[fx.raw['primaryCue'] as int];
    final order = _cmp('r2-v32', plans['min_catalog_pack'] as String);
    r['plans'] = {
      'version': plans['version'],
      'sha256': sha256.convert(pb).toString(),
      'min_catalog_pack': plans['min_catalog_pack'],
      'r2v32VsMin': order,
      'unknownDrills': unknown,
      'fixCueMatchesCatalog': fixCue == catCue,
    };
    if (unknown.isNotEmpty) problems.add('plans drill 不在 AI catalog：$unknown');
    if (fixCue != catCue) problems.add('$_fixId voiceCue $fixCue ≠ 目录主要领 $catCue');
    if (order == null || order < 0) problems.add('r2-v32 不满足 min_catalog_pack ${plans['min_catalog_pack']}');
  } catch (e, st) {
    problems.add('解析失败（= updater catalog_invalid / semantic_invalid）：$e ${st.toString().split('\n').first}');
  }
  r['problems'] = problems;
  print('WARMUP32_CATALOG_CHECK ${jsonEncode(r)}');
  exit(problems.isEmpty ? 0 : 1);
}
