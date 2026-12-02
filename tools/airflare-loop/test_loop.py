#!/usr/bin/env python3
"""AF 循环样片轨道测试（纯 Python，渲染机直接跑：python tools/airflare-loop/test_loop.py）。"""
import hashlib, json, re, subprocess, sys, tempfile, unittest
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import make_loop as ML
from afloop_math import ROOT, JOINTS, rest_offsets, fk, qmul, qconj, qnorm, qangle, seam_stats, summarize, plant_slide

LOOP = HERE / 'breaking-airflare-r9f-loop.json'
lfb = lambda p: Path(p).read_bytes().replace(b'\r\n', b'\n')
D = json.loads(lfb(LOOP)); SRC = json.loads(lfb(ML.SRC)); OFF = rest_offsets()
S, P, H = ML.S, ML.P, ML.H
blend = lambda u: u < H or u >= P - H


class LoopTrack(unittest.TestCase):
    def test_00_source_is_r9f_untouched(self):
        self.assertEqual(hashlib.sha256(lfb(ML.SRC)).hexdigest(), ML.SRC_SHA)

    def test_01_regenerates_byte_identical(self):
        with tempfile.TemporaryDirectory() as t:
            out = Path(t) / 'loop.json'
            subprocess.run([sys.executable, str(HERE / 'make_loop.py'), '--out', str(out)], check=True, stdout=subprocess.DEVNULL)
            self.assertEqual(hashlib.sha256(out.read_bytes()).hexdigest(), hashlib.sha256(lfb(LOOP)).hexdigest())

    def test_02_schema(self):
        self.assertEqual(list(D)[:9], ['cams', 'id', 'name', 'model', 'fps', 'count', 'source', 'phases', 'loop'])
        self.assertEqual((D['id'], D['model'], D['fps'], D['count'], len(D['frames'])), (SRC['id'], SRC['model'], 120, P, P))
        self.assertEqual(D['cams'], SRC['cams'])
        self.assertEqual(P % 2, 0)   # 0.5x 每 2 帧取 1 → 整数视频帧
        for f in D['frames']:
            self.assertEqual(sorted(f), ['lock', 'p', 'q']); self.assertEqual(len(f['p']), 3); self.assertEqual(list(f['q']), JOINTS)
            self.assertTrue(all(len(q) == 4 and abs(sum(c * c for c in q) - 1) < 1e-5 for q in f['q'].values()))
            self.assertTrue(len(f['lock']) == 2 and all(isinstance(x, bool) for x in f['lock']))
        L = D['loop']
        self.assertEqual((L['srcSha256'], L['srcRange'], L['period'], L['srcCount']), (ML.SRC_SHA, [S, S + P - 1], P, 661))
        self.assertTrue(all(0 <= ph['f'] < P and S <= ph['srcF'] < S + P and (ph['srcF'] - S) % P == ph['f'] for ph in D['phases']))

    def test_03_only_root_yaw_and_seam_blend_changed(self):
        for u, f in enumerate(D['frames']):
            s = SRC['frames'][S + u]
            self.assertEqual(f['lock'], s['lock'])
            if blend(u): continue
            self.assertAlmostEqual(f['p'][1], s['p'][1], places=5)
            for j in JOINTS[1:]: self.assertLess(qangle(f['q'][j], s['q'][j]), 0.01, (u, j))
            # 骨盆 = 绕竖直轴的修正 × 原值：差旋转只有 y 分量
            d = qnorm(qmul(qnorm(f['q']['pelvis']), qconj(qnorm(s['q']['pelvis']))))
            self.assertLess(abs(d[0]) + abs(d[2]), 2e-5, u)

    def test_04_correction_frozen_while_any_hand_planted(self):
        yaw = lambda u: qnorm(qmul(qnorm(D['frames'][u]['q']['pelvis']), qconj(qnorm(SRC['frames'][S + u]['q']['pelvis']))))
        for u in range(H, P - H - 1):
            if any(D['frames'][u]['lock']) and any(D['frames'][u + 1]['lock']):
                self.assertLess(qangle(yaw(u), yaw(u + 1)), 0.01, u)

    def test_05_planted_hands_do_not_slide(self):
        src = {(x['hand'], x['from']): x['maxDrift'] for x in plant_slide(SRC['frames'][S:S + P], OFF)}
        for x in plant_slide(D['frames'], OFF):
            self.assertLessEqual(x['maxDrift'], max(0.002, src[(x['hand'], x['from'])] + 0.0002), x)
        for u, f in enumerate(D['frames']):
            w, ws = fk(f, OFF), fk(SRC['frames'][S + u], OFF)
            for side, hand in ((0, 'leftHand'), (1, 'rightHand')):
                if f['lock'][side]: self.assertAlmostEqual(w[hand][1], ws[hand][1], delta=0.0005)

    def test_06_seam_continuity_thresholds(self):
        q = summarize(seam_stats(D['frames'], OFF), P - 1, (P - 1, 0))
        self.assertEqual(q, D['loop']['seamQuality']['loop'])
        self.assertLessEqual(q['seamRotMaxDeg'], q['typRotP95Deg'] * 1.1)          # 接缝那一步的关节转角 ≤ 普通帧 95 分位
        self.assertLessEqual(q['seamRotMeanDeg'], q['typRotMeanDeg'] * 1.25)
        self.assertLessEqual(q['seamAccMaxDeg'], q['typAccP95Deg'])                 # 角速度跳变 ≤ 普通帧 95 分位
        self.assertLessEqual(q['seamRootStepM'], q['typRootStepMaxM'])              # 根位移 ≤ 普通帧最大
        self.assertLessEqual(q['seamRootAccM'], q['typRootAccMaxM'] * 1.1)          # 根速度跳变 ≤ 普通帧最大
        self.assertLessEqual(q['seamJointPosStepMaxM'], q['typJointPosStepMaxM'])
        self.assertLess(q['typAccMaxDeg'], 9.0); self.assertLess(q['typRootAccMaxM'], 0.003)   # 修正 / 融合没在别处造出新的顿挫（r9f 同段 8.76° / 2.72 mm）

    def test_07_seam_is_airborne(self):
        for u in list(range(P - H, P)) + list(range(H)): self.assertEqual(D['frames'][u]['lock'], [False, False], u)

    def test_08_render_pins(self):
        js = (HERE / 'render-airflare-loop.mjs').read_text('utf8')
        self.assertEqual(re.search(r"ANIM_SHA='([0-9a-f]{64})'", js).group(1), hashlib.sha256(lfb(LOOP)).hexdigest())
        self.assertEqual(re.search(r"ANIM_COUNT=(\d+)", js).group(1), str(P))
        self.assertIn(f"SRC_SHA='{ML.SRC_SHA}'", js)
        base = re.search(r"BASE_JS_SHA='([0-9a-f]{64})'", js).group(1)
        self.assertEqual(hashlib.sha256(lfb(ROOT / 'tools/airflare-r2-v34/page/move-airflare.js')).hexdigest(), base)
        r = subprocess.run([sys.executable, str(HERE / 'page/make_page.py'), '--check'], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


if __name__ == '__main__':
    unittest.main(verbosity=2)
