// r2-v40（r2-v39 + 视觉审核修复：32 个动作换成片 / 封面 / 缩略图与出处字段，4 个只换成片与出处字段（封面 / 缩略图沿用 r2-v39），h-forward-lunge、t-lsit-open-close 换封面 / 缩略图与 coverFrame，
// h-bulgarian 只改 coverFrame；新媒体对象 104 个，在 media/<id>/r2-v40/）SDK 目录预检。
// 由 tools/airflare-r2-v39/publish/af39_preflight_test.dart 改：基线 r2-v39、pack r2-v40、环境变量前缀 R40_、结果行 R40_PREFLIGHT；
// 「改了什么」换成：变了的动作 = 名单 39 个，每个只在允许的顶层键上变（render / render-video：files / source / mediaRevision / revision / repairReason；
// cover：files / rhythm；metadata：rhythm），其余 261 个动作（含 breaking-airflare）原始 JSON 与 r2-v39 相同。
// 旧 SDK 兼容 —— 基线与新目录都由本 SDK 解析出 300 个动作；SDK 解析出的成片 / 封面 / 缩略图（PoseHubPackFile）= 原始 JSON；
// 新媒体：local 读 R40_PACK_DIR/media/…，online 按 downloadUrl 下载，逐个核字节 / SHA；路径都在 media/<id>/r2-v40/。语音 / 讲解句数不变。
// 复制到 ugk-3d-pose-sdk 的 packages/ugk_trainer_runtime/test/ 下运行（六版各一遍）：
//   本地：R40_MODE=local R40_PACK_DIR=<build_r2_v40 --out> R40_BASE_DIR=<…/tools/r2-v40/publish/base-r2-v39> R40_PLANS_DIR=<…/r2-v35 的 base-plans-r5> flutter test test/r40_preflight_test.dart
//   线上：R40_MODE=online R40_CHANNEL=dev R40_BASE_DIR=<…/base-r2-v39> flutter test test/r40_preflight_test.dart
// 结果打印一行：R40_PREFLIGHT {json}；不通过时测试失败。
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _afId = 'breaking-airflare';
const _count = 300;
const _prev = 'r2-v39';
const _pack = 'r2-v40';
// 名单（= tools/r2-v40/publish/actions-r2v40.json；id → 允许 / 必须变化的顶层键）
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
const _renderKeys = ['files', 'mediaRevision', 'repairReason', 'revision', 'source'];
const _coverKeys = ['files', 'rhythm'];
const _metadataKeys = ['rhythm'];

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

Future<List<int>> _download(String url) async {
  final client = HttpClient();
  try {
    for (final wait in const [0, 2, 4, 8, 16, 32]) {
      if (wait > 0) await Future<void>.delayed(Duration(seconds: wait));
      try {
        final req = await client.getUrl(Uri.parse(url));
        req.headers.set('User-Agent', 'curl/8.5.0');
        final res = await req.close();
        if (res.statusCode == 429 || res.statusCode >= 500) {
          await res.drain<void>();
          continue;
        }
        if (res.statusCode != 200) throw HttpException('HTTP ${res.statusCode} $url');
        final out = <int>[];
        await for (final c in res) {
          out.addAll(c);
        }
        return out;
      } on SocketException {
        continue;
      }
    }
    throw HttpException('重试后仍失败 $url');
  } finally {
    client.close();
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

List<String> _diffPaths(Object? a, Object? b, String prefix, int depth) {
  if (jsonEncode(a) == jsonEncode(b)) return const [];
  if (depth == 0 || a is! Map || b is! Map) return [prefix];
  final out = <String>[];
  for (final k in {...a.keys.cast<String>(), ...b.keys.cast<String>()}) {
    out.addAll(_diffPaths(a[k], b[k], prefix.isEmpty ? k : '$prefix.$k', depth - 1));
  }
  return out..sort();
}

void main() {
  final env = Platform.environment;
  final baseDir = env['R40_BASE_DIR']!;
  final mode = env['R40_MODE'] ?? 'local';
  final dir = env['R40_PACK_DIR'] ?? '';
  final expectPack = env['R40_EXPECT_PACK'] ?? _pack;

  test('r2-v40 visual-audit media replace pack preflight', () async {
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final localPack = poseHubPackVersionOf(local);
    final baseTop = jsonDecode(utf8.decode(baseCatalog)) as Map;
    final baseRaw = {
      for (final a in baseTop['actions'] as List) (a as Map)['id'] as String: a,
    };
    final baseSentences = _sentences(local.allActions);
    final baseParsed = local.allActions.length;
    final PoseHubCatalogChannel channel;
    _FileHttp? http;
    String? semPath;
    if (mode != 'local' && mode != 'online') throw ArgumentError('R40_MODE 只能 local / online：$mode');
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
      final pd = env['R40_PLANS_DIR'];
      if (plans is Map && pd != null) {
        routes[plans['url'] as String] = '$pd/flare-plans.json';
        final pj = jsonDecode(await File('$pd/flare-plans.json').readAsString()) as Map;
        routes[(pj['voice_manifest'] as Map)['url'] as String] = '$pd/flare-plan-voice-r4.manifest.json';
      }
      http = _FileHttp(routes);
      channel = PoseHubCatalogChannel.dev;
    } else {
      channel = PoseHubCatalogChannel.values.byName(env['R40_CHANNEL'] ?? 'dev');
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
      final catTop = jsonDecode(utf8.decode(catBytes)) as Map;
      final topDiff = [
        for (final k in {...catTop.keys.cast<String>(), ...baseTop.keys.cast<String>()})
          if (k != 'actions' && jsonEncode(catTop[k]) != jsonEncode(baseTop[k])) k,
      ]..sort();
      result['topLevelDiff'] = topDiff;
      if (topDiff.join(',') != 'id,mediaDistribution,pack,previousPack,sourceCommit') p('顶层变了的键 $topDiff');
      final mdDiff = _diffPaths(catTop['mediaDistribution'], baseTop['mediaDistribution'], 'mediaDistribution', 1);
      result['mediaDistributionDiff'] = mdDiff;
      if (mdDiff.join(',') != 'mediaDistribution.mediaBytes,mediaDistribution.note,mediaDistribution.version') p('mediaDistribution 变了的键 $mdDiff');
      if (catTop['previousPack'] != _prev) p('previousPack ${catTop['previousPack']}');
      final semBytes = semPath != null ? await File(semPath).readAsBytes() : await store.read('packs/$pack/semantic.json');
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
        if (ai[_afId] != null) p('AI catalog 里出现了 $_afId');
      }

      var untouchedDiff = 0, newMedia = 0, newMediaOk = 0, badMedia = 0, typedMismatch = 0;
      var guides = 0, sentences = 0, missingClip = 0, textMismatch = 0;
      final changed = <String>[], outside = <String>[], noGuide = <String>[];
      final coverFrames = <String, Object?>{};
      final ids = loaded.allActions.map((a) => a.id).toList();
      final allowed = <String, List<String>>{
        for (final i in _render) i: _renderKeys,
        for (final i in _renderVideo) i: _renderKeys,
        for (final i in _cover.keys) i: _coverKeys,
        for (final i in _metadata.keys) i: _metadataKeys,
      };
      Future<void> mediaOk(String id, String kind, coach.PoseHubPackFile f, Map<Object?, Object?> raw) async {
        newMedia++;
        if (!f.path.startsWith('media/$id/$_pack/') || f.sha256 != raw['sha256'] || f.bytes != raw['bytes'] || f.path != raw['path']) {
          badMedia++;
          p('$id.$kind 路径 / 解析值不对 ${f.path}');
          return;
        }
        try {
          final b = mode == 'local' ? await File('$dir/${f.path}').readAsBytes() : await _download(raw['downloadUrl'] as String);
          if (b.length == f.bytes && sha256.convert(b).toString() == f.sha256) {
            newMediaOk++;
          } else {
            badMedia++;
            p('$id.$kind 字节 / SHA 不对');
          }
        } catch (e) {
          badMedia++;
          p('$id.$kind 读不到：$e');
        }
      }

      for (final a in loaded.allActions) {
        final old = baseRaw[a.id];
        if (old == null) {
          p('${a.id} 不在 $_prev');
          continue;
        }
        final keys = {...old.keys.cast<String>(), ...a.raw.keys};
        final diff = [for (final k in keys) if (jsonEncode(a.raw[k]) != jsonEncode(old[k])) k]..sort();
        if (diff.isNotEmpty) changed.add(a.id);
        final allow = allowed[a.id];
        if (allow == null) {
          untouchedDiff += diff.length;
          for (final k in diff) {
            p('${a.id} 未改动作字段 $k 与 $_prev 不同');
          }
        } else {
          outside.addAll(diff.where((k) => !allow.contains(k)).map((k) => '${a.id}.$k'));
          if (diff.join(',') != allow.join(',')) p('${a.id} 变了的顶层键 $diff ≠ $allow');
          final files = a.raw['files'] as Map;
          final oldFiles = old['files'] as Map;
          // SDK 解析值 = 原始 JSON（旧 SDK 兼容）
          final typed = <String, coach.PoseHubPackFile>{'video': a.video, 'cover': a.cover, 'thumbnail': a.thumbnail};
          for (final kind in typed.keys) {
            final f = typed[kind]!;
            final raw = files[kind] as Map;
            if (f.path != raw['path'] || f.sha256 != raw['sha256'] || f.bytes != raw['bytes']) {
              typedMismatch++;
              p('${a.id}.$kind SDK 解析值 ≠ 原始 JSON');
            }
            final changedFile = jsonEncode(raw) != jsonEncode(oldFiles[kind]);
            final shouldChange = _render.contains(a.id) || (_renderVideo.contains(a.id) && kind == 'video') || (_cover.containsKey(a.id) && kind != 'video');
            if (changedFile != shouldChange) p('${a.id}.$kind 变化 = $changedFile（应 $shouldChange）');
            if (shouldChange) await mediaOk(a.id, kind, f, raw);
          }
          final rh = a.raw['rhythm'] as Map, orh = old['rhythm'] as Map;
          final rd = [for (final k in {...rh.keys.cast<String>(), ...orh.keys.cast<String>()}) if (jsonEncode(rh[k]) != jsonEncode(orh[k])) k];
          final wantFrame = _cover[a.id] ?? _metadata[a.id];
          if (wantFrame != null) {
            coverFrames[a.id] = rh['coverFrame'];
            if (rd.join(',') != 'coverFrame' || rh['coverFrame'] != wantFrame) p('${a.id} rhythm 变化 $rd / coverFrame ${rh['coverFrame']} ≠ $wantFrame');
          } else if (rd.isNotEmpty) {
            p('${a.id} rhythm 变了 $rd（本批不改）');
          }
          if (a.availableForApp != (old['availableForApp'] ?? a.availableForApp) || a.availableForTraining != (old['availableForTraining'] ?? a.availableForTraining)) {
            p('${a.id} 可用状态变了');
          }
        }
        final g = a.voiceGuide;
        if (g == null) {
          noGuide.add(a.id);
          continue;
        }
        guides++;
        final vfiles = <String, String?>{};
        final voice = a.raw['voice'];
        if (voice is Map) {
          for (final f in (voice['files'] as List? ?? const [])) {
            if (f is Map) vfiles['${f['clipId']}|${f['language']}'] = f['text'] as String?;
          }
        }
        for (final c in [...g.set, ...g.reminders, ...g.steps]) {
          if (c.clipId == null) continue;
          sentences++;
          for (final lang in const ['zh', 'en']) {
            final k = '${c.clipId}|$lang';
            if (!vfiles.containsKey(k)) {
              missingClip++;
              p('${a.id} 缺语音 $k');
            } else if (vfiles[k] != c.text(lang)) {
              textMismatch++;
              p('${a.id} 文字不一致 $k');
            }
          }
        }
      }
      final complete = loaded.semanticCompleteActions.map((a) => a.id).toList();
      final pending = loaded.pendingActions.map((a) => a.id).toList();
      final afNow = loaded.tryGet(_afId)?.raw;
      final afUnchanged = afNow != null && jsonEncode(afNow) == jsonEncode(baseRaw[_afId]);
      final expectChanged = [..._render, ..._renderVideo, ..._cover.keys, ..._metadata.keys]..sort();
      final changedSorted = [...changed]..sort();
      result.addAll({
        'actions': ids.length,
        'parsedActions': loaded.allActions.length,
        'baseParsedActions': baseParsed,
        'changedCount': changed.length,
        'changedMatchesList': changedSorted.join(',') == expectChanged.join(','),
        'untouchedFieldDiff': untouchedDiff,
        'fixFieldsOutsideAllowed': outside,
        'newMediaFiles': newMedia,
        'newMediaFilesOk': newMediaOk,
        'badMediaFiles': badMedia,
        'typedMismatch': typedMismatch,
        'coverFrames': coverFrames,
        'afUnchanged': afUnchanged,
        'semanticComplete': complete.length,
        'pending': pending,
        'voiceGuideActions': guides,
        'noVoiceGuide': noGuide,
        'guideSentences': sentences,
        'baseGuideSentences': baseSentences,
        'missingClips': missingClip,
        'textMismatch': textMismatch,
      });
      if (loaded.allActions.length != _count || baseParsed != _count) p('动作数 ${loaded.allActions.length} / 基线 $baseParsed ≠ $_count');
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 $_prev 不同');
      if (changedSorted.join(',') != expectChanged.join(',')) p('变了的动作 ${changedSorted.length} 个 ≠ 名单 ${expectChanged.length} 个');
      final wantMedia = _render.length * 3 + _renderVideo.length + _cover.length * 2; // 32 × 3 + 4 + 2 × 2 = 104
      if (newMedia != wantMedia || newMediaOk != newMedia) p('新媒体 $newMediaOk/$newMedia ≠ $wantMedia');
      if (!afUnchanged) p('$_afId 与 $_prev 不同');
      if (complete.length != _count - 1) p('semanticComplete ${complete.length}');
      if (pending.join(',') != _afId) p('pendingActions = $pending（应只有 $_afId）');
      if (noGuide.join(',') != _afId) p('voiceGuide 为空的动作 $noGuide（应只有 $_afId）');
      if (sentences != baseSentences) p('讲解句 $sentences ≠ 基线 $baseSentences');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('R40_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 10)));
}
