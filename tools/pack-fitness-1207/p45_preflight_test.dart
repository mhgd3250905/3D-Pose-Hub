// fitness-1207 pack r2-v45 (= r2-v44 340 actions unchanged + 248 new actions with V5 media, voice pending) SDK preflight.
// Copy to ugk-3d-pose-sdk packages/ugk_trainer_runtime/test/ and run once per SDK version (only APIs that SDK 0.8.0 has):
//   local     : P45_MODE=local     P45_CHANNEL=dev  P45_PACK_DIR=<pack> P45_BASE_DIR=<repo>/release/app-pack-r2-v44 \
//               P45_PLANS_DIR=<repo>/tools/airflare-r2-v35/publish/base-plans-r5   flutter test test/p45_preflight_test.dart
//               (pointer = <pack>/channels/<ch>.candidate.json, catalog + media read from <pack>; no network)
//   candidate : P45_MODE=candidate P45_CHANNEL=dev|beta P45_PACK_DIR=<pack> ...  (pointer from file, catalog + media online)
//   online    : P45_MODE=online    P45_CHANNEL=dev|beta P45_BASE_DIR=...          (everything online, after the pointer write)
//   P45_MEDIA=all (default) checks every new media object; sample = every 10th new action (3 objects each).
// Prints one line `P45_PREFLIGHT {json}`; the test fails when problems is not empty.
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ugk_coach/ugk_coach.dart' as coach;
import 'package:ugk_trainer_runtime/ugk_trainer_runtime.dart';

const _prev = 'r2-v44';
const _pack = 'r2-v45';
const _base = 340;
const _new = 248;
const _afId = 'breaking-airflare';
const _public = 'https://media.uuugk.win/pack';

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
        continue; // timeout / connection closed while receiving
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

void main() {
  final env = Platform.environment;
  final mode = env['P45_MODE'] ?? 'local';
  final baseDir = env['P45_BASE_DIR']!;
  final dir = env['P45_PACK_DIR'] ?? '';
  final mediaAll = (env['P45_MEDIA'] ?? 'all') == 'all';
  final channel = PoseHubCatalogChannel.values.byName(env['P45_CHANNEL'] ?? 'dev');

  test('r2-v45 fitness-1207 pack preflight', () async {
    if (!['local', 'candidate', 'online'].contains(mode)) throw ArgumentError('P45_MODE: $mode');
    final baseCatalog = await File('$baseDir/catalog.json').readAsBytes();
    final baseSemantic = await File('$baseDir/catalog/catalog.json').readAsBytes();
    final local = coach.PoseHubAppTestCatalog.fromBytes(baseCatalog, semanticCatalogBytes: baseSemantic);
    final baseTop = jsonDecode(utf8.decode(baseCatalog)) as Map;
    final baseRaw = {for (final a in baseTop['actions'] as List) (a as Map)['id'] as String: a};
    final baseSentences = _sentences(local.allActions);
    final routes = <String, String>{};
    if (mode != 'online') {
      routes['$_public/channels/${channel.name}.json'] = '$dir/channels/${channel.name}.candidate.json';
    }
    if (mode == 'local') {
      routes['$_public/$_pack/catalog.json'] = '$dir/catalog.json';
      routes['$_public/$_pack/catalog/catalog.json'] = '$dir/catalog/catalog.json';
      final pd = env['P45_PLANS_DIR'];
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
      'localPack': poseHubPackVersionOf(local),
      'outcome': outcome.name,
      'events': events.map((e) => e.toString()).take(12).toList(),
      'unrouted': http.unrouted.take(5).toList(),
    };
    final problems = <String>[];
    void p(String s) {
      if (problems.length < 40) problems.add(s);
    }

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
      final semBytes = mode == 'local'
          ? await File('$dir/catalog/catalog.json').readAsBytes()
          : await store.read('packs/$pack/semantic.json');
      if (semBytes == null) {
        p('读不到 semantic catalog');
      } else {
        result['semanticSha256'] = sha256.convert(semBytes).toString();
        final strict = coach.PoseHubAppTestCatalog.fromBytes(catBytes, semanticCatalogBytes: semBytes);
        final ai = strict.toAiCatalog();
        result['aiCatalogProblems'] = ai.problems.length;
        result['aiActions'] = ai.length;
        if (ai.problems.isNotEmpty) p('AI catalog problems ${ai.problems.take(5).toList()}');
      }
      var untouched = 0, newMedia = 0, newMediaOk = 0, badMedia = 0, typedMismatch = 0, pendingVoice = 0, sampled = 0;
      final newIds = <String>[];
      final ids = loaded.allActions.map((a) => a.id).toList();
      var index = 0;
      for (final a in loaded.allActions) {
        final old = baseRaw[a.id];
        if (old != null) {
          if (jsonEncode(a.raw) != jsonEncode(old)) {
            untouched++;
            p('${a.id} 原有动作被改动');
          }
          continue;
        }
        newIds.add(a.id);
        final check = mediaAll || index % 10 == 0;
        index++;
        final files = a.raw['files'] as Map;
        final typed = <String, coach.PoseHubPackFile>{'video': a.video, 'cover': a.cover, 'thumbnail': a.thumbnail};
        for (final kind in typed.keys) {
          final f = typed[kind]!;
          final raw = files[kind] as Map;
          if (f.path != raw['path'] || f.sha256 != raw['sha256'] || f.bytes != raw['bytes']) {
            typedMismatch++;
            p('${a.id}.$kind SDK 解析值 ≠ 原始 JSON');
          }
          if (!f.path.startsWith('media/${a.id}/$_pack/')) {
            badMedia++;
            p('${a.id}.$kind 路径 ${f.path}');
            continue;
          }
          newMedia++;
          if (!check) continue;
          sampled++;
          try {
            final b = mode == 'local'
                ? await File('$dir/${f.path}').readAsBytes()
                : await _download(raw['downloadUrl'] as String);
            if (b.length == f.bytes && sha256.convert(b).toString() == f.sha256) {
              newMediaOk++;
            } else {
              badMedia++;
              p('${a.id}.$kind 字节 / SHA 不对');
            }
          } catch (e) {
            badMedia++;
            p('${a.id}.$kind 读不到：$e');
          }
        }
        final voice = a.raw['voice'];
        if (voice is Map && voice['status'] == 'pending-voice') pendingVoice++;
        if (!a.availableForApp || !a.availableForTraining) p('${a.id} 不可用');
      }
      final complete = loaded.semanticCompleteActions.map((x) => x.id).toList();
      final pending = loaded.pendingActions.map((x) => x.id).toList();
      final oldOrder = ids.take(_base).join(',') == baseRaw.keys.join(',');
      final sortedNew = [...newIds]..sort();
      result.addAll({
        'actions': ids.length,
        'parsedActions': loaded.allActions.length,
        'baseParsedActions': local.allActions.length,
        'newActions': newIds.length,
        'untouchedFieldDiff': untouched,
        'newMediaFiles': mediaAll ? newMedia : sampled,
        'newMediaFilesOk': newMediaOk,
        'mediaChecked': mediaAll ? 'all' : 'sample',
        'badMediaFiles': badMedia,
        'typedMismatch': typedMismatch,
        'pendingVoice': pendingVoice,
        'semanticComplete': complete.length,
        'pending': pending,
        'guideSentences': _sentences(loaded.allActions.where((x) => baseRaw.containsKey(x.id))),
        'baseGuideSentences': baseSentences,
      });
      if (ids.length != _base + _new) p('动作数 ${ids.length}');
      if (local.allActions.length != _base) p('基线动作数 ${local.allActions.length}');
      if (newIds.length != _new) p('新动作 ${newIds.length}');
      if (!oldOrder) p('前 $_base 个动作顺序与 $_prev 不同');
      if (newIds.join(',') != sortedNew.join(',')) p('新动作不是按 ID 排序追加');
      if (newMedia != _new * 3) p('新媒体对象 $newMedia ≠ ${_new * 3}');
      if (newMediaOk != (mediaAll ? newMedia : sampled)) p('新媒体核对 $newMediaOk');
      if (pendingVoice != _new) p('pending-voice $pendingVoice ≠ $_new');
      if (pending.join(',') != _afId) p('pendingActions = $pending（应只有 $_afId）');
      if (complete.length != _base + _new - 1) p('semanticComplete ${complete.length}');
      if (result['guideSentences'] != baseSentences) p('原有动作讲解句数变了');
    }
    result['problems'] = problems;
    // ignore: avoid_print
    print('P45_PREFLIGHT ${jsonEncode(result)}');
    expect(problems, isEmpty);
  }, timeout: const Timeout(Duration(minutes: 30)));
}
