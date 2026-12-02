// Sandbox-only: SDK bc1055e8 (= AirFlare-App pin) plan-pack / channel-pointer parser on af-plans-r1 + the r2-v35 AF pointer preview (plans kept af-plans-r1).
// args: <af-plans.json> <flare-plan-voice-r4 manifest> <pointer-preview-af.json> <pointer-preview.json>
import 'dart:convert';
import 'dart:io';
import 'package:crypto/crypto.dart';
import 'package:w31pc/v/pose_hub_plan_pack.dart';
import 'package:w31pc/v/pose_hub_catalog_channel.dart';

bool isAfDescriptor(Object? v) { // = AirFlare-App _AfChannelHttp._isAfDescriptor (qua/af-content-r2 @42bc4596)
  if (v is! Map) return false;
  final version = v['version'], url = v['url'];
  return version is String && (version == 'af-plans' || version.startsWith('af-plans-')) && url is String &&
      Uri.tryParse(url)?.pathSegments.last == 'af-plans.json';
}

void main(List<String> a) {
  final plan = File(a[0]).readAsBytesSync(), voice = File(a[1]).readAsBytesSync();
  final afPtrBytes = File(a[2]).readAsBytesSync(), shPtrBytes = File(a[3]).readAsBytesSync();
  final out = <String, Object?>{};
  final afPtr = PoseHubCatalogPointer.fromBytes(afPtrBytes), shPtr = PoseHubCatalogPointer.fromBytes(shPtrBytes);
  final d = afPtr.plans!;
  out['afPointer'] = {'pack': afPtr.pack, 'catalogSame': afPtr.catalogSha256 == shPtr.catalogSha256, 'plans': d.version, 'minSdk': d.minSdk,
    'bytesOk': d.bytes == plan.length, 'shaOk': d.sha256 == sha256.convert(plan).toString(), 'isAfDescriptor': isAfDescriptor(jsonDecode(utf8.decode(afPtrBytes))['plans']),
    'sharedIsAfDescriptor': isAfDescriptor(jsonDecode(utf8.decode(shPtrBytes))['plans']), 'sharedPlans': shPtr.plans?.version};
  final pk = PoseHubPlanPack.fromBytes(plan);
  final s = PoseHubPlanSnapshot.fromBytes(plan, voice, minSdk: d.minSdk);
  out['snapshot'] = {'app': s.app, 'version': s.version, 'minCatalogPack': s.minCatalogPack, 'plans': pk.plans.length, 'versionMatchesDescriptor': pk.version == d.version,
    'byteLength': pk.byteLength == d.bytes, 'voiceFiles': s.voiceManifest.files.length, 'pendingWarmupTiers': pk.raw.containsKey('pendingWarmupTiers'),
    'warmupTiers': [for (final p in pk.plans) if ((p as Map)['kind'] == 'warmup') '${p['id']}:${p['tier']}']};
  out['compat'] = {
    for (final c in ['r2-v33', 'r2-v34', 'r2-v35', 'r2-v36'])
      for (final v in ['1.0.1', '1.0.2', '1.0.3']) '$c@$v': s.isCompatible(catalogPack: c, sdkVersion: v)
  };
  print('AF35PLANS_SDK_CHECK ${jsonEncode(out)}');
}
