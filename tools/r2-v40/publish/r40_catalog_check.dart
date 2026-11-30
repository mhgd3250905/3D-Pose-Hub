// r2-v40 目录（r2-v39 + 视觉审核修复 39 个动作）的纯 Dart 核对（不需要 Flutter 引擎；hark-sk 沙箱逐版核 SDK 兼容，渲染机可选跑）。
// 由 tools/airflare-r2-v39/publish/af39_catalog_check.dart 的思路改：只用 ugk_coach（SDK 根包）的 PoseHubAppTestCatalog 与 PoseHubPackFile。
//   dart run bin/r40_catalog_check.dart <base-r2-v39 目录> <r2-v40 目录> <sdk 标签>
// 核：两份目录都由本 SDK 解析出 300 个动作；变了的动作 = 名单 39 个、每个只在允许的顶层键上变；SDK 解析出的成片 / 封面 / 缩略图 = 原始 JSON；
// 新媒体 104 个（render 32 × 3 + render-video 4 × 1 + cover 2 × 2），路径在 media/<id>/r2-v40/，<r2-v40 目录>/media/… 下字节 / SHA 对；breaking-airflare 原始 JSON 不变；AI catalog problems 0、AI catalog 不含 AF；
// 讲解句数不变。最后一行打印 R40_CATALOG_CHECK {json}；有问题退出码 1。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;

const _afId = 'breaking-airflare';
const _pack = 'r2-v40';
const _render = [
  'n-leg-circles', 'w-bird-dog', 'n-straddle-fold', 'o-chair-knee-extension', 'h-band-leg-out', 'erectors-C',
  'hip-abductors-B', 'n-half-split', 'o-seated-ham', 'quadriceps-C', 'h-wall-straddle', 'h-knee-wall-dorsiflexion-native',
  'erectors-A', 'h-good-morning', 's-pigeon', 'o-seated-twist', 't-forearm-side-plank', 't-9090-back-knee-lift',
  't-straddle-active-lift', 'h-db-overhead-triceps-extension', 'adductors-C', 'o-supported-ankle-inversion', 'o-supported-ankle-eversion',
  'h-unsupported-star-reach-native', 'o-supported-star-reach', 'h-chair-kickback', 'triceps-B', 't-wall-handstand-hold', 'h-db-supported-calf-raise',
  'h-db-split-squat', 'hip-flexors-B', 't-wall-leg-arc-swing',
];
// render-video：只换成片（新封面 / 缩略图与 r2-v39 现行逐字节相同，沿用现行描述符）；允许变的顶层键与 render 相同
const _renderVideo = ['h-kneeling-pushup', 'abs-B', 'h-chair-sit-to-stand', 'h-band-face-pull'];
const _cover = {'h-forward-lunge': 75, 't-lsit-open-close': 60};
const _metadata = {'h-bulgarian': 180};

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

Future<void> main(List<String> args) async {
  final baseDir = args[0], dir = args[1], sdk = args[2];
  final problems = <String>[];
  void p(String s) {
    if (problems.length < 40) problems.add(s);
  }

  final baseBytes = await File('$baseDir/catalog.json').readAsBytes();
  final baseSem = await File('$baseDir/catalog/catalog.json').readAsBytes();
  final catBytes = await File('$dir/catalog.json').readAsBytes();
  final semBytes = await File('$dir/catalog/catalog.json').readAsBytes();
  final base = coach.PoseHubAppTestCatalog.fromBytes(baseBytes, semanticCatalogBytes: baseSem);
  final cat = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
  final baseRaw = {for (final a in (jsonDecode(utf8.decode(baseBytes)) as Map)['actions'] as List) (a as Map)['id'] as String: a};
  final allowed = <String, List<String>>{
    for (final i in _render) i: const ['files', 'mediaRevision', 'repairReason', 'revision', 'source'],
    for (final i in _renderVideo) i: const ['files', 'mediaRevision', 'repairReason', 'revision', 'source'],
    for (final i in _cover.keys) i: const ['files', 'rhythm'],
    for (final i in _metadata.keys) i: const ['rhythm'],
  };
  final changed = <String>[];
  var newMedia = 0, newMediaOk = 0, typedMismatch = 0, untouchedDiff = 0;
  for (final a in cat.allActions) {
    final old = baseRaw[a.id];
    if (old == null) {
      p('${a.id} 不在基线');
      continue;
    }
    final keys = {...old.keys.cast<String>(), ...a.raw.keys};
    final diff = [for (final k in keys) if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) k]..sort();
    if (diff.isNotEmpty) changed.add(a.id);
    final allow = allowed[a.id];
    if (allow == null) {
      untouchedDiff += diff.length;
      continue;
    }
    if (diff.join(',') != allow.join(',')) p('${a.id} 变了的顶层键 $diff ≠ $allow');
    final files = a.raw['files'] as Map, oldFiles = old['files'] as Map;
    final typed = <String, coach.PoseHubPackFile>{'video': a.video, 'cover': a.cover, 'thumbnail': a.thumbnail};
    for (final kind in typed.keys) {
      final f = typed[kind]!;
      final raw = files[kind] as Map;
      if (f.path != raw['path'] || f.sha256 != raw['sha256'] || f.bytes != raw['bytes']) typedMismatch++;
      final shouldChange = _render.contains(a.id) || (_renderVideo.contains(a.id) && kind == 'video') || (_cover.containsKey(a.id) && kind != 'video');
      if ((jsonEncode(raw) != jsonEncode(oldFiles[kind])) != shouldChange) p('${a.id}.$kind 变化不符');
      if (!shouldChange) continue;
      newMedia++;
      if (!f.path.startsWith('media/${a.id}/$_pack/')) p('${a.id}.$kind 路径 ${f.path}');
      final fp = File('$dir/${f.path}');
      if (await fp.exists()) {
        final b = await fp.readAsBytes();
        if (b.length == f.bytes && sha256.convert(b).toString() == f.sha256) newMediaOk++;
      }
    }
    final want = _cover[a.id] ?? _metadata[a.id];
    if (want != null && (a.raw['rhythm'] as Map)['coverFrame'] != want) p('${a.id} coverFrame ≠ $want');
  }
  final ai = cat.toAiCatalog();
  final afSame = jsonEncode(cat.tryGet(_afId)?.raw) == jsonEncode(baseRaw[_afId]);
  final expect = [..._render, ..._renderVideo, ..._cover.keys, ..._metadata.keys]..sort();
  changed.sort();
  if (cat.allActions.length != 300 || base.allActions.length != 300) p('解析动作数 ${cat.allActions.length} / ${base.allActions.length}');
  if (changed.join(',') != expect.join(',')) p('变了的动作 ${changed.length} ≠ 名单 ${expect.length}');
  if (untouchedDiff != 0) p('未改动作有 $untouchedDiff 个字段变了');
  if (typedMismatch != 0) p('SDK 解析值 ≠ 原始 JSON $typedMismatch 处');
  if (newMedia != 104 || newMediaOk != 104) p('新媒体 $newMediaOk/$newMedia ≠ 104'); // 32 × 3 + 4 + 2 × 2
  if (!afSame) p('$_afId 变了');
  if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
  if (ai[_afId] != null) p('AI catalog 含 $_afId');
  if (_sentences(cat.allActions) != _sentences(base.allActions)) p('讲解句数变了');
  final out = {
    'sdk': sdk,
    'catalogSha256': sha256.convert(catBytes).toString(),
    'catalogBytes': catBytes.length,
    'actions': cat.allActions.length,
    'baseActions': base.allActions.length,
    'changedCount': changed.length,
    'untouchedFieldDiff': untouchedDiff,
    'typedMismatch': typedMismatch,
    'newMediaFiles': newMedia,
    'newMediaFilesOk': newMediaOk,
    'afUnchanged': afSame,
    'aiCatalogProblems': ai.problems.length,
    'semanticComplete': cat.semanticCompleteActions.length,
    'guideSentences': _sentences(cat.allActions),
    'problems': problems,
  };
  // ignore: avoid_print
  print('R40_CATALOG_CHECK ${jsonEncode(out)}');
  exit(problems.isEmpty ? 0 : 1);
}
