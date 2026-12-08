// dart pub get && dart test   (in tools/publish-speedup/)
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:test/test.dart';

import '../preflight_kit.dart';

void main() {
  final vectors = (jsonDecode(File('test/vectors.json').readAsStringSync()) as Map)['cases'] as List;

  test('sample selection matches tiers.py byte for byte (test/vectors.json)', () {
    for (final c in vectors.cast<Map>()) {
      final clips = {
        for (final e in (c['clipsByAction'] as Map).entries) e.key as String: (e.value as List).cast<String>()
      };
      final got = samplePaths(clips, c['seed'] as String, perAction: c['perAction'] as int, extra: c['extra'] as int);
      expect(got, (c['selected'] as List).cast<String>(), reason: 'seed ${c['seed']}');
      expect(sampleDigest(got), c['digest']);
      for (final e in (c['scores'] as Map).entries) {
        expect(clipScore(c['seed'] as String, e.key as String), e.value);
      }
    }
  });

  test('settings from env: defaults, legacy switch, explicit tier, bad values', () {
    var s = PreflightSettings.fromEnv({}, legacyVoiceKey: 'P46_VOICE', defaultSeed: 'r2-v46');
    expect(s.tier, PreflightTier.full);
    expect(s.timeout, const Duration(minutes: 90));
    expect(s.concurrency, 8);
    expect(s.seed, 'r2-v46');
    s = PreflightSettings.fromEnv({'P46_VOICE': 'sample'}, legacyVoiceKey: 'P46_VOICE');
    expect(s.tier, PreflightTier.sample);
    s = PreflightSettings.fromEnv({'P46_VOICE': 'sample', 'PREFLIGHT_TIER': 'catalog', 'PREFLIGHT_TIMEOUT_MIN': '120',
      'PREFLIGHT_CONCURRENCY': '16', 'PREFLIGHT_SEED': 'r2-v46:dev'}, legacyVoiceKey: 'P46_VOICE');
    expect(s.tier, PreflightTier.catalog);
    expect(s.timeout.inMinutes, 120);
    expect(s.concurrency, 16);
    expect(s.toJson()['voiceTier'], 'catalog');
    expect(() => PreflightSettings.fromEnv({'PREFLIGHT_TIER': 'most'}), throwsArgumentError);
    expect(() => PreflightSettings.fromEnv({'PREFLIGHT_TIMEOUT_MIN': '0'}), throwsArgumentError);
    expect(() => PreflightSettings.fromEnv({'PREFLIGHT_CONCURRENCY': 'x'}), throwsArgumentError);
  });

  test('selectForTier: full = all, sample = per action + extra, catalog = none', () {
    final clips = {for (var i = 0; i < 30; i++) 'a$i': [for (var k = 0; k < 9; k++) 'voice/a$i/r2-v46/zh/c$k.m4a']};
    PreflightSettings st(String t) => PreflightSettings.fromEnv({'PREFLIGHT_TIER': t, 'PREFLIGHT_SEED': 's'});
    expect(selectForTier(st('full'), clips).length, 270);
    final sample = selectForTier(st('sample'), clips);
    expect(sample.length, 30 + 64);
    expect({for (final p in sample) p.split('/')[1]}.length, 30);
    expect(selectForTier(st('catalog'), clips), isEmpty);
  });

  test('pooled keeps order and never exceeds the limit', () async {
    var now = 0, peak = 0;
    final items = List.generate(100, (i) => i);
    final out = await pooled(items, 7, (int i) async {
      now++;
      if (now > peak) peak = now;
      await Future<void>.delayed(Duration(milliseconds: (i * 37) % 11));
      now--;
      return i * 2;
    });
    expect(out, [for (final i in items) i * 2]);
    expect(peak, 7);
    expect(await pooled(<int>[], 4, (int i) async => i), isEmpty);
    var one = 0, onePeak = 0;
    await pooled(items, 1, (int i) async {
      one++;
      if (one > onePeak) onePeak = one;
      await Future<void>.delayed(Duration.zero);
      one--;
      return i;
    });
    expect(onePeak, 1);
  });

  test('checkClips: ok, wrong bytes, read error', () async {
    List<int> b(String s) => utf8.encode(s);
    final checks = [
      ClipCheck('a', 'p/ok', 2, sha256.convert(b('ok')).toString()),
      ClipCheck('a', 'p/bad', 2, sha256.convert(b('ok')).toString()),
      ClipCheck('b', 'p/err', 2, sha256.convert(b('ok')).toString()),
    ];
    final res = await checkClips(checks, 3, (path) async {
      if (path == 'p/err') throw const SocketException('down');
      return b(path == 'p/ok' ? 'ok' : 'no');
    });
    expect(res.map((r) => r.ok), [true, false, false]);
    expect(res[1].problem, contains('字节 / SHA 不对'));
    expect(res[2].problem, contains('读不到'));
  });
}
