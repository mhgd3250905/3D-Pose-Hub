// Pose-Hub publish speed-up kit for SDK preflight tests (tools/publish-speedup/preflight_kit.dart).
//
// Copy next to the release's p<nn>_preflight_test.dart (packages/ugk_trainer_runtime/test/) and
// `import 'preflight_kit.dart';`. Pure Dart + package:crypto (already used by every preflight test since SDK 0.8.0).
//
// Environment (set by tools/publish-speedup/run_preflight.py, or by hand):
//   PREFLIGHT_TIMEOUT_MIN   test timeout in minutes (default 90). No more hand-editing `Timeout(...)` in the test.
//   PREFLIGHT_TIER          full | sample | catalog. Unset: falls back to the legacy <PREFIX>_VOICE (all -> full,
//                           sample -> sample) so an old card's commands keep working.
//   PREFLIGHT_SEED          sample seed (run_preflight.py: "<pack>:<step or channel>")
//   PREFLIGHT_PER_ACTION    clips per new action in `sample` (default 1)
//   PREFLIGHT_SAMPLE_EXTRA  extra seeded clips in `sample` (default 64)
//   PREFLIGHT_CONCURRENCY   parallel clip downloads (default 8; 1 = one at a time as before)
//
// The sample is the same as tools/publish-speedup/tiers.py: score = sha256("<seed>\n<path>") hex; per action the
// lowest-scoring PER_ACTION clips, then the SAMPLE_EXTRA lowest of the remaining clips. sampleDigest = sha256 of the
// selected paths sorted and joined by "\n".
import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:crypto/crypto.dart';

enum PreflightTier { full, sample, catalog }

class PreflightSettings {
  PreflightSettings({
    required this.tier,
    required this.timeout,
    required this.seed,
    required this.perAction,
    required this.extra,
    required this.concurrency,
  });

  final PreflightTier tier;
  final Duration timeout;
  final String seed;
  final int perAction;
  final int extra;
  final int concurrency;

  /// [legacyVoiceKey] is the old per-release switch (e.g. 'P46_VOICE': all | sample).
  factory PreflightSettings.fromEnv(Map<String, String> env, {String? legacyVoiceKey, String defaultSeed = ''}) {
    int intOf(String key, int def, int min, int max) {
      final raw = env[key];
      if (raw == null || raw.trim().isEmpty) return def;
      final v = int.tryParse(raw.trim());
      if (v == null || v < min || v > max) throw ArgumentError('$key=$raw（应为 $min–$max 的整数）');
      return v;
    }

    PreflightTier tier;
    final raw = env['PREFLIGHT_TIER'];
    if (raw != null && raw.trim().isNotEmpty) {
      tier = PreflightTier.values.firstWhere((t) => t.name == raw.trim(),
          orElse: () => throw ArgumentError('PREFLIGHT_TIER=$raw（只能 full / sample / catalog）'));
    } else {
      final legacy = legacyVoiceKey == null ? null : env[legacyVoiceKey];
      tier = (legacy ?? 'all') == 'all' ? PreflightTier.full : PreflightTier.sample;
    }
    return PreflightSettings(
      tier: tier,
      timeout: Duration(minutes: intOf('PREFLIGHT_TIMEOUT_MIN', 90, 1, 24 * 60)),
      seed: env['PREFLIGHT_SEED'] ?? defaultSeed,
      perAction: intOf('PREFLIGHT_PER_ACTION', 1, 0, 1000),
      extra: intOf('PREFLIGHT_SAMPLE_EXTRA', 64, 0, 1000000),
      concurrency: intOf('PREFLIGHT_CONCURRENCY', 8, 1, 64),
    );
  }

  Map<String, Object?> toJson() => {
        'voiceTier': tier.name,
        'timeoutMin': timeout.inMinutes,
        'seed': seed,
        'perAction': perAction,
        'extra': extra,
        'concurrency': concurrency,
      };
}

String clipScore(String seed, String path) => sha256.convert(utf8.encode('$seed\n$path')).toString();

int _byScore(String seed, String a, String b) {
  final c = clipScore(seed, a).compareTo(clipScore(seed, b));
  return c != 0 ? c : a.compareTo(b);
}

/// [clipsByAction]: action id -> clip paths (insertion order = catalogue order). Returns the selected paths, sorted.
List<String> samplePaths(Map<String, List<String>> clipsByAction, String seed, {int perAction = 1, int extra = 64}) {
  final chosen = <String>{};
  final rest = <String>[];
  for (final paths in clipsByAction.values) {
    final ranked = [...paths]..sort((a, b) => _byScore(seed, a, b));
    chosen.addAll(ranked.take(perAction));
    rest.addAll(ranked.skip(perAction));
  }
  rest.sort((a, b) => _byScore(seed, a, b));
  chosen.addAll(rest.take(math.max(0, extra)));
  return chosen.toList()..sort();
}

String sampleDigest(Iterable<String> paths) {
  final sorted = paths.toList()..sort();
  return sha256.convert(utf8.encode(sorted.join('\n'))).toString();
}

/// Which clip paths this tier byte-checks.
Set<String> selectForTier(PreflightSettings s, Map<String, List<String>> clipsByAction) {
  switch (s.tier) {
    case PreflightTier.full:
      return {for (final ps in clipsByAction.values) ...ps};
    case PreflightTier.sample:
      return samplePaths(clipsByAction, s.seed, perAction: s.perAction, extra: s.extra).toSet();
    case PreflightTier.catalog:
      return <String>{};
  }
}

/// Runs [task] over [items] with at most [concurrency] in flight; results come back in item order.
Future<List<R>> pooled<T, R>(List<T> items, int concurrency, Future<R> Function(T item) task) async {
  final results = List<R?>.filled(items.length, null);
  var next = 0;
  Future<void> worker() async {
    while (true) {
      final i = next++;
      if (i >= items.length) return;
      results[i] = await task(items[i]);
    }
  }

  await Future.wait([for (var k = 0; k < math.min(math.max(1, concurrency), items.length); k++) worker()]);
  return results.cast<R>();
}

/// One clip to byte-check.
class ClipCheck {
  ClipCheck(this.actionId, this.path, this.bytes, this.sha256Hex);
  final String actionId;
  final String path;
  final int bytes;
  final String sha256Hex;
}

class ClipResult {
  ClipResult(this.check, this.ok, this.problem);
  final ClipCheck check;
  final bool ok;
  final String? problem;
}

/// Byte-checks [checks] with [read] (a local file read or the test's retrying `_download`), [concurrency] at a time.
Future<List<ClipResult>> checkClips(
    List<ClipCheck> checks, int concurrency, Future<List<int>> Function(String path) read) {
  return pooled(checks, concurrency, (ClipCheck c) async {
    try {
      final b = await read(c.path);
      if (b.length == c.bytes && sha256.convert(b).toString() == c.sha256Hex) return ClipResult(c, true, null);
      return ClipResult(c, false, '${c.actionId} ${c.path} 字节 / SHA 不对');
    } catch (e) {
      return ClipResult(c, false, '${c.actionId} ${c.path} 读不到：$e');
    }
  });
}
