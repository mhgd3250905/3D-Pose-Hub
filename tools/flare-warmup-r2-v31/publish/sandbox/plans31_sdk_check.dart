// Sandbox-only: SDK 1.0.2..1.0.4 plan-pack parser (pose_hub_plan_pack.dart / plan_voice / channel files of bc1055e8, byte-identical
// to e23f3ba0 for plan_pack & plan_voice) run on flare-plans-r5 + flare-plan-voice-r3 manifest + pointer-preview plans.
import 'dart:convert';
import 'dart:io';
import 'package:crypto/crypto.dart';
import 'package:w31pc/v/pose_hub_plan_pack.dart';
import 'package:w31pc/v/pose_hub_plan_voice.dart';
import 'package:w31pc/v/pose_hub_catalog_channel.dart';

void main(List<String> a) {
  final plan = File(a[0]).readAsBytesSync(), voice = File(a[1]).readAsBytesSync();
  final ptr = jsonDecode(File(a[2]).readAsStringSync()) as Map;
  final r4 = File(a[3]).readAsBytesSync();
  final out = <String, Object?>{};
  final d = PoseHubChannelPlans.fromJson(ptr['plans']);
  out['descriptor'] = {'version': d.version, 'bytes': d.bytes, 'shaOk': d.sha256 == sha256.convert(plan).toString(), 'minSdk': d.minSdk};
  final s = PoseHubPlanSnapshot.fromBytes(plan, voice, minSdk: d.minSdk);
  out['id'] = s.id; out['version'] = s.version; out['app'] = s.app; out['minCatalogPack'] = s.minCatalogPack;
  out['compat'] = {
    for (final c in ['r2-v29', 'r2-v30', 'r2-v31', 'r2-v32'])
      for (final v in ['1.0.1', '1.0.2', '1.0.3']) '$c@$v': s.isCompatible(catalogPack: c, sdkVersion: v)
  };
  final s4 = PoseHubPlanSnapshot.fromBytes(r4, voice, minSdk: '1.0.2');
  out['r4compat_r2v31'] = s4.isCompatible(catalogPack: 'r2-v31', sdkVersion: '1.0.3');
  final w = (s.plans.first as Map)['items'] as List;
  out['warmupItems'] = w.length;
  out['sectionKept'] = w.every((i) => (i as Map).containsKey('section'));
  out['voiceFiles'] = s.voiceManifest.files.length;
  out['voiceGroups'] = s.voiceManifest.plans.length;
  final keys = s.voiceManifest.files.keys.map((p) => p.split('/').last.replaceFirst(RegExp(r'\.m4a$'), '')).toSet();
  out['newVoiceKeyHits'] = [for (final i in w.skip(21)) if (keys.contains((i as Map)['voiceKey'])) i['voiceKey']];
  print('PLANS31_CHECK ${jsonEncode(out)}');
}
