// r2-v35 目录 + flare-plans-r5（共享指针沿用）+ af-plans-r1（AF 计划包沿用）的纯 Dart 核对（不需要 Flutter 引擎；hark-sk 沙箱逐版核 SDK 兼容，渲染机可选跑）。
// 由 tools/airflare-r2-v34/publish/af34_catalog_check.dart 改：基线 r2-v34、pack r2-v35；AF 只换成片（永续循环）+ 加 motionTrack.loop（r9f 轨道 / 标记 / 分段 / 阶段封面 / 首启图不变）。
// 只用 ugk_coach（SDK 根包）的 PoseHubAppTestCatalog（= PoseHubCatalogUpdater 下载新目录后调用的同一个解析器）与 PoseHubPackFile（AirFlare-App 读 motionTrack 收据用的同一个类）。
//   dart run bin/af35_catalog_check.dart <base-r2-v34 目录> <r2-v35 目录> <base-plans-r5 目录> <sdk 标签> [<af-plans.json>]
// 最后一行打印 AF35_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _afId = 'breaking-airflare';
const _allowed = {
  'rhythm', 'source', 'revision', 'trainingSemantics', 'mediaRevision', 'packRevision', 'repairReason', 'files', 'motionTrack',
};
const _coverKeys = ['122', '178', '348', '368', '426'];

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
        problems.add('${x.id} 不在 r2-v34');
        continue;
      }
      final keys = {...x.raw.keys, ...y.raw.keys};
      final diff = [for (final k in keys) if (jsonEncode(x.raw[k]) != jsonEncode(y.raw[k])) k];
      if (diff.isEmpty) continue;
      changed.add(x.id);
      if (x.id == _afId) {
        outside.addAll(diff.where((k) => !_allowed.contains(k)));
        for (final f in [x.video, x.cover, x.thumbnail]) {
          if (f.path.startsWith('media/$_afId/r2-v35/')) media++;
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
    if (mt['path'] != 'media/$_afId/r2-v33/$_afId.track.json' || mt['sha256'] != '5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351') problems.add('轨道不是 r2-v33 的 r9f 对象');
    // ---- phaseCovers（AirFlare-App 定死：键 = coverFrame 字符串，值 = SDK 文件描述）+ onboardingFigure
    final pc = mt['phaseCovers'];
    final covers = <String>[];
    final segCovers = {for (final p in phases) for (final s in (p['segments'] as List).cast<Map>()) '${s['coverFrame']}'};
    if (pc is! Map || (pc.keys.toList()).join(',') != _coverKeys.join(',')) {
      problems.add('phaseCovers 键 ${pc is Map ? pc.keys.toList() : pc}');
    } else {
      for (final e in pc.entries) {
        final f = coach.PoseHubPackFile.fromJson(e.value);
        covers.add('${e.key}:${f.path.split('/').last}:${f.bytes}:${f.sha256.substring(0, 12)}');
        if (!segCovers.contains(e.key)) problems.add('phaseCovers ${e.key} 不是 segments coverFrame');
        if (!f.path.startsWith('media/$_afId/r2-v34/') || f.sha256.length != 64 || f.bytes <= 0) problems.add('phaseCovers ${e.key} 收据不对（应仍是 r2-v34 对象）');
      }
    }
    final ob = coach.PoseHubPackFile.fromJson(mt['onboardingFigure']);
    r['phaseCovers'] = covers;
    r['onboardingFigure'] = '${ob.path.split('/').last}:${ob.bytes}:${(mt['onboardingFigure'] as Map)['trackFrame']}';
    if (!ob.path.startsWith('media/$_afId/r2-v34/')) problems.add('onboardingFigure 路径 ${ob.path}');
    // ---- motionTrack.loop（新）：App 读法同 motionTrack 本体（PoseHubPackFile.fromJson）；其余键 = r2-v34 原样
    final oldMt = old.tryGet(_afId)!.raw['motionTrack'] as Map;
    final keysNow = mt.keys.cast<String>().toList();
    if (keysNow.join(',') != [...oldMt.keys.cast<String>(), 'loop'].join(',')) problems.add('motionTrack 键 $keysNow ≠ r2-v34 + loop');
    for (final k in oldMt.keys) {
      if (jsonEncode(mt[k]) != jsonEncode(oldMt[k])) problems.add('motionTrack.$k 与 r2-v34 不同');
    }
    final lp = coach.PoseHubPackFile.fromJson(mt['loop']);
    final lm = mt['loop'] as Map;
    r['loop'] = {'path': lp.path, 'bytes': lp.bytes, 'sha256': lp.sha256.substring(0, 12), 'downloadUri': lp.downloadUri.toString(), 'frames': lm['frames'], 'fps': lm['fps'],
      'range': (lm['source'] as Map)['range'], 'videoFrames': (lm['videoMapping'] as Map)['videoFrames']};
    if (lp.path != 'media/$_afId/r2-v35/$_afId.loop-track.json' || lp.bytes != 262571 || lp.sha256 != 'a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1' ||
        lm['frames'] != 248 || lm['fps'] != 120) problems.add('motionTrack.loop 收据不对');
    final rh = af.raw['rhythm'] as Map;
    r['rhythm'] = {'frames': rh['frames'], 'durationSeconds': rh['durationSeconds'], 'coverFrame': rh['coverFrame'], 'video': af.video.path.split('/').last};
    if (rh['frames'] != 124 || rh['coverFrame'] != 61) problems.add('rhythm 不是 124 / 61');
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
    final order = _cmp('r2-v35', plans['min_catalog_pack'] as String);
    r['plans'] = {
      'version': plans['version'],
      'sha256': sha256.convert(pb).toString(),
      'min_catalog_pack': plans['min_catalog_pack'],
      'r2v35VsMin': order,
      'unknownDrills': unknown,
    };
    if (unknown.isNotEmpty) problems.add('plans drill 不在 AI catalog：$unknown');
    if (order == null || order < 0) problems.add('r2-v35 不满足 min_catalog_pack ${plans['min_catalog_pack']}');
    // ---- af-plans-r1（AF 计划包；AirFlare-App 读法 = snapshot.plans 里的 drill / secondaryStretchDrill 都要在目录里）
    if (args.length > 4) {
      final ab = await File(args[4]).readAsBytes();
      final aj = jsonDecode(utf8.decode(ab)) as Map;
      final aunk = <String>[];
      for (final p in aj['plans'] as List) {
        for (final it in [...(p['items'] as List), ...((p['strengtheningItems'] as List?) ?? const [])]) {
          for (final k in const ['drill', 'trainingDrill', 'secondaryStretchDrill']) {
            final id = (it as Map)[k];
            if (id is String && ai[id] == null) aunk.add('${p['id']}:$id');
          }
        }
      }
      final ao = _cmp('r2-v35', aj['min_catalog_pack'] as String);
      r['afPlans'] = {'app': aj['app'], 'version': aj['version'], 'sha256': sha256.convert(ab).toString(), 'plans': (aj['plans'] as List).length,
        'min_catalog_pack': aj['min_catalog_pack'], 'r2v35VsMin': ao, 'r2v33VsMin': _cmp('r2-v33', aj['min_catalog_pack'] as String), 'unknownDrills': aunk};
      if (aunk.isNotEmpty) problems.add('af-plans drill 不在 AI catalog：$aunk');
      if (aj['app'] != 'af-plans' || ao == null || ao < 0) problems.add('af-plans app / min_catalog_pack 不对');
    }
  } catch (e, st) {
    problems.add('解析失败（= updater catalog_invalid / semantic_invalid）：$e ${st.toString().split('\n').first}');
  }
  r['problems'] = problems;
  print('AF35_CATALOG_CHECK ${jsonEncode(r)}');
  exit(problems.isEmpty ? 0 : 1);
}
