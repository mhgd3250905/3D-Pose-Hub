// r2-v33 目录 + flare-plans-r5 的纯 Dart 核对（不需要 Flutter 引擎；hark-sk 沙箱用来逐版核 SDK 兼容，渲染机可选跑）。由 catalog32_check.dart 改。
// 只用 ugk_coach（SDK 仓库根包）的 PoseHubAppTestCatalog —— 它就是 PoseHubCatalogUpdater 下载新目录后调用的同一个解析器
// （catalog_invalid / semantic_invalid 都出自这里）。旧 SDK（0.8.0…1.0.4）都没有 motionTrack / segments 字段：不认识的键原样留在 action.raw，
// 这里核「多了 segments、markers 换值」不会让任何一版解析失败，并按 App 的读法（raw['motionTrack']）读出轨道、标记、分段。
// 指针、SHA、下载、缓存、plans 安装那一层由 af33_preflight_test.dart / plans33_preflight_test.dart（flutter test）在渲染机核。
//
//   在 SDK worktree 外建一个临时包：pubspec 写 dependencies: ugk_coach: {path: <SDK 根>}，把本文件放进 bin/，dart pub get，然后：
//   dart run bin/af33_catalog_check.dart <base-r2-v32 目录> <r2-v33 目录（含 catalog.json 或 catalog.draft.json、catalog/catalog.json）> <base-plans-r5 目录> <sdk 标签>
// 最后一行打印 AF33_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _afId = 'breaking-airflare';
const _allowed = {
  'rhythm', 'source', 'revision', 'trainingSemantics', 'sourceRevision', 'mediaRevision', 'packRevision', 'repairReason', 'files', 'motionTrack',
};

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
  r['semanticSameAsBase'] = sha256.convert(sem).toString() == sha256.convert(baseSem).toString();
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
    r['aiHasAf'] = ai[_afId] != null;
    if (ai.problems.isNotEmpty) problems.add('AI catalog problems ${ai.problems.take(5).toList()}');
    if (ai[_afId] != null) problems.add('$_afId 进了 AI catalog');
    final oldById = {for (final x in old.allActions) x.id: x};
    final changed = <String>[], outside = <String>[];
    var media = 0;
    for (final x in c.allActions) {
      final y = oldById[x.id];
      if (y == null) {
        problems.add('${x.id} 不在 r2-v32');
        continue;
      }
      final keys = {...x.raw.keys, ...y.raw.keys};
      final diff = [for (final k in keys) if (jsonEncode(x.raw[k]) != jsonEncode(y.raw[k])) k];
      if (diff.isEmpty) continue;
      changed.add(x.id);
      if (x.id == _afId) {
        outside.addAll(diff.where((k) => !_allowed.contains(k)));
        for (final f in [x.video, x.cover, x.thumbnail]) {
          if (f.path.startsWith('media/$_afId/r2-v33/')) media++;
        }
      }
    }
    r['changedActions'] = changed;
    r['fixFieldsOutsideAllowed'] = outside;
    r['newMediaFiles'] = media;
    if (changed.join(',') != _afId) problems.add('变了的动作 $changed');
    if (outside.isNotEmpty) problems.add('$_afId 改了不允许的字段 $outside');
    if (media != 3) problems.add('新媒体 $media ≠ 3');
    if (c.allActions.length != 300) problems.add('动作数 ${c.allActions.length}');
    if (c.semanticCompleteActions.length != old.semanticCompleteActions.length) problems.add('semanticComplete 数 ${c.semanticCompleteActions.length}');
    if ((r['pending'] as List).join(',') != _afId) problems.add('pending ${r['pending']}');
    // ---- App 的读法：catalog.tryGet('breaking-airflare').raw['motionTrack']
    final af = c.tryGet(_afId)!;
    final mt = af.raw['motionTrack'] as Map;
    final sg = mt['segments'] as Map;
    final phases = (sg['phases'] as List).cast<Map>();
    r['motionTrack'] = {
      'revision': mt['revision'],
      'frames': mt['frames'],
      'fps': mt['fps'],
      'bytes': mt['bytes'],
      'sha256': mt['sha256'],
      'path': mt['path'],
      'start': [for (final m in ((mt['markers'] as Map)['start'] as List).cast<Map>()) '${m['id']}@${m['frame']}'],
      'loopAngles': [for (final m in (((mt['markers'] as Map)['loopAngles'] as Map)['points'] as List).cast<Map>()) '${m['id']}@${m['frame']}'],
      'segments': [
        for (final p in phases)
          '${p['phaseKey']}:${[for (final s in (p['segments'] as List).cast<Map>()) '${s['lap']}:${s['startFrame']}-${s['endFrame']}@${s['coverFrame']}'].join('|')}',
      ],
    };
    if (mt['revision'] != 'r9f' || mt['frames'] != 661 || mt['bytes'] != 686997) problems.add('motionTrack 不是 r9f');
    if (phases.length != 5) problems.add('segments phases ${phases.length}');
    // ---- plans r5（沿用）：App 的读法
    final pb = await File('$plansDir/flare-plans.json').readAsBytes();
    final plans = jsonDecode(utf8.decode(pb)) as Map;
    final unknown = <String>[];
    for (final p in plans['plans'] as List) {
      for (final it in [...(p['items'] as List), ...((p['strengtheningItems'] as List?) ?? const [])]) {
        for (final k in const ['drill', 'trainingDrill', 'secondaryStretchDrill']) {
          final id = (it as Map)[k];
          if (id is String && ai[id] == null) unknown.add('${p['id']}:$id');
        }
      }
    }
    final order = _cmp('r2-v33', plans['min_catalog_pack'] as String);
    r['plans'] = {
      'version': plans['version'],
      'sha256': sha256.convert(pb).toString(),
      'min_catalog_pack': plans['min_catalog_pack'],
      'r2v33VsMin': order,
      'unknownDrills': unknown,
    };
    if (unknown.isNotEmpty) problems.add('plans drill 不在 AI catalog：$unknown');
    if (order == null || order < 0) problems.add('r2-v33 不满足 min_catalog_pack ${plans['min_catalog_pack']}');
  } catch (e, st) {
    problems.add('解析失败（= updater catalog_invalid / semantic_invalid）：$e ${st.toString().split('\n').first}');
  }
  r['problems'] = problems;
  print('AF33_CATALOG_CHECK ${jsonEncode(r)}');
  exit(problems.isEmpty ? 0 : 1);
}
