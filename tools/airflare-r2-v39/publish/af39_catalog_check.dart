// r2-v39 目录（r2-v38 只把 breaking-airflare 的 motionTrack 三个描述换值：主轨道 r9f → r9g、loop r9f-loop-r1 → r9g-loop-r1、deformation af-dev-r6-r1 → af-dev-r6-r2）
// + flare-plans-r5（共享指针沿用）+ af-plans-r1（AF 计划包沿用）的纯 Dart 核对（不需要 Flutter 引擎；hark-sk 沙箱逐版核 SDK 兼容，渲染机可选跑）。
// 由 tools/airflare-r2-v38/publish/af38_catalog_check.dart 改：基线 r2-v38、pack r2-v39；motionTrack 只许 path / downloadUrl / bytes / sha256 / revision / source / loop / deformation 变，
// loop 内只许 path / downloadUrl / bytes / sha256 / revision / source / frameMap / closure / seamQuality / generator 变（segments / videoMapping / phases 不变）；成片 / 标记 / 分段 / 阶段封面 / 首启图不变。
// 只用 ugk_coach（SDK 根包）的 PoseHubAppTestCatalog 与 PoseHubPackFile。
//   dart run bin/af39_catalog_check.dart <base-r2-v38 目录> <r2-v39 目录> <base-plans-r5 目录> <sdk 标签> [<af-plans.json>]
// <r2-v39 目录> 下有 media/… 时另核 r9g 轨道 / 循环轨道 / 形变包 29 个引用文件字节 / SHA、形变包 full / loop 源轨 = 目录轨道。最后一行打印 AF39_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _afId = 'breaking-airflare';
const _allowed = {'motionTrack'};
const _deformation = <String, Object>{
  'path': 'media/breaking-airflare/r2-v39/af-dev-r6-r2/af-r6-deformation.json',
  'bytes': 9718,
  'sha256': 'dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6',
  'assetName': 'af-r6-deformation.json',
  'contentType': 'application/json',
  'downloadUrl': 'https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/af-r6-deformation.json',
  'status': 'ready',
};
// r2-v38 里被替换的 r6-r1 描述
const _prevDeformation = <String, Object>{
  'path': 'media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json',
  'bytes': 9718,
  'sha256': '4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b',
  'assetName': 'af-r6-deformation.json',
  'contentType': 'application/json',
  'downloadUrl': 'https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json',
  'status': 'ready',
};
const _trackPath = 'media/breaking-airflare/r2-v39/breaking-airflare.track.json';
const _trackSha = '2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a';
const _trackBytes = 687330;
const _loopPath = 'media/breaking-airflare/r2-v39/breaking-airflare.loop-track.json';
const _loopSha = '31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2';
const _loopBytes = 262903;
const _mtChanged = ['bytes', 'deformation', 'downloadUrl', 'loop', 'path', 'revision', 'sha256', 'source'];
const _loopChanged = ['bytes', 'closure', 'downloadUrl', 'frameMap', 'generator', 'path', 'revision', 'seamQuality', 'sha256', 'source'];
const _deformationRefs = 29;

Map<String, List<Object?>> _refs(Object? o, [Map<String, List<Object?>>? acc]) {
  final out = acc ?? <String, List<Object?>>{};
  if (o is Map) {
    if (o['path'] is String && o['sha256'] is String) {
      out[o['path'] as String] = [o['bytes'], o['sha256']];
      return out;
    }
    for (final v in o.values) {
      _refs(v, out);
    }
  } else if (o is List) {
    for (final v in o) {
      _refs(v, out);
    }
  }
  return out;
}
// [phaseKey, startFrame, endFrame, coverFrame, wraps, parts]
const _loopSegments = <List<Object>>[
  ['loop3', 18, 58, 58, false, [[18, 58]]],
  ['loop1', 58, 102, 102, false, [[58, 102]]],
  ['loop2', 102, 142, 122, false, [[102, 142]]],
  ['loop3', 142, 180, 180, false, [[142, 180]]],
  ['loop1', 180, 226, 203, false, [[180, 226]]],
  ['loop2', 226, 266, 246, true, [[226, 248], [0, 18]]],
];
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
    r['baseActions'] = old.allActions.length;
    if (old.allActions.length != 300) problems.add('基线解析动作数 ${old.allActions.length}');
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
        problems.add('${x.id} 不在 r2-v38');
        continue;
      }
      final keys = {...x.raw.keys, ...y.raw.keys};
      final diff = [for (final k in keys) if (jsonEncode(x.raw[k]) != jsonEncode(y.raw[k])) k];
      if (diff.isEmpty) continue;
      changed.add(x.id);
      if (x.id == _afId) {
        outside.addAll(diff.where((k) => !_allowed.contains(k)));
        for (final f in [x.video, x.cover, x.thumbnail]) {
          if (f.path.startsWith('media/$_afId/r2-v39/')) media++;
          if (!f.path.startsWith('media/$_afId/r2-v35/')) problems.add('$_afId 成片路径 ${f.path}（应仍是 r2-v35 对象）');
        }
      }
    }
    r['changedActions'] = changed;
    r['fixFieldsOutsideAllowed'] = outside;
    r['newMediaFiles'] = media;
    if (changed.join(',') != _afId) problems.add('变了的动作 $changed');
    if (outside.isNotEmpty) problems.add('$_afId 改了不允许的字段 $outside');
    if (media != 0) problems.add('新媒体 $media ≠ 0');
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
    if (mt['revision'] != 'r9g' || mt['frames'] != 661 || mt['bytes'] != _trackBytes) problems.add('motionTrack 不是 r9g');
    if (phases.length != 5) problems.add('segments phases ${phases.length}');
    if (mt['path'] != _trackPath || mt['sha256'] != _trackSha || mt['downloadUrl'] != 'https://media.uuugk.win/pack/r2-v1/$_trackPath') problems.add('轨道不是 r2-v39 的 r9g 对象');
    final tf = coach.PoseHubPackFile.fromJson(mt);
    if (tf.path != _trackPath || tf.bytes != _trackBytes || tf.sha256 != _trackSha) problems.add('PoseHubPackFile.fromJson(motionTrack) 读出 ${tf.path}/${tf.bytes}/${tf.sha256}');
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
    // ---- motionTrack：只许 _mtChanged 变（键与顺序不变，deformation 仍最后）；loop 内只许 _loopChanged 变（segments / videoMapping / phases = r2-v38 原样）
    final oldAf = old.tryGet(_afId)!;
    final oldMt = oldAf.raw['motionTrack'] as Map;
    final keysNow = mt.keys.cast<String>().toList();
    if (keysNow.join(',') != oldMt.keys.cast<String>().join(',') || keysNow.last != 'deformation') problems.add('motionTrack 键 $keysNow ≠ r2-v38（deformation 最后）');
    final mtDiff = [for (final k in oldMt.keys.cast<String>()) if (jsonEncode(mt[k]) != jsonEncode(oldMt[k])) k]..sort();
    final oldLoop = oldMt['loop'] as Map, curLoop = mt['loop'] as Map;
    final loopDiff = [for (final k in oldLoop.keys.cast<String>()) if (jsonEncode(curLoop[k]) != jsonEncode(oldLoop[k])) k]..sort();
    r['motionTrackDiff'] = mtDiff;
    r['loopDiff'] = loopDiff;
    if (mtDiff.join(',') != _mtChanged.join(',')) problems.add('motionTrack 变了的键 $mtDiff ≠ $_mtChanged');
    if (loopDiff.join(',') != _loopChanged.join(',') || curLoop.keys.join(',') != oldLoop.keys.join(',')) problems.add('motionTrack.loop 变了的键 $loopDiff ≠ $_loopChanged');
    if (jsonEncode((curLoop['closure'] as Map)['alphaDeg']) != jsonEncode((oldLoop['closure'] as Map)['alphaDeg']) ||
        jsonEncode((curLoop['source'] as Map)['range']) != '[246,493]') problems.add('loop 闭合 α / 范围变了');
    r['prevDeformationIsR6R1'] = jsonEncode(oldMt['deformation']) == jsonEncode(_prevDeformation);
    if (r['prevDeformationIsR6R1'] != true) problems.add('r2-v38 基线 motionTrack.deformation 不是 r6-r1 描述');
    final newLoop = mt['loop'] as Map;
    // typed 字段不受新键影响（旧 SDK 只认识 video / cover / thumbnail / 可用状态等，不认识 deformation）
    final typedSame = af.video.sha256 == oldAf.video.sha256 && af.cover.sha256 == oldAf.cover.sha256 && af.thumbnail.sha256 == oldAf.thumbnail.sha256 &&
        af.availableForApp == oldAf.availableForApp && af.availableForTraining == oldAf.availableForTraining;
    r['afTypedFieldsUnchanged'] = typedSame;
    if (!typedSame) problems.add('$_afId typed 字段与 r2-v38 不同');
    final dm = mt['deformation'];
    r['deformationRawKept'] = jsonEncode(dm) == jsonEncode(_deformation);
    if (r['deformationRawKept'] != true) problems.add('motionTrack.deformation ${jsonEncode(dm)} ≠ 写死描述');
    final df = coach.PoseHubPackFile.fromJson(dm);
    r['deformationPackFile'] = '${df.path.split('/').last}:${df.bytes}:${df.sha256.substring(0, 12)}:${df.downloadUri}';
    if (df.path != _deformation['path'] || df.bytes != _deformation['bytes'] || df.sha256 != _deformation['sha256'] || df.downloadUri.toString() != _deformation['downloadUrl']) {
      problems.add('PoseHubPackFile.fromJson(deformation) 读出 ${r['deformationPackFile']}');
    }
    final dfFile = File('$dir/${df.path}');
    if (dfFile.existsSync()) {
      final db = dfFile.readAsBytesSync();
      final ok = db.length == df.bytes && sha256.convert(db).toString() == df.sha256;
      final refs = _refs(jsonDecode(utf8.decode(db)));
      final base = df.path.substring(0, df.path.lastIndexOf('/') + 1);
      var good = 0;
      for (final e in refs.entries) {
        final f = File('$dir/$base${e.key}');
        if (f.existsSync()) {
          final b = f.readAsBytesSync();
          if (b.length == e.value[0] && sha256.convert(b).toString() == e.value[1]) good++;
        }
      }
      final dj = jsonDecode(utf8.decode(db)) as Map;
      final tracksOk = (dj['version'] == 'af-dev-r6-r2') && ((dj['full'] as Map)['source'] as Map)['sha256'] == mt['sha256'] &&
          ((dj['loop'] as Map)['source'] as Map)['sha256'] == (mt['loop'] as Map)['sha256'] && (dj['full'] as Map)['frames'] == mt['frames'] && (dj['loop'] as Map)['frames'] == (mt['loop'] as Map)['frames'];
      r['deformationFile'] = {'ok': ok, 'refs': refs.length, 'refsOk': good, 'tracksMatchCatalog': tracksOk};
      if (!ok || refs.length != _deformationRefs || good != _deformationRefs || !tracksOk) problems.add('形变包本地文件 ${r['deformationFile']}');
    }
    // 本地新轨道对象（build --out 下 media/…）：字节 = 描述
    for (final e in [[mt['path'], mt['bytes'], mt['sha256'], 'track'], [(mt['loop'] as Map)['path'], (mt['loop'] as Map)['bytes'], (mt['loop'] as Map)['sha256'], 'loop']]) {
      final f = File('$dir/${e[0]}');
      if (!f.existsSync()) continue;
      final b = f.readAsBytesSync();
      final ok = b.length == e[1] && sha256.convert(b).toString() == e[2];
      r['${e[3]}FileOk'] = ok;
      if (!ok) problems.add('本地 ${e[3]} 文件 ${b.length}/${sha256.convert(b)} ≠ 描述');
    }
    final ls = newLoop['segments'] as Map?;
    final items = ((ls?['segments'] as List?) ?? const []).cast<Map>();
    final got = [for (final x in items) [x['phaseKey'], x['startFrame'], x['endFrame'], x['coverFrame'], x['wraps'], x['parts']]];
    r['loopSegments'] = [for (final x in items) '${x['index']}:${x['phaseKey']}:${x['startFrame']}-${x['endFrame']}@${x['coverFrame']}${x['wraps'] == true ? '~wrap' : ''}'];
    r['loopSegmentsDisplay'] = ls?['display'];
    if (jsonEncode(got) != jsonEncode(_loopSegments) || ls?['display'] != 'equal-width' || ls?['unit'] != 'loopTrackFrame') problems.add('motionTrack.loop.segments ${jsonEncode(got)} ≠ 写死值');
    final lp = coach.PoseHubPackFile.fromJson(mt['loop']);
    final lm = mt['loop'] as Map;
    r['loop'] = {'path': lp.path, 'bytes': lp.bytes, 'sha256': lp.sha256.substring(0, 12), 'downloadUri': lp.downloadUri.toString(), 'frames': lm['frames'], 'fps': lm['fps'],
      'range': (lm['source'] as Map)['range'], 'videoFrames': (lm['videoMapping'] as Map)['videoFrames']};
    if (lp.path != _loopPath || lp.bytes != _loopBytes || lp.sha256 != _loopSha || lp.downloadUri.toString() != 'https://media.uuugk.win/pack/r2-v1/$_loopPath' ||
        lm['frames'] != 248 || lm['fps'] != 120 || lm['revision'] != 'r9g-loop-r1') problems.add('motionTrack.loop 收据不对');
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
    final order = _cmp('r2-v39', plans['min_catalog_pack'] as String);
    r['plans'] = {
      'version': plans['version'],
      'sha256': sha256.convert(pb).toString(),
      'min_catalog_pack': plans['min_catalog_pack'],
      'r2v39VsMin': order,
      'unknownDrills': unknown,
    };
    if (unknown.isNotEmpty) problems.add('plans drill 不在 AI catalog：$unknown');
    if (order == null || order < 0) problems.add('r2-v39 不满足 min_catalog_pack ${plans['min_catalog_pack']}');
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
      final ao = _cmp('r2-v39', aj['min_catalog_pack'] as String);
      r['afPlans'] = {'app': aj['app'], 'version': aj['version'], 'sha256': sha256.convert(ab).toString(), 'plans': (aj['plans'] as List).length,
        'min_catalog_pack': aj['min_catalog_pack'], 'r2v39VsMin': ao, 'r2v33VsMin': _cmp('r2-v33', aj['min_catalog_pack'] as String), 'unknownDrills': aunk};
      if (aunk.isNotEmpty) problems.add('af-plans drill 不在 AI catalog：$aunk');
      if (aj['app'] != 'af-plans' || ao == null || ao < 0) problems.add('af-plans app / min_catalog_pack 不对');
    }
  } catch (e, st) {
    problems.add('解析失败（= updater catalog_invalid / semantic_invalid）：$e ${st.toString().split('\n').first}');
  }
  r['problems'] = problems;
  print('AF39_CATALOG_CHECK ${jsonEncode(r)}');
  exit(problems.isEmpty ? 0 : 1);
}
