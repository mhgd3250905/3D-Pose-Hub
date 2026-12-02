"""Validate the local Flare plan pack without production network requests."""
import copy
import hashlib
import json
import unittest
from unittest.mock import patch

import flare_plans_pack as pack


class FlarePlansPackTests(unittest.TestCase):
    def setUp(self):
        self.item = {
            'drill': 'test-action',
            'sets': 1,
            'restSeconds': 0,
            'seconds': 10,
            'voiceCue': 'Cue',
        }
        self.plan = {
            'id': 'general-warmup',
            'kind': 'warmup',
            'estimatedMinutes': 1,
            'items': [self.item],
        }
        self.source = {'plans': [self.plan]}
        self.catalog = {'pack': 'r2-v22', 'actions': [{'id': 'test-action'}]}
        self.objects = {}
        self.manifest = {
            'format': 'pose-hub-plan-voice@1',
            'version': 'flare-plan-voice-r1',
            'app': 'flare',
            'objectPrefix': pack.VOICE_PREFIX,
            'count': 0,
            'lines': [],
        }
        self.guide_url = self.add_voice('supplemental.general-warmup.1')

    def add_voice(self, key):
        file = f'zh/{key}.m4a'
        object_key = pack.VOICE_PREFIX + file
        body = f'Test audio bytes for {key}'.encode()
        url = pack.BASE_URL + object_key
        self.objects[url] = body
        self.manifest['lines'].append({
            'file': file,
            'objectKey': object_key,
            'bytes': len(body),
            'sha256': hashlib.sha256(body).hexdigest(),
        })
        self.manifest['count'] = len(self.manifest['lines'])
        return url

    def manifest_bytes(self):
        return json.dumps(self.manifest).encode()

    def build(self):
        raw = self.manifest_bytes()
        expected_hash = hashlib.sha256(raw).hexdigest()
        with patch.object(pack, 'VOICE_SHA256', expected_hash):
            return pack.build_pack(self.source, self.catalog, raw, self.objects.__getitem__)

    def test_builds_exact_envelope_and_preserves_sdk_alias(self):
        # A runtime training identity is independent of the catalog's playback ID.
        self.item['trainingDrill'] = 'test-sdk-alias'
        raw, _report = self.build()
        voice_bytes = self.manifest_bytes()
        self.assertEqual(json.loads(raw), {
            'schema': 1,
            'app': 'flare',
            'version': 'flare-plans-r1',
            'min_catalog_pack': 'r2-v22',
            'voice_manifest': {
                'url': pack.VOICE_URL,
                'bytes': len(voice_bytes),
                'sha256': hashlib.sha256(voice_bytes).hexdigest(),
            },
            'plans': self.source['plans'],
        })

    def test_derives_strengthening_guide_before_stretch(self):
        self.plan.update({
            'id': 'general-cooldown',
            'kind': 'cooldown',
            'tier': 1,
            'strengtheningRounds': 2,
            'strengtheningRestSeconds': 0,
            'strengtheningRoundRestSeconds': 0,
            'strengtheningItems': [self.item],
            'items': [{**self.item, 'voiceKey': 'supplemental.cooldown.stretch.1'}],
        })
        self.add_voice('supplemental.general-cooldown.1')
        self.add_voice('supplemental.cooldown.stretch.1')
        output, _report = self.build()
        self.assertEqual(json.loads(output)['plans'], self.source['plans'])

    def test_rejects_missing_media_ids_including_substitutes(self):
        plan_item = copy.deepcopy(self.item)
        for field in ('drill', 'bodyweight', 'home', 'secondaryStretchDrill'):
            with self.subTest(field=field):
                self.plan['items'] = [{**plan_item, field: 'missing-action'}]
                with self.assertRaises(ValueError) as caught:
                    self.build()
                self.assertIn('missing-action', str(caught.exception))

    def test_rejects_missing_explicit_guide(self):
        self.item['voiceKey'] = 'supplemental.missing'
        with self.assertRaises(ValueError) as caught:
            self.build()
        self.assertIn('supplemental.missing', str(caught.exception))

    def test_rejects_missing_derived_guide(self):
        self.plan['id'] = 'another-warmup'
        with self.assertRaises(ValueError) as caught:
            self.build()
        self.assertIn('supplemental.another-warmup.1', str(caught.exception))

    def test_rejects_wrong_manifest_digest_before_fetch(self):
        def no_network(_url):
            self.fail('Unexpected voice fetch after a manifest digest mismatch')

        with (
            patch.object(pack, 'VOICE_SHA256', '0' * 64),
            self.assertRaises(ValueError),
        ):
            pack.build_pack(self.source, self.catalog, self.manifest_bytes(), no_network)

    def test_rejects_corrupt_voice_with_same_size(self):
        raw = self.objects[self.guide_url]
        self.objects[self.guide_url] = b'?' + raw[1:]
        with self.assertRaises(ValueError):
            self.build()

    def test_checks_unreferenced_voice_object_sizes(self):
        # Announcement and other non-guide keys still belong to the verified pack.
        unreferenced_url = self.add_voice('supplemental.extra.intro')
        self.objects[unreferenced_url] = self.objects[unreferenced_url][:-1]
        with self.assertRaises(ValueError):
            self.build()

    def test_rejects_duplicate_plan_id(self):
        self.source['plans'].append(copy.deepcopy(self.plan))
        with self.assertRaises(ValueError):
            self.build()

    def test_rejects_duplicate_voice_key(self):
        self.add_voice('supplemental.general-warmup.1')
        with self.assertRaises(ValueError):
            self.build()

    def test_rejects_invalid_doses(self):
        base_item = self.item.copy()
        for fields in (
            {'sets': 0},
            {'sets': True},
            {'restSeconds': -1},
            {'seconds': None},
            {'reps': 1},
        ):
            with self.subTest(fields=fields):
                self.plan['items'] = [{**base_item, **fields}]
                with self.assertRaises(ValueError):
                    self.build()


if __name__ == '__main__':
    unittest.main()
