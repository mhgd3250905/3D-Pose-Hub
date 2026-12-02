// Sandbox-only (copied from tools/flare-warmup-r2-v32/publish/sandbox/plans32_sdk_check.dart, pack r2-v33): SDK 1.0.2..1.0.4 plan-pack parser (pose_hub_plan_pack.dart / plan_voice / catalog_channel of bc1055e8; plan_pack, plan_voice,
// updater byte-identical across e23f3ba0 / 5570c93b / e43d3832 / bc1055e8 — only poseHubCatalogSdkVersion differs) on flare-plans-r5 (kept for r2-v32 and r2-v33).
// args: <flare-plans-r5> <flare-plan-voice-r4 manifest> <r2-v33 pointer-preview.json>
import 'dart:convert';
import 'dart:io';
import 'package:crypto/crypto.dart';
import 'package:w31pc/v/pose_hub_plan_pack.dart';
import 'package:w31pc/v/pose_hub_catalog_channel.dart';

void main(List<String> a) {
  final plan = File(a[0]).readAsBytesSync(), voice = File(a[1]).readAsBytesSync();
  final ptr = jsonDecode(File(a[2]).readAsStringSync()) as Map;
  final out = <String, Object?>{};
  final d = PoseHubChannelPlans.fromJson(ptr['plans']);
  out['pointerPack'] = ptr['pack'];
  out['descriptor'] = {'version': d.version, 'bytes': d.bytes, 'shaOk': d.sha256 == sha256.convert(plan).toString(), 'minSdk': d.minSdk};
  final s = PoseHubPlanSnapshot.fromBytes(plan, voice, minSdk: d.minSdk);
  out['version'] = s.version; out['minCatalogPack'] = s.minCatalogPack;
  out['compare_r2v33_vs_min'] = comparePoseHubPacks('r2-v33', s.minCatalogPack);
  out['compat'] = {
    for (final c in ['r2-v30', 'r2-v31', 'r2-v32', 'r2-v33'])
      for (final v in ['1.0.1', '1.0.2', '1.0.3']) '$c@$v': s.isCompatible(catalogPack: c, sdkVersion: v)
  };
  out['voiceFiles'] = s.voiceManifest.files.length;
  print('PLANS33_SDK_CHECK ${jsonEncode(out)}');
}
