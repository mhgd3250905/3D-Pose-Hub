// fitness-1207 voice pack r2-v46 (= r2-v45 with the 248 new actions' voice filled; nothing else changes) SDK preflight.
// Copy to ugk-3d-pose-sdk packages/ugk_trainer_runtime/test/ and run once per SDK version (only APIs SDK 0.8.0 has):
//   local     : P46_MODE=local     P46_CHANNEL=dev  P46_PACK_DIR=<r2-v46 pack> P46_BASE_DIR=<r2-v45 pack> \
//               P46_PLANS_DIR=<repo>/tools/airflare-r2-v35/publish/base-plans-r5  flutter test test/p46_preflight_test.dart
//               (pointer = <pack>/channels/<ch>.candidate.json, catalog + voice read from <pack>; no network)
//   candidate : P46_MODE=candidate P46_CHANNEL=dev|beta P46_PACK_DIR=<pack> ...  (pointer from file, catalog + voice online)
//   online    : P46_MODE=online    P46_CHANNEL=dev|beta P46_BASE_DIR=...          (everything online, after the pointer write)
//   P46_VOICE=all (default) checks every new clip (3488); sample = every 10th new action (all its clips).
//   P46_SDK_LABEL=<label> is echoed (e.g. 1776c55). When the SDK ships assets/catalog_voice_names/manifest.json
//   (offline action names, fix/voice-queue-countdown 1776c55), the test also checks that every name the SDK bundles
//   for r2-v45 still matches r2-v46 (same sha256 key, bundled file present) and counts the new names not yet bundled.
// Prints one line `P46_PREFLIGHT {json}`; the test fails when problems is not empty.
//
// tools/publish-speedup example: the r2-v46 test wired to preflight_kit.dart (copy both files into test/).
//   PREFLIGHT_TIMEOUT_MIN (default 90) replaces the hard-coded 30-minute Timeout;
//   PREFLIGHT_TIER full | sample | catalog replaces P46_VOICE (still honoured when PREFLIGHT_TIER is unset);
//   sample = 1 seeded clip per new action + 64 seeded extras (tiers.py computes the same set: sampleDigest);
//   clip downloads run PREFLIGHT_CONCURRENCY (default 8) at a time.
// Every check on the catalogue itself (parse, field diff, descriptors, guide clips, offline names) is unchanged.
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

import 'preflight_kit.dart';

const _prev = 'r2-v45';
const _pack = 'r2-v46';
const _total = 588;
const _new = 248;
const _clips = 3488;
const _public = 'https://media.uuugk.win/pack';
const _baseClips = ['name', 'primaryCue', 'phase.start', 'phase.peak', 'phase.end'];
final _sha = RegExp(r'^[0-9a-f]{64}$');

class _Http implements PoseHubCatalogHttpClient {
  _Http(this.routes, this.allowRemote);
  final Map<String, String> routes;
  final bool allowRemote;
  final unrouted = <String>[];
  @override
  Future<PoseHubCatalogHttpResponse> get(
    Uri uri, {
    Map<String, String> headers = const {},
    int maxBytes = 64 * 1024 * 1024,
  }) async {
    final path = routes[uri.toString()];
    if (path != null) {
      return PoseHubCatalogHttpResponse(200, await File(path).readAsBytes());
    }
    if (!allowRemote || uri.host != 'media.uuugk.win') {
      unrouted.add(uri.toString());
      throw SocketException('no route $uri');
    }
    final b = await _download(uri.toString());
    return PoseHubCatalogHttpResponse(200, Uint8List.fromList(b));
  }
}

Future<List<int>> _download(String url) async {
  final client = HttpClient()..connectionTimeout = const Duration(seconds: 30);
  try {
    for (final wait in const [0, 2, 4, 8, 16, 32, 60]) {
      if (wait > 0) await Future<void>.delayed(Duration(seconds: wait));
      try {
        final req = await client.getUrl(Uri.parse(url));
        req.headers.set('User-Agent', 'curl/8.5.0');
        req.headers.set('Cache-Control', 'no-cache');
        final res = await req.close().timeout(const Duration(seconds: 90));
        if (res.statusCode == 429 || res.statusCode >= 500) {
          await res.drain<void>();
          continue;
        }
        if (res.statusCode != 200) throw HttpException('HTTP ${res.statusCode} $url');
        final out = <int>[];
        await for (final c in res.timeout(const Duration(seconds: 90))) {
          out.addAll(c);
        }
        return out;
      } on SocketException {
        continue;
      } on HandshakeException {
        continue;
      } on HttpException catch (e) {
        if (e.message.startsWith('HTTP ')) rethrow;
        continue;
      } on Exception {
        continue;
      }
    }
    throw HttpException('重试后仍失败 $url');
  } finally {
    client.close(force: true);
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

Map<String, Object?> _strip(Map raw) =>
    {for (final e in raw.entries) if (e.key != 'voice' && e.key != 'voiceGuide') '${e.key}': e.value};

/// `lang/name.<sha>` → action id, for every recorded name clip of a catalogue.
Map<String, String> _nameKeys(Map top) {
  final out = <String, String>{};
  for (final a in top['actions'] as List) {
    final voice = (a as Map)['voice'];
    if (voice is! Map) continue;
    for (final f in (voice['files'] as List? ?? const [])) {
      if (f is Map && f['clipId'] == 'name') out['${f['language']}|${a['id']}'] = 'name.${f['sha256']}';
    }
  }
  return out;
}

void main() {
  final env = Platform.environment;
  final mode = env['P46_MODE'] ?? 'local';
  final baseDir = env['P46_BASE_DIR']!;
  final dir = env['P46_PACK_DIR'] ?? '';
  final kit = PreflightSettings.fromEnv(env, legacyVoiceKey: 'P46_VOICE', defaultSeed: _pack);
  final channel = PoseHubCatalogChannel.values.byName(env['P46_CHANNEL'] ?? 'dev');

  test('r2-v46 fitness-1207 voice pack preflight', () async {
    if (!['local', 'candidate', 'online'].contains(mode)) throw ArgumentError('P46_MODE: $mode');
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final baseTop = jsonDecode(utf8.decode(baseCatalog)) as Map;
    final baseRaw = {for (final a in baseTop['actions'] as List) (a as Map)['id'] as String: a};
    final pendingIds = ((baseTop['mediaDistribution'] as Map)['pendingVoiceIds'] as List).cast<String>().toSet();
    final routes = <String, String>{};
    if (mode != 'online') {
      routes['$_public/channels/${channel.name}.json'] = '$dir/channels/${channel.name}.candidate.json';
    }
    if (mode == 'local') {
      routes['$_public/$_pack/catalog.json'] = '$dir/catalog.json';
      routes['$_public/$_pack/catalog/catalog.json'] = '$dir/catalog/catalog.json';
      final pd = env['P46_PLANS_DIR'];
      if (pd != null) {
        final ptr = jsonDecode(await File('$dir/channels/${channel.name}.candidate.json').readAsString()) as Map;
        final plans = ptr['plans'];
        if (plans is Map) {
          routes[plans['url'] as String] = '$pd/flare-plans.json';
          final pj = jsonDecode(await File('$pd/flare-plans.json').readAsString()) as Map;
          routes[(pj['voice_manifest'] as Map)['url'] as String] = '$pd/flare-plan-voice-r4.manifest.json';
        }
      }
    }
    final http = _Http(routes, mode != 'local');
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
      'sdkLabel': env['P46_SDK_LABEL'],
      'localPack': poseHubPackVersionOf(local),
      'outcome': outcome.name,
      'events': events.map((e) => e.toString()).take(12).toList(),
      'unrouted': http.unrouted.take(5).toList(),
    };
    final problems = <String>[];
    void p(String s) {
      if (problems.length < 40) problems.add(s);
    }

    var bundledRegression = 0;
    if (outcome != PoseHubCatalogUpdateOutcome.updated) p('outcome ${outcome.name}');
    if (loaded == null) {
      p('读回缓存目录失败');
    } else {
      final pack = poseHubPackVersionOf(loaded);
      result['pack'] = pack;
      if (pack != _pack) p('pack $pack');
      final catBytes = (await store.read('packs/$pack/catalog.json'))!;
      result['catalogSha256'] = sha256.convert(catBytes).toString();
      result['catalogBytes'] = catBytes.length;
      final catTop = jsonDecode(utf8.decode(catBytes)) as Map;
      if (catTop['previousPack'] != _prev) p('previousPack ${catTop['previousPack']}');
      if (jsonEncode(catTop['voiceCommon']) != jsonEncode(baseTop['voiceCommon'])) p('voiceCommon 变了');
      final baseUrl = (catTop['mediaDistribution'] as Map)['baseUrl'] as String;
      final semBytes = mode == 'local'
          ? await File('$dir/catalog/catalog.json').readAsBytes()
          : await store.read('packs/$pack/semantic.json');
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        if (sha256.convert(semBytes).toString() != sha256.convert(baseSemantic).toString()) p('语义目录字节变了');
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
      }
      var untouched = 0, nonVoice = 0, voiceActions = 0, files = 0, checked = 0, ok = 0, bad = 0, pending = 0;
      var guideMissing = 0;
      final clipsByAction = <String, List<String>>{};
      final clipInfo = <String, ClipCheck>{};
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id];
        if (old == null) {
          p('${a.id} 不在 $_prev');
          continue;
        }
        if (!pendingIds.contains(a.id)) {
          if (jsonEncode(a.raw) != jsonEncode(old)) {
            untouched++;
            p('${a.id} 原有动作被改动');
          }
          continue;
        }
        voiceActions++;
        if (jsonEncode(_strip(a.raw)) != jsonEncode(_strip(old as Map))) {
          nonVoice++;
          p('${a.id} 语音以外的字段被改动');
        }
        final voice = a.raw['voice'];
        if (voice is! Map || voice['status'] != 'ready') {
          pending++;
          p('${a.id} voice 不是 ready');
          continue;
        }
        final guide = a.voiceGuide;
        if (guide == null) p('${a.id} SDK 解析不出 voiceGuide');
        final guideClips = <String>{
          if (guide != null)
            for (final c in [...guide.set, ...guide.reminders, ...guide.steps])
              if (c.clipId != null) c.clipId!,
        };
        final byLang = <String, Set<String>>{'zh': {}, 'en': {}};
        final mine = clipsByAction.putIfAbsent(a.id, () => <String>[]);
        for (final f in (voice['files'] as List)) {
          final m = f as Map;
          final lang = m['language'], clip = m['clipId'], path = m['path'] as String? ?? '';
          files++;
          if (lang is! String || !byLang.containsKey(lang) || clip is! String ||
              path != 'voice/${a.id}/$_pack/$lang/$clip.m4a' || m['bytes'] is! int || (m['bytes'] as int) <= 0 ||
              m['sha256'] is! String || !_sha.hasMatch(m['sha256'] as String) || m['contentType'] != 'audio/mp4' ||
              m['downloadUrl'] != '$baseUrl$path') {
            bad++;
            p('${a.id} 录音描述不对 $path');
            continue;
          }
          if (!byLang[lang]!.add(clip)) p('${a.id} $lang/$clip 重复');
          mine.add(path);
          clipInfo[path] = ClipCheck(a.id, path, m['bytes'] as int, m['sha256'] as String);
        }
        for (final lang in byLang.keys) {
          final want = {..._baseClips, ...guideClips};
          final missing = want.difference(byLang[lang]!);
          final extra = byLang[lang]!.difference(want);
          guideMissing += missing.length;
          if (missing.isNotEmpty || extra.isNotEmpty) p('${a.id} $lang 缺 $missing 多 $extra');
        }
      }
      // byte-check the clips this tier selects, kit.concurrency at a time
      final selected = selectForTier(kit, clipsByAction);
      final checks = [for (final path in selected.toList()..sort()) clipInfo[path]!];
      checked = checks.length;
      final results = await checkClips(checks, kit.concurrency,
          (path) async => mode == 'local' ? await File('$dir/$path').readAsBytes() : await _download('$baseUrl$path'));
      for (final r in results) {
        if (r.ok) {
          ok++;
        } else {
          bad++;
          p(r.problem!);
        }
      }
      result['sampleDigest'] = sampleDigest(selected);
      // offline action names bundled by the SDK (1776c55 and later)
      final nameManifest = File('assets/catalog_voice_names/manifest.json');
      if (nameManifest.existsSync()) {
        final clips = (jsonDecode(nameManifest.readAsStringSync()) as Map)['clips'] as Map;
        final before = _nameKeys(baseTop), after = _nameKeys(catTop);
        var hitsBefore = 0, hitsAfter = 0, newNames = 0, newHits = 0, filesMissing = 0;
        for (final e in before.entries) {
          final lang = e.key.split('|').first;
          if ((clips[lang] as Map?)?.containsKey(e.value) ?? false) {
            hitsBefore++;
            if (after[e.key] != e.value) {
              bundledRegression++;
              p('离线名字回退：${e.key} 不再匹配 SDK 内置 ${e.value}');
            }
          }
        }
        for (final e in after.entries) {
          final lang = e.key.split('|').first;
          final hit = (clips[lang] as Map?)?.containsKey(e.value) ?? false;
          if (hit) {
            hitsAfter++;
            if (!File('assets/catalog_voice_names/$lang/${e.value}.m4a').existsSync()) filesMissing++;
          }
          if (!before.containsKey(e.key)) {
            newNames++;
            if (hit) newHits++;
          }
        }
        if (filesMissing > 0) p('SDK manifest 列了但缺内置文件 $filesMissing 个');
        if (hitsAfter < hitsBefore) p('离线名字命中减少 $hitsBefore → $hitsAfter');
        result['bundledNames'] = {
          'manifestPack': (jsonDecode(nameManifest.readAsStringSync()) as Map)['pack'],
          'hitsBefore': hitsBefore,
          'hitsAfter': hitsAfter,
          'newNameClips': newNames,
          'newNamesBundled': newHits,
          'newNamesNotBundled': newNames - newHits,
        };
        if (newNames != _new * 2) p('新动作名录音 $newNames ≠ ${_new * 2}');
      }
      final ids = loaded.allActions.map((a) => a.id).toList();
      result.addAll({
        'actions': ids.length,
        'parsedActions': loaded.allActions.length,
        'baseParsedActions': local.allActions.length,
        'newVoiceActions': voiceActions,
        'untouchedFieldDiff': untouched,
        'nonVoiceFieldDiff': nonVoice,
        'newVoiceFiles': kit.tier == PreflightTier.full ? files : checked,
        'newVoiceFilesOk': ok,
        'voiceChecked': kit.tier == PreflightTier.full ? 'all' : kit.tier.name,
        'voiceCheckedCount': checked,
        'voiceCheckedOk': ok,
        ...kit.toJson(),
        'voiceDescriptors': files,
        'badVoiceFiles': bad,
        'pendingVoice': pending,
        'guideMissingClips': guideMissing,
        'guideSentences': _sentences(loaded.allActions.where((x) => !pendingIds.contains(x.id))),
        'baseGuideSentences': _sentences(local.allActions.where((x) => !pendingIds.contains(x.id))),
        'newGuideSentences': _sentences(loaded.allActions.where((x) => pendingIds.contains(x.id))),
      });
      if (ids.length != _total) p('动作数 ${ids.length}');
      if (ids.join(',') != baseRaw.keys.join(',')) p('动作顺序与 $_prev 不同');
      if (voiceActions != _new || pendingIds.length != _new) p('补语音动作 $voiceActions / pending $_prev ${pendingIds.length}');
      if (files != _clips) p('新录音描述 $files ≠ $_clips');
      if (ok != checked) p('录音核对 $ok / $checked');
      if (kit.tier == PreflightTier.full && checked != files) p('全量档只核了 $checked / $files');
      if (result['guideSentences'] != result['baseGuideSentences']) p('原有动作讲解句数变了');
      final pendingNow = ((catTop['mediaDistribution'] as Map)['pendingVoiceIds'] as List);
      if (pendingNow.isNotEmpty) p('pendingVoiceIds 不空');
    }
    result['bundledNameRegression'] = bundledRegression;
    result['problems'] = problems;
    // ignore: avoid_print
    print('P46_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: Timeout(kit.timeout));
}
