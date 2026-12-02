import 'dart:convert';
import 'dart:io';

import 'package:ugk_coach/src/catalog/pose_hub_app_test_pack.dart';

void main(List<String> args) {
  final raw =
      jsonDecode(File(args[0]).readAsStringSync()) as Map<String, dynamic>;
  final actions = raw['actions'] as List;
  final a = actions.firstWhere(
    (x) => x['id'] == 'breaking-airflare',
  ) as Map<String, dynamic>;
  final source = a['motionTrack'] as Map<String, dynamic>;
  final before = PoseHubAppTestCatalog.fromJson(raw);
  final proposed = jsonDecode(
    File(args[1]).readAsStringSync(),
  )['catalogExample']['addition']['motionTrack']['deformation'];
  if (source.containsKey('deformation'))
    throw StateError('Expected original catalog');
  source['deformation'] = proposed;
  final after = PoseHubAppTestCatalog.fromJson(raw);
  final b = before.allActions.firstWhere((x) => x.id == 'breaking-airflare');
  final c = after.allActions.firstWhere((x) => x.id == 'breaking-airflare');
  if (before.allActions.length != after.allActions.length ||
      b.video.sha256 != c.video.sha256 ||
      b.cover.sha256 != c.cover.sha256 ||
      b.thumbnail.sha256 != c.thumbnail.sha256 ||
      b.availableForApp != c.availableForApp)
    throw StateError('Old action contract changed');
  final file = PoseHubPackFile.fromJson(proposed);
  if (file.path != proposed['path'] || file.sha256 != proposed['sha256'])
    throw StateError('Invalid descriptor');
  print(
    jsonEncode({
      'sdk': 'ugk_coach',
      'version': '1.0.3',
      'commit': 'bc1055e8ef179110f014113dacee63657f9e0bc6',
      'actionsBefore': before.allActions.length,
      'actionsAfter': after.allActions.length,
      'afMediaAndAvailabilityUnchanged': true,
      'newFileDescriptorAccepted': true,
      'typedDeformationReader': false,
    }),
  );
}
