#!/usr/bin/env python3
"""Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4): copy of tools/fingers-out-r1/precision.py with plan/standards under tools/flare-warmup-r4/ plus the metrics marked "warmup r4".
fingers-out r1 (2026-11-26, branch codex/fingers-out-r1): copy of tools/flare-warmup-r2/precision.py with plan/standards under tools/fingers-out-r1/; nothing else differs.
Flare 练前热身第二版 r2 (2026-11-26, branch codex/flare-warmup-r2): copy of tools/flare-warmup-r1/precision.py with warm-up r2 paths (plan tools/flare-warmup-r2/actions.json, recipes catalog/production/flare-warmup-r2/recipes/) plus the metrics marked "warmup r2".
r1: Flare 练前热身（开哥实战版）r1 (2026-11-25): copy of tools/flare2-moves-r3/precision.py (plan/standards under tools/flare-warmup-r2/) plus the metrics marked "warmup r1".
r3: Flare 2.0 moves r3 batch 2a (2026-11-21): copy of tools/flare2-moves-r2/precision.py (r3 paths) plus the metrics marked "flare2 r3". r1 (2026-11-20): copy of tools/thomas-sup/precision.py (plan/standards under tools/flare2-moves/) plus the
support / inverted metrics marked "flare2" below. Original: Thomas supplement r2 precision check (2026-11-19): measure an action against its movement standard.
   python3 tools/thomas-sup/precision.py <check-output.json> [--std tools/flare2-moves/standards/<id>.json] [--out <json>] [--table]
Input = the JSON written by `node tools/thomas-sup/check.mjs --out ...` (V5 body joints J + world quaternions Q, hub joints H, per sample).
All metrics are measured on the V5 body that the render machine draws (J/Q), hub joints (H) only for the palm/toe/heel points the
V5 rig has no bone for. Rig rest frame (all bones): +Y = up (cranial), +Z = front (anterior), +X = body left.
Phases: the standard names phases (start/top/bottom/hold ...); tools/flare2-moves/actions.json "phases" maps each name to time
windows (s) of this spec's timeline. Exit 1 when any check fails."""
import json, math, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
args = sys.argv[1:]
opt = lambda k, d=None: args[args.index(k) + 1] if k in args else d
src = json.load(open(args[0]))
aid = src['id']
std = json.load(open(opt('--std', os.path.join(ROOT, 'tools/flare-warmup-r4/standards', aid + '.json'))))
plan = next(a for a in json.load(open(os.path.join(ROOT, 'tools/flare-warmup-r4/actions.json')))['actions'] if a['id'] == aid)
phases = plan.get('phases', {})

sub = lambda a, b: [a[i] - b[i] for i in range(3)]
add = lambda a, b: [a[i] + b[i] for i in range(3)]
mul = lambda a, k: [x * k for x in a]
dot = lambda a, b: sum(a[i] * b[i] for i in range(3))
norm = lambda a: math.sqrt(dot(a, a))
unit = lambda a: mul(a, 1 / (norm(a) or 1e-12))
mid = lambda a, b: mul(add(a, b), 0.5)
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
deg = lambda r: r * 180 / math.pi
def ang(a, b, c):
    u, v = unit(sub(a, b)), unit(sub(c, b)); return deg(math.acos(max(-1, min(1, dot(u, v)))))
def qrot(q, v):   # three.js quaternion [x,y,z,w]
    x, y, z, w = q; ix = w * v[0] + y * v[2] - z * v[1]; iy = w * v[1] + z * v[0] - x * v[2]; iz = w * v[2] + x * v[1] - y * v[0]; iw = -x * v[0] - y * v[1] - z * v[2]
    return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]
def qinv(q): return [-q[0], -q[1], -q[2], q[3]]
def seg_closest(p, a, b):
    ab = sub(b, a); t = max(0, min(1, dot(sub(p, a), ab) / (dot(ab, ab) or 1e-12))); return t, add(a, mul(ab, t))

_bars = (plan.get('fixedBarGrip') or {}).get('bars') or {}
BARZ = (sum(b['bar'][2] for b in _bars.values()) / len(_bars)) if _bars and all(abs(b['axis'][0]) > 0.99 for b in _bars.values()) else None
KNEE_R, ARM_R = 0.050, 0.042   # knee (distal thigh) and upper-arm half thickness on the V5 body, m (qa.py upperArm radius 42 mm)

S = src['samples']

def metrics(s):
    J, Q, H, Y = s['J'], s['Q'], s['H'], s['minY']
    m = {}
    if 'grip' in s:   # v5.grip (dumbbell in the hand): handle vs hand (hand frame, rigid), dumbbell vs the rest of the body (per frame)
        m['gripPenMm'] = s['grip']['handlePenMm']; m['gripClearMm'] = s['grip']['clearMm']; m['gripContactMin'] = min(s['grip']['contact'][:4])
    if 'hubGrasp' in s:   # v5.hubGraspHands (r3): hub fixed fist vs bar / its fixed dumbbell handle, dumbbell vs body, wrist seam (check.mjs)
        hg = s['hubGrasp']; sd = [k for k in ('left', 'right') if k in hg]
        m['seamStepMinMm'] = min(hg['seam'][k]['min'] for k in sd); m['seamStepMaxMm'] = max(hg['seam'][k]['max'] for k in sd)
        bars = [hg[k]['bar'] for k in sd if 'bar' in hg[k]]
        if bars: m['barMinMm'] = min(b['minMm'] for b in bars); m['barWrapDeg'] = min(b['wrapDeg'] for b in bars); m['barContact'] = min(b['contact2mm'] for b in bars)
        dbs = [hg[k]['dumbbell'] for k in sd if hg[k].get('dumbbell')]
        if dbs:
            m['dbHandleMinMm'] = min(d['handle']['minMm'] for d in dbs); m['dbWrapDeg'] = min(d['handle']['wrapDeg'] for d in dbs)
            m['dbContact'] = min(d['handle']['contact2mm'] for d in dbs); m['dbClearMm'] = min(d['bodyClearMm'] for d in dbs)
    m['elbowL'], m['elbowR'] = s['ang']['leftElbow'], s['ang']['rightElbow']
    m['elbowMin'] = min(m['elbowL'], m['elbowR'])
    m['kneeMin'] = min(s['ang']['leftKnee'], s['ang']['rightKnee'])
    sh, wr = mid(J['leftUpperArm'], J['rightUpperArm']), mid(J['leftHand'], J['rightHand'])
    hip, ank = mid(J['leftThigh'], J['rightThigh']), mid(J['leftFoot'], J['rightFoot'])
    toe = mid(H['leftToe'], H['rightToe'])
    # forward = horizontal direction from the feet to the hands (= where the head points in a plank)
    f = unit([wr[0] - ank[0], 0, wr[2] - ank[2]]); lat = unit(cross([0, 1, 0], f))
    m['shoulderLeadCm'] = round(dot([sh[0] - wr[0], 0, sh[2] - wr[2]], f) * 100, 2)   # + = shoulders in front of the wrists
    m['armFromVerticalDeg'] = round(deg(math.atan2(dot(sub(sh, wr), f), sh[1] - wr[1])), 1)
    # body line thorax-hip-ankle: signed hip offset from the shoulder->ankle line in the sagittal plane (+ = hips above = pike)
    # upper point = the thorax at shoulder level (torso pivot), not the shoulder joints, which ride on the shoulder blades
    th = J['torso']; ax = unit(sub(ank, th)); hp = sub(hip, th); perp = sub(hp, mul(ax, dot(hp, ax)))
    up_s = unit(sub([0, 1, 0], mul(ax, dot([0, 1, 0], ax))))
    m['hipOffsetMm'] = round(dot(perp, up_s) * 1000, 1)
    m['bodyLineDeg'] = round(ang(th, hip, ank), 1)
    # kneeling variants (r3, 2026-11-19): the same signed hip offset, but from the thorax -> knee line (knee = V5 shin pivots)
    kn = mid(J['leftShin'], J['rightShin']); axk = unit(sub(kn, th)); pk = sub(hip, th); perpk = sub(pk, mul(axk, dot(pk, axk)))
    up_k = unit(sub([0, 1, 0], mul(axk, dot([0, 1, 0], axk))))
    m['hipOffsetKneeMm'] = round(dot(perpk, up_k) * 1000, 1)
    # trunk: flexion of the thorax (torso bone) relative to the pelvis, about the body's left axis (+ = rounded/flexed, - = arched)
    tu = qrot(qinv(Q['pelvis']), qrot(Q['torso'], [0, 1, 0]))
    m['trunkFlexDeg'] = round(deg(math.atan2(tu[2], tu[1])), 2)
    su = qrot(qinv(Q['spineUpper']), qrot(Q['torso'], [0, 1, 0]))
    m['upperBackFlexDeg'] = round(deg(math.atan2(su[2], su[1])), 2)
    # scapula: shoulder joint (upper-arm pivot) in the thorax frame; z = anterior (protraction), |x| = away from the spine
    for side, k in (('left', 'L'), ('right', 'R')):
        loc = qrot(qinv(Q['torso']), sub(J[side + 'UpperArm'], J['torso']))
        m['scapFwd' + k] = round(loc[2] * 1000, 1); m['scapLat' + k] = round(abs(loc[0]) * 1000, 1); m['scapUp' + k] = round(loc[1] * 1000, 1)
    m['scapFwd'] = round((m['scapFwdL'] + m['scapFwdR']) / 2, 1); m['scapLat'] = round((m['scapLatL'] + m['scapLatR']) / 2, 1)
    m['scapUp'] = round((m['scapUpL'] + m['scapUpR']) / 2, 1)
    m['chestHeightMm'] = round(J['torso'][1] * 1000, 1)
    # shoulder flexion/extension (r3, 2026-11-19): upper arm (shoulder -> elbow) in the thorax frame, sagittal angle from the thorax
    # down axis; + = arm behind the trunk (extension), - = in front (flexion). Per side and the smaller of the two.
    for side, k in (('left', 'L'), ('right', 'R')):
        ua = qrot(qinv(Q['torso']), sub(J[side + 'Forearm'], J[side + 'UpperArm']))
        m['shoulderExt' + k] = round(deg(math.atan2(-ua[2], -ua[1])), 1)
    m['shoulderExtMin'] = min(m['shoulderExtL'], m['shoulderExtR']); m['shoulderExtMax'] = max(m['shoulderExtL'], m['shoulderExtR'])
    # whole-body tilt / swing (r3): thorax -> mid-ankle line angle from straight down, sagittal plane of the rig (+ = feet in front, +Z)
    m['bodySwingDeg'] = round(deg(math.atan2(ank[2] - J['torso'][2], J['torso'][1] - ank[1])), 1)
    m['legSwingDeg'] = round(deg(math.atan2(ank[2] - hip[2], hip[1] - ank[1])), 1)
    m['shoulderToEarMm'] = None
    # head: angle between the face direction and the thorax front (neutral neck ~ 0-20), and gaze below horizontal
    face, tf = qrot(Q['head'], [0, 0, 1]), qrot(Q['torso'], [0, 0, 1])
    m['headVsTrunkDeg'] = round(ang(face, [0, 0, 0], tf), 1)
    m['gazeBelowHorizDeg'] = round(deg(math.asin(max(-1, min(1, -face[1])))), 1)
    m['neckFlexDeg'] = round(deg(math.atan2(qrot(qinv(Q['torso']), qrot(Q['head'], [0, 1, 0]))[2], qrot(qinv(Q['torso']), qrot(Q['head'], [0, 1, 0]))[1])), 1)
    # wrist extension = 180 - angle(elbow, wrist, finger line) (palm flat + vertical forearm = 90)
    for side, k in (('left', 'L'), ('right', 'R')):   # palm flat on the floor: finger line = horizontal wrist -> palm direction
        w = J[side + 'Hand']; fd = sub(H[side + 'Palm'], H[side + 'Wrist']); fd = unit([fd[0], 0, fd[2]])
        m['wristExt' + k] = round(180 - ang(J[side + 'Forearm'], w, add(w, fd)), 1)
    m['wristExtMax'] = max(m['wristExtL'], m['wristExtR'])
    # finger direction vs forward (0 = fingers forward, 90 = turned out)
    for side, k in (('left', 'L'), ('right', 'R')):
        fd = sub(H[side + 'Palm'], H[side + 'Wrist']); fd = unit([fd[0], 0, fd[2]]); m['fingerTurnOut' + k] = round(deg(math.acos(max(-1, min(1, dot(fd, f))))), 1)
    # feet / toes
    m['footClearMm'] = min(Y.get('footL', 1e9), Y.get('footR', 1e9))
    m['shinClearMm'] = min(Y.get('shinL', 1e9), Y.get('shinR', 1e9))
    m['kneeFloorMm'] = min(Y.get('shinL', 1e9), Y.get('thighL', 1e9), Y.get('shinR', 1e9), Y.get('thighR', 1e9))
    m['toeY'] = round(min(H['leftToe'][1], H['rightToe'][1]) * 1000, 1)
    m['handFloorMm'] = min(Y.get('handL', 1e9), Y.get('handR', 1e9))
    m['seatContactMm'] = min(Y.get('torso', 1e9), Y.get('thighL', 1e9), Y.get('thighR', 1e9))   # r3: seated contact (buttocks / backs of thighs)
    m['seatFloorMm'] = Y.get('torso', 1e9)   # r3: lowest pelvis/torso skin vertex vs the floor (seated: the buttocks on the mat)
    # knee on the upper arm (frog stand): knee pivot (V5 shin bone) vs the upper-arm segment of the same side
    for side, k in (('left', 'L'), ('right', 'R')):
        kn = J[side + 'Shin']; t, c = seg_closest(kn, J[side + 'UpperArm'], J[side + 'Forearm'])
        m['kneeArmGapMm' + k] = round((norm(sub(kn, c)) - KNEE_R - ARM_R) * 1000, 1)
        m['kneeArmT' + k] = round(t, 3)                        # 0 = shoulder ... 1 = elbow
        m['kneeOutsideArmMm' + k] = round(abs(dot(sub(kn, mid(J['leftThigh'], J['rightThigh'])), lat)) * 1000 - abs(dot(sub(c, mid(J['leftThigh'], J['rightThigh'])), lat)) * 1000, 1)
    m['kneeArmGapMax'] = max(m['kneeArmGapMmL'], m['kneeArmGapMmR']); m['kneeArmGapMin'] = min(m['kneeArmGapMmL'], m['kneeArmGapMmR'])
    m['kneeArmTmin'] = min(m['kneeArmTL'], m['kneeArmTR']); m['kneeArmTmax'] = max(m['kneeArmTL'], m['kneeArmTR'])
    m['kneeOutsideMin'] = min(m['kneeOutsideArmMmL'], m['kneeOutsideArmMmR'])
    # forearm vs thigh (frog stand: the elbow must not dig into the distal thigh): capsule gap on the V5 joints with the
    # check.mjs / drill-anim qa.py radii (forearm 34 mm, thigh 68 mm), mm, < 0 = capsules overlap (r2 fix 2026-11-19)
    def seg_gap(a, b, c, d, n=40):
        return min(norm(sub(add(a, mul(sub(b, a), i / n)), seg_closest(add(a, mul(sub(b, a), i / n)), c, d)[1])) for i in range(n + 1))
    m['forearmThighGapMm'] = round(min(seg_gap(J[sd + 'Forearm'], J[sd + 'Hand'], J[sd + 'Thigh'], J[sd + 'Shin']) for sd in ('left', 'right')) * 1000 - 102, 1)
    for side, k in (('left', 'L'), ('right', 'R')):   # hand bone rotation vs the first sample (palm rocking on the floor)
        q, q0 = Q[side + 'Hand'], S[0]['Q'][side + 'Hand']; m['handRot' + k] = round(2 * deg(math.acos(min(1, abs(sum(x * y for x, y in zip(q, q0)))))), 2)
    m['handRotMax'] = max(m['handRotL'], m['handRotR'])
    m['hipAboveShoulderMm'] = round((hip[1] - sh[1]) * 1000, 1)
    # whole-body centre of mass (segment masses and CoM fractions: de Leva 1996, male), horizontal offset from the wrists along forward
    seg = [(0.4346, J['pelvis'], J['neck'], 0.5), (0.0694, J['neck'], J['head'], 0.5)]
    for sd in ('left', 'right'):
        seg += [(0.0271, J[sd + 'UpperArm'], J[sd + 'Forearm'], 0.577), (0.0162, J[sd + 'Forearm'], J[sd + 'Hand'], 0.457), (0.0061, J[sd + 'Hand'], H[sd + 'Palm'], 0.79),
                (0.1416, J[sd + 'Thigh'], J[sd + 'Shin'], 0.41), (0.0433, J[sd + 'Shin'], J[sd + 'Foot'], 0.44), (0.0137, J[sd + 'Foot'], H[sd + 'Toe'], 0.44)]
    tm = sum(w for w, *_ in seg); com = [sum(w * (a[i] + (b[i] - a[i]) * fr) for w, a, b, fr in seg) / tm for i in range(3)]
    m['comLeadCm'] = round(dot([com[0] - wr[0], 0, com[2] - wr[2]], f) * 100, 2)   # + = in front of the wrists (over the palms)
    m['comLeadAirborneCm'] = m['comLeadCm'] if m['footClearMm'] > 5 else None   # only while both feet are off the mat
    # hanging / support actions (r3, 2026-11-19), rig facing +Z: world-sagittal measures
    # r3 (hubGraspHands): a bar the fixed fist really holds (actions.json fixedBarGrip.bars along X) is the support point, so the bar line
    # replaces the wrist bones as the reference (the wrist hangs ~5 cm behind the bar axis in the fist)
    m['comFwdCm'] = round((com[2] - (BARZ if BARZ is not None else wr[2])) * 100, 2)   # + = centre of mass in front of the hands (bar) along +Z
    m['comFwdShCm'] = round((com[2] - sh[2]) * 100, 2)
    for side, k in (('left', 'L'), ('right', 'R')):   # leg elevation: hip -> ankle angle from straight down (90 = level)
        lv = unit(sub(J[side + 'Foot'], J[side + 'Thigh'])); m['legElev' + k] = round(deg(math.acos(max(-1, min(1, -lv[1])))), 1)
    m['legElevMin'] = min(m['legElevL'], m['legElevR'])
    tu_w = qrot(Q['torso'], [0, 1, 0]); m['thoraxPitchDeg'] = round(deg(math.atan2(tu_w[2], tu_w[1])), 1)   # + = thorax top tipped forward (+Z)
    pu_w = qrot(Q['pelvis'], [0, 1, 0]); m['pelvisPitchDeg'] = round(deg(math.atan2(pu_w[2], pu_w[1])), 1)
    m['anklesApartCm'] = round(norm(sub(J['leftFoot'], J['rightFoot'])) * 100, 1)
    m['shoulderBarZcm'] = round((sh[2] - wr[2]) * 100, 2)
    # planche (r3): body tilt = thorax -> mid-ankle line vs horizontal (+ = feet higher than the chest); straddle = angle between the legs
    hz = math.hypot(ank[0] - J['torso'][0], ank[2] - J['torso'][2]); m['bodyTiltDeg'] = round(deg(math.atan2(ank[1] - J['torso'][1], hz)), 1)
    m['straddleDeg'] = round(deg(math.acos(max(-1, min(1, dot(unit(sub(J['leftFoot'], J['leftThigh'])), unit(sub(J['rightFoot'], J['rightThigh']))))))), 1)
    m['toeTopMm'] = round(max(H['leftToe'][1], H['rightToe'][1]) * 1000, 1)   # r3: highest toe point (support swing: never above the bars)
    m['propClearMm'] = min(s['prop'].values()) if s.get('prop') else None   # r3: closest body skin (hands excluded) to the props' QA capsules
    m['hipAboveWristMm'] = round((hip[1] - wr[1]) * 1000, 1); m['shoulderAboveWristMm'] = round((sh[1] - wr[1]) * 1000, 1)
    # wrist / forearm drills (r4, 2026-11-19), right hand. Hand frame = the hub's rest palm frame (engine.js palmFrame: right finger
    # axis [-0.9825, 0.0548, 0.1778], palm normal [-0.0607, -0.9978, -0.0276], out of the palm) carried by the V5 hand bone's world
    # rotation (V5 copies the hub's). F = forearm axis (V5 forearm pivot -> hand pivot); n0 = palm normal made perpendicular to F.
    F = unit(sub(J['rightHand'], J['rightForearm'])); fg = qrot(Q['rightHand'], [-0.98253144, 0.05483374, 0.17783482])
    pn = qrot(Q['rightHand'], [-0.06068526, -0.99777448, -0.02762938]); n0 = unit(sub(pn, mul(F, dot(pn, F)))); sd = cross(F, n0)
    m['wristFlexR'] = round(deg(math.atan2(dot(fg, n0), dot(fg, F))), 1)        # + = flexion (fingers toward the palm side), - = extension
    m['wristDevR'] = round(deg(math.asin(max(-1, min(1, dot(fg, sd))))), 1)      # side bend (radial/ulnar deviation), sign = F x n0
    upP = unit(sub([0, 1, 0], mul(F, F[1]))); med = cross(upP, F)               # med: horizontal, toward the body midline for the right arm
    m['supR'] = round(deg(math.atan2(dot(n0, upP), dot(n0, med))), 1)           # forearm rotation: 0 = thumb up, +90 = palm up, -90 = palm down
    m['thighLowMm'] = min(Y.get('thighL', 1e9), Y.get('thighR', 1e9))           # seated on a bench: backs of the thighs vs the floor (mm)
    m['forearmPitchDeg'] = round(deg(math.asin(max(-1, min(1, F[1])))), 1)       # forearm axis vs horizontal (+ = hand end up)
    # straddle leg lift (r4, 2026-11-19): lifted heel = the higher of the two feet's lowest skin points; knee cap / toes direction =
    # shin and foot bone front (+Z at rest) made perpendicular to the shin axis, angle to world up made perpendicular too (0 = up)
    m['legLiftMm'] = max(Y.get('footL', -1e9), Y.get('footR', -1e9)); m['footDownMm'] = min(Y.get('footL', 1e9), Y.get('footR', 1e9))
    for side, k in (('left', 'L'), ('right', 'R')):
        if side + 'Shin' not in Q: continue
        ax = unit(sub(J[side + 'Foot'], J[side + 'Shin'])); upP = sub([0, 1, 0], mul(ax, ax[1]))
        if norm(upP) < 1e-6: continue
        upP = unit(upP)
        # signed (+ = turned toward the body midline = inward rotation); thigh and shin rolls set where the V5 knee cap (patella =
        # thigh/shin slerp) faces; the foot only follows the ankle. Toes are also checked on the hub toe point (ankle -> toe).
        med = cross(upP, ax) if side == 'right' else cross(ax, upP)
        segs = (('thighUp', 'Thigh', 'Shin'), ('kneeUp', 'Shin', 'Foot'), ('toeUp', 'Foot', 'Foot'))
        for nm, bone, _ in segs:
            if bone == 'Thigh' and side + 'Thigh' not in Q: continue
            v = qrot(Q[side + bone], [0, 0, 1]); v = unit(sub(v, mul(ax, dot(v, ax))))
            m[nm + 'Deg' + k] = round(deg(math.acos(max(-1, min(1, dot(v, upP))))), 1); m[nm + 'Signed' + k] = round(deg(math.atan2(dot(v, med), dot(v, upP))), 1)
        tv = sub(H[side + 'Toe'], H[side + 'Ankle']); tv = unit(sub(tv, mul(ax, dot(tv, ax)))); m['toePtUpDeg' + k] = round(deg(math.acos(max(-1, min(1, dot(tv, upP))))), 1)
    if 'kneeUpDegL' in m:
        m['kneeUpDegMax'] = max(m['kneeUpDegL'], m['kneeUpDegR'], m.get('thighUpDegL', 0), m.get('thighUpDegR', 0))
        m['toeUpDegMax'] = max(m['toeUpDegL'], m['toeUpDegR'], m['toePtUpDegL'], m['toePtUpDegR'])
    for side, k, n0 in (('left', 'L', [0.06068526, -0.99777448, -0.02762938]), ('right', 'R', [-0.06068526, -0.99777448, -0.02762938])):
        pv = qrot(Q[side + 'Hand'], n0); m['palmDownDeg' + k] = round(deg(math.acos(max(-1, min(1, -pv[1])))), 1)   # 0 = palm flat facing the floor
    m['palmDownDegMax'] = max(m['palmDownDegL'], m['palmDownDegR'])
    # arm twist (r4, 2026-11-19, t-seated-forearm-rotation 肘部「拧着」), right arm, check.mjs 'arm' (V5 bones + skinned mesh):
    # the elbow is a hinge: no roll of the forearm bone against the upper arm (elbowTwistR), the forearm folds toward the elbow pit
    # (elbowPitR), pronation/supination = hand vs forearm twist spread along the forearm by the V5 twist helpers (handTwistR); the
    # whole forearm rotation vs the upper arm = forearmTwistR. upperArmRotR = upper-arm roll about its own axis in the thorax frame vs
    # the first sample (inward/outward rotation drifting over the cycle). Mesh: mean azimuth of the elbow-band skin ([-0.08, 0.04] of
    # the forearm length about the elbow) vs a pure hinge, proximal forearm band [0.04, 0.15], and the elbow-band radius vs the upper-arm
    # band [-0.4, -0.2] (pinch; 1 = as thick as the upper arm band ratio at rest).
    # r5 (2026-11-19): the same metrics per side, suffix R (right arm, r4 names unchanged) and L (left arm, the resting arm of
    # t-seated-forearm-rotation and the pressing hand of the self-resisted wrist drills).
    for side, k in (('right', 'R'), ('left', 'L')):
        if not ('arm' in s and s['arm'] and side in s['arm']): continue
        a = s['arm'][side]; m['elbowTwist' + k] = a['elbowTwistDeg']; m['elbowTwistAbs' + k] = abs(a['elbowTwistDeg'])
        m['elbowPit' + k] = a['elbowPitDeg']; m['elbowPitAbs' + k] = None if a['elbowPitDeg'] is None else abs(a['elbowPitDeg'])
        m['handTwist' + k] = a['handTwistDeg']; m['forearmTwist' + k] = round(a['elbowTwistDeg'] + a['handTwistDeg'], 2)
        a0 = S[0]['arm'][side]; q = a['uaT']; q0 = a0['uaT']; ax = a['aU']
        x0, y0, z0, w0 = qinv(q0); x1, y1, z1, w1 = q   # rel = q0^-1 * q (three.js [x,y,z,w])
        rel = [w0 * x1 + x0 * w1 + y0 * z1 - z0 * y1, w0 * y1 - x0 * z1 + y0 * w1 + z0 * x1, w0 * z1 + x0 * y1 - y0 * x1 + z0 * w1, w0 * w1 - x0 * x1 - y0 * y1 - z0 * z1]
        pp, ww = dot(rel[:3], ax), rel[3]
        if ww < 0: pp, ww = -pp, -ww
        m['upperArmRot' + k] = round(deg(2 * math.atan2(pp, ww)), 2)
        ms = {tuple(b['at']): b for b in a['mesh']}
        eb, pf, ub = ms[(-0.08, 0.04)], ms[(0.04, 0.15)], ms[(-0.4, -0.2)]
        m['elbowSkinTwistAbs' + k] = abs(eb['azDeg']); m['proxForearmSkinTwistAbs' + k] = abs(pf['azDeg'])
        m['elbowPinch' + k] = round(eb['radius'] / ub['radius'], 3)
    # ---- flare2 (2026-11-20): support / inverted metrics
    tup = qrot(Q['torso'], [0, 1, 0]); tfr = qrot(Q['torso'], [0, 0, 1])
    for side, k in (('left', 'L'), ('right', 'R')):   # upper arm vs the thorax long axis: 0 = arm straight overhead (handstand / pike line)
        ua = unit(sub(J[side + 'Forearm'], J[side + 'UpperArm'])); m['armOverheadDeg' + k] = round(ang(add(ua, [0, 0, 0]), [0, 0, 0], tup), 1)
    m['armOverheadMax'] = max(m['armOverheadDegL'], m['armOverheadDegR'])
    # head vs the arms: head pivot along the thorax front from the plane of the two upper arms (shoulder/elbow midpoints); ~0 = ears between the arms
    am = mid(mid(J['leftUpperArm'], J['rightUpperArm']), mid(J['leftForearm'], J['rightForearm']))
    m['headFwdOfArmsMm'] = round(dot(sub(J['head'], am), tfr) * 1000, 1)
    kn2 = mid(J['leftShin'], J['rightShin'])
    m['hipFlexDeg'] = round(ang(J['torso'], hip, kn2), 1)        # thorax-hip-knee (180 = hips straight; tuck ~ 40-70)
    ax2 = sub(hip, sh); L2 = dot(ax2, ax2) or 1e-12
    m['handAlongBodyFrac'] = round(dot(sub(wr, sh), ax2) / L2, 3)   # wrists projected on shoulder->hip line: 0 = at the shoulders, 1 = at the hips
    others = [J['head'][1], sh[1], ank[1], kn2[1], J['torso'][1]]
    m['hipAboveOthersMm'] = round((hip[1] - max(others)) * 1000, 1)  # + = hips are the highest point (pike)
    m['bodyVertDeg'] = round(deg(math.acos(max(-1, min(1, unit(sub(ank, wr))[1])))), 1)   # wrists -> ankles vs world up (handstand 0)
    m['thoraxInvDeg'] = round(deg(math.acos(max(-1, min(1, -tup[1])))), 1)               # thorax long axis vs straight down (handstand 0)
    # lateral position over the hands, horizontal only (a lifted hand must not tilt the axis): palm centres (hub palm points)
    pL, pR = H['leftPalm'], H['rightPalm']; lat2 = [pL[0] - pR[0], 0, pL[2] - pR[2]]; LL = dot(lat2, lat2) or 1e-12
    m['comLatFrac'] = round(dot([com[0] - pR[0], 0, com[2] - pR[2]], lat2) / LL, 3)   # 0 = over the right palm, 1 = over the left palm, 0.5 = centred
    m['shLatFrac'] = round(dot([sh[0] - pR[0], 0, sh[2] - pR[2]], lat2) / LL, 3)
    for side, k, sg in (('left', 'L', 1), ('right', 'R', -1)):   # elbow flare: upper arm away from the thorax mid-sagittal plane (thorax frame), deg (+ = out)
        ua = unit(qrot(qinv(Q['torso']), sub(J[side + 'Forearm'], J[side + 'UpperArm']))); m['elbowFlare' + k] = round(deg(math.asin(max(-1, min(1, sg * ua[0])))), 1)
    m['elbowFlareMax'] = max(m['elbowFlareL'], m['elbowFlareR'])
    m['wristYL'] = round(H['leftWrist'][1] * 1000, 1); m['wristYR'] = round(H['rightWrist'][1] * 1000, 1)   # hub wrist height (heel of a lightened hand lifts)
    # elbow crease direction (straight-arm support): rest anterior (+Z) of the upper arm carried by its world rotation (thorax Q x
    # check.mjs arm.uaT), made perpendicular to the upper-arm axis, vs the head direction (thorax +Y) made perpendicular too; 0 = crease
    # faces the head (fingers-back support with the elbow pits forward), 90 = crease faces sideways (inward/outward)
    def qmul(a, b):
        x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
        return [w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2]
    if s.get('arm'):
        for side, k in (('left', 'L'), ('right', 'R')):
            a = s['arm'].get(side)
            if not a: continue
            qw = qmul(Q['torso'], a['uaT']); ax = unit(sub(J[side + 'Forearm'], J[side + 'UpperArm']))
            cr = qrot(qw, [0, 0, 1]); cr = unit(sub(cr, mul(ax, dot(cr, ax)))); hd = qrot(Q['torso'], [0, 1, 0]); hd = unit(sub(hd, mul(ax, dot(hd, ax))))
            m['creaseFwdDeg' + k] = round(deg(math.acos(max(-1, min(1, dot(cr, hd))))), 1)
    # hand orientation (flare2 r1 fix 2026-11-20, 开哥「手的朝向不对」), V5 skinned hand landmarks from check.mjs 'hands':
    # W = wrist (V5 hand bone), K = middle-finger root, T = thumb tip. Finger direction = W -> K made horizontal; reference = actions.json
    # "fingerRef" [x, z] (world, the direction the fingers should point before turn-out). Per side:
    #   fingerDevDeg = unsigned horizontal angle between the finger direction and fingerRef;
    #   fingerOutDeg = signed angle from fingerRef toward that hand's lateral side (+ = turned out / external, - = turned in);
    #   thumbMedMm   = thumb tip vs wrist toward the other hand (horizontal, mm; + = thumb on the inner side, as in any palm-down
    #                  fingers-forward support; - = hand turned round so the thumb sits outside);
    #   palmDownDegV5 = palm normal ((K-W) x (T-W), left; reversed for the right hand) vs straight down (0 = palm flat on the support).
    hs = s.get('hands'); FR = plan.get('fingerRef')
    if hs and 'left' in hs and 'right' in hs:
        for side, k, o, sg in (('left', 'L', 'right', 1), ('right', 'R', 'left', -1)):
            h = hs[side]; W, K, T = h['W'], h['K'], h['T']; fd = sub(K, W); fh = unit([fd[0], 0, fd[2]])
            md = unit([hs[o]['W'][0] - W[0], 0, hs[o]['W'][2] - W[2]])
            m['thumbMedMm' + k] = round(dot(sub(T, W), md) * 1000, 1)
            nrm = unit(mul(cross(fd, sub(T, W)), sg)); m['palmDownDegV5' + k] = round(deg(math.acos(max(-1, min(1, -nrm[1])))), 1)
            m['fingerDirX' + k], m['fingerDirZ' + k] = round(fh[0], 3), round(fh[2], 3)
            if FR:
                r = unit([FR[0], 0, FR[1]]); lt = mul(md, -1); lt = unit(sub(lt, mul(r, dot(lt, r))))
                m['fingerDevDeg' + k] = round(deg(math.acos(max(-1, min(1, dot(fh, r))))), 1)
                m['fingerOutDeg' + k] = round(deg(math.atan2(dot(fh, lt), dot(fh, r))), 1)
        if FR:
            m['fingerDevMax'] = max(m['fingerDevDegL'], m['fingerDevDegR'])
            m['fingerOutMin'] = min(m['fingerOutDegL'], m['fingerOutDegR']); m['fingerOutMax'] = max(m['fingerOutDegL'], m['fingerOutDegR'])
            m['fingerOutAsym'] = round(abs(m['fingerOutDegL'] - m['fingerOutDegR']), 1)
        m['thumbMedMin'] = min(m['thumbMedMmL'], m['thumbMedMmR']); m['thumbMedMax'] = max(m['thumbMedMmL'], m['thumbMedMmR'])
        m['palmDownV5Max'] = max(m['palmDownDegV5L'], m['palmDownDegV5R'])
    # elbow crease vs the fingers (flare2 r1 fix 2026-11-20): straight-arm support with the palm flat, the elbow pit should face
    # the way the fingers point (crease = upper-arm rest anterior carried by its world rotation, as creaseFwdDeg; both made
    # perpendicular to the shoulder -> wrist axis); 0 = pit faces the fingers, 90 = sideways, 180 = olecranon toward the fingers
    if s.get('arm') and hs and 'left' in hs and 'right' in hs:
        for side, k in (('left', 'L'), ('right', 'R')):
            a = s['arm'].get(side)
            if not a: continue
            qw = qmul(Q['torso'], a['uaT']); ax = unit(sub(J[side + 'Hand'], J[side + 'UpperArm']))
            cr = qrot(qw, [0, 0, 1]); cr = unit(sub(cr, mul(ax, dot(cr, ax))))
            h = hs[side]; fd = sub(h['K'], h['W']); fd = unit(sub(fd, mul(ax, dot(fd, ax))))
            m['creaseToFingerDeg' + k] = round(deg(math.acos(max(-1, min(1, dot(cr, fd))))), 1)
        if 'creaseToFingerDegL' in m and 'creaseToFingerDegR' in m:
            m['creaseToFingerMax'] = max(m['creaseToFingerDegL'], m['creaseToFingerDegR'])
    if m.get('elbowPitAbsL') is not None and m.get('elbowPitAbsR') is not None: m['elbowPitAbsMax'] = max(m['elbowPitAbsL'], m['elbowPitAbsR'])
    if 'handTwistL' in m and 'handTwistR' in m: m['handTwistAbsMax'] = max(abs(m['handTwistL']), abs(m['handTwistR']))
    m['handLowL'] = Y.get('handL', 1e9); m['handLowR'] = Y.get('handR', 1e9)
    fm = s.get('fm') or {}
    bx = fm.get('box') or {}; wl = fm.get('wall') or {}
    if bx:
        m['boxBodyMinMm'] = min(v for r, v in bx.items() if not r.startswith('hand') and not r.startswith('foot'))
        m['boxHandMinMm'] = min([v for r, v in bx.items() if r.startswith('hand')] or [1e9]); m['boxFootMinMm'] = min([v for r, v in bx.items() if r.startswith('foot')] or [1e9])
    if wl:
        m['wallBodyMinMm'] = min(wl.values()); m['wallTorsoMm'] = wl.get('torso', 1e9); m['wallHandMinMm'] = min(wl.get('handL', 1e9), wl.get('handR', 1e9))
        m['wallFootMinMm'] = min(wl.get('footL', 1e9), wl.get('footR', 1e9))
    # ---- flare2 r2 (2026-11-21): V5-only head roll / finger poses (tools/flare2-moves-r3/v5/v5r2-ext.js), measured on the V5 bones
    hu = qrot(qinv(Q['torso']), qrot(Q['head'], [0, 1, 0]))
    m['headFlex'] = round(deg(math.atan2(hu[2], hu[1])), 1)        # + = chin toward the chest, - = head tipped back (extension)
    m['headLat'] = round(deg(math.atan2(-hu[0], hu[1])), 1)        # + = right ear toward the right shoulder
    m['headExt'] = round(max(0.0, -m['headFlex']), 1)
    m['headTilt'] = round(deg(math.acos(max(-1, min(1, hu[1])))), 1)
    # head twist about its own long axis (swing-twist of torso->head), free of the apparent yaw a combined flex + side tilt gives headRot
    qt, qh = Q['torso'], Q['head']; ti = qinv(qt)
    qr = [ti[3] * qh[0] + ti[0] * qh[3] + ti[1] * qh[2] - ti[2] * qh[1], ti[3] * qh[1] - ti[0] * qh[2] + ti[1] * qh[3] + ti[2] * qh[0],
          ti[3] * qh[2] + ti[0] * qh[1] - ti[1] * qh[0] + ti[2] * qh[3], ti[3] * qh[3] - ti[0] * qh[0] - ti[1] * qh[1] - ti[2] * qh[2]]
    m['headTwist'] = round(deg(2 * math.atan2(qr[1], qr[3])), 1) if abs(qr[3]) > 1e-9 or abs(qr[1]) > 1e-9 else 0.0
    if m['headTwist'] > 180: m['headTwist'] -= 360
    if m['headTwist'] < -180: m['headTwist'] += 360
    hf = qrot(qinv(Q['torso']), qrot(Q['head'], [0, 0, 1])); m['headRot'] = round(deg(math.atan2(hf[0], hf[2])), 1)   # + = face turned left
    for side, k, sg_ in (('left', 'L', 1), ('right', 'R', -1)):
        fv = qrot(Q[side + 'Foot'], [0, 0, 1]); hz = math.hypot(fv[0], fv[2])
        m['footYawOut' + k] = round(deg(math.atan2(sg_ * fv[0], fv[2])), 1)          # toes turned out (+) from straight forward
        m['footPitchUp' + k] = round(deg(math.atan2(fv[1], hz)), 1)                 # toes above the heel (+ = toes up)
        th = sub(J[side + 'Shin'], J[side + 'Thigh']); m['thighBelowHoriz' + k] = round(deg(math.atan2(-th[1], math.hypot(th[0], th[2]))), 1)   # 0 = thigh horizontal, 90 = vertical
        m['knee' + k] = s['ang'][side + 'Knee']
    m['kneeStraightMax'] = max(m['kneeL'], m['kneeR']); m['thighFlatMin'] = min(m['thighBelowHorizL'], m['thighBelowHorizR'])
    m['toesUpStraight'] = m['footPitchUpL'] if m['kneeL'] > m['kneeR'] else m['footPitchUpR']
    for side, k, nl in (('left', 'L', [0.06068526, -0.99777448, -0.02762938]), ('right', 'R', [-0.06068526, -0.99777448, -0.02762938])):
        pv = qrot(Q[side + 'Hand'], nl); out_ = [1 if side == 'left' else -1, 0, 0]
        ax = unit(sub(J[side + 'Hand'], J[side + 'UpperArm'])); o2 = sub(out_, mul(ax, dot(out_, ax)))
        m['palmOutDeg' + k] = round(deg(math.acos(max(-1, min(1, dot(pv, unit(o2)))))), 1) if norm(o2) > 0.2 else None   # 0 = palm faces straight out to the side
    pv = [m['palmOutDegL'], m['palmOutDegR']]; m['palmOutMax'] = max(pv) if None not in pv else None
    # pelvis rotation vs the first sample (side-lying: no rolling back), top-leg position, toe direction in the world
    q0 = S[0]['Q']['pelvis']; m['pelvisRotDeg'] = round(2 * deg(math.acos(min(1, abs(sum(a * b for a, b in zip(Q['pelvis'], q0)))))), 2)
    for side, k in (('left', 'L'), ('right', 'R')):
        fv = qrot(Q[side + 'Foot'], [0, 0, 1]); m['toeElev' + k] = round(deg(math.asin(max(-1, min(1, fv[1])))), 1)   # toes above horizontal (world)
        m['legBehindCm' + k] = round((J[side + 'Thigh'][2] - J[side + 'Foot'][2]) * 100, 2)                      # ankle behind the hip along -Z (side-lying)
        hv = [J[side + 'Hand'][i] - J[side + 'Forearm'][i] for i in range(3)]
        pnv = qrot(Q[side + 'Hand'], [0.06068526 * (1 if side == 'left' else -1), -0.99777448, -0.02762938]); m['palmFwdDeg' + k] = round(deg(math.acos(max(-1, min(1, pnv[2])))), 1)
        hh = s.get('hands', {}).get(side)
        if hh: fd = unit(sub(hh['K'], hh['W'])); m['fingerDownDeg' + k] = round(deg(math.acos(max(-1, min(1, -fd[1])))), 1)
    # kneeling (child's pose): hips over the heels, hands to one side, trunk side-bend (horizontal angle thorax axis vs pelvis axis)
    ank2 = mid(J['leftFoot'], J['rightFoot']); m['hipAboveAnkleMm'] = round((hip[1] - ank2[1]) * 1000, 1); m['hipOverAnkleCm'] = round(math.hypot(hip[0] - ank2[0], hip[2] - ank2[2]) * 100, 2)
    m['handsSideCm'] = round(-(wr[2] - hip[2]) * 100, 2)   # + = hands toward the body left (-Z) of this frame
    tl = qrot(Q['torso'], [0, 1, 0]); pl = qrot(Q['pelvis'], [0, 1, 0])
    m['sideBendDeg'] = round(deg(math.atan2(-tl[2], tl[0]) - math.atan2(-pl[2], pl[0])), 1)
    m['headAboveMatMm'] = Y.get('head', 1e9)
    if s.get('gap'):
        for kk, gv in s['gap'].items():
            if gv and gv['mm'] is not None: m['gap_' + kk.replace('>', '_')] = gv['mm']; m['gapC_' + kk.replace('>', '_')] = gv['contactCells']
    if s.get('clash'):
        m['clashMm'] = s['clash']['maxDepthMm']; m['clashOver2'] = s['clash']['over2mm']; m['clashContact'] = s['clash']['contact3mm']
    if s.get('v5r2Hands'):
        for side, k in (('left', 'L'), ('right', 'R')):
            p = s['v5r2Hands'].get(side)
            if p: m['mcpMean' + k] = round(sum(p[i] for i in (0, 4, 8, 12)) / 4, 1); m['abdMean' + k] = round(sum(p[i] for i in (3, 7, 11, 15)) / 4, 1)
    # ---- flare2 r3 (2026-11-21, batch 2a): side plank / prone T-W / fist & wrist-lift support metrics (V5 bones J/Q, skin minY)
    lowS = 'left' if J['leftUpperArm'][1] < J['rightUpperArm'][1] else 'right'; kS = 'L' if lowS == 'left' else 'R'
    shS, elS = J[lowS + 'UpperArm'], J[lowS + 'Forearm']
    m['elbowUnderShoulderCm'] = round(math.hypot(shS[0] - elS[0], shS[2] - elS[2]) * 100, 2)   # lower (support) side: elbow under the shoulder, horizontal
    m['upperArmVertDeg'] = round(ang(add(elS, [0, 1, 0]), elS, shS), 1)                         # support upper arm vs vertical
    # body line for a side plank: hip offset from the thorax -> mid-ankle line, signed along world up (+ = hips above = piked up, - = sagging)
    m['sideLineHipMm'] = m['hipOffsetMm']
    hd = sub(J['head'], J['neck']); trk = sub(J['torso'], hip)
    m['headLineDeg'] = round(ang(add(J['neck'], hd), J['neck'], add(J['neck'], trk)), 1)   # head (neck -> head) vs trunk (hip -> thorax): 0 = in line
    fr = qrot(Q['torso'], [0, 0, 1]); m['chestFrontTiltDeg'] = round(deg(math.asin(max(-1, min(1, fr[1])))), 1)   # thorax front vs horizontal (+ = chest turned up)
    m['forearmFloorMm'] = Y.get('forearm' + kS, 1e9)
    m['supportHandFloorMm'] = Y.get('hand' + kS, 1e9)
    m['elbowAng' + 'Support'] = s['ang'][lowS + 'Elbow']
    m['bodyInclineDeg'] = round(deg(math.atan2(J['torso'][1] - ank[1], math.hypot(J['torso'][0] - ank[0], J['torso'][2] - ank[2]))), 1)
    # prone T / W (rig frame: prone, head -X): upper arm abduction from the trunk axis, arm height above the floor, forearm rotation
    for side, k in (('left', 'L'), ('right', 'R')):
        ua = unit(sub(J[side + 'Forearm'], J[side + 'UpperArm'])); fa = unit(sub(J[side + 'Hand'], J[side + 'Forearm']))
        m['armAbdDeg' + k] = round(ang(add(J[side + 'UpperArm'], ua), J[side + 'UpperArm'], add(J[side + 'UpperArm'], unit(sub(hip, J['torso'])))), 1)   # 0 = arm along the body toward the hips, 90 = straight out (T)
        m['handLiftMm' + k] = Y.get('hand' + k, 1e9); m['armLiftMm' + k] = min(Y.get('upperArm' + k, 1e9), Y.get('forearm' + k, 1e9), Y.get('hand' + k, 1e9))
        # forearm "up" (W): forearm direction vs world up, elevation deg (+ = hand above the elbow)
        m['forearmElevDeg' + k] = round(deg(math.asin(max(-1, min(1, fa[1])))), 1)
        m['thumbUpDeg' + k] = None
        h = (s.get('hands') or {}).get(side)
        if h:   # thumb side of the hand vs world up (0 = thumbs up): thumb tip offset from the wrist made perpendicular to the finger axis (W -> K)
            fx_ = unit(sub(h['K'], h['W'])); tv = sub(h['T'], h['W']); tv = unit(sub(tv, mul(fx_, dot(tv, fx_))))
            m['thumbUpDeg' + k] = round(deg(math.acos(max(-1, min(1, tv[1])))), 1)
    m['armAbdMin'] = min(m['armAbdDegL'], m['armAbdDegR']); m['armAbdMax'] = max(m['armAbdDegL'], m['armAbdDegR'])
    m['armLiftMin'] = min(m['armLiftMmL'], m['armLiftMmR']); m['handLiftMin'] = min(m['handLiftMmL'], m['handLiftMmR'])
    m['forearmElevMin'] = min(m['forearmElevDegL'], m['forearmElevDegR'])
    m['torsoFloorMm'] = Y.get('torso', 1e9); m['headFloorMm'] = Y.get('head', 1e9)
    m['chestLiftMm'] = round(J['torso'][1] * 1000, 1)
    # palm heel lift (wrist push-up): hand bone (W -> K, middle-finger root) pitch above horizontal, deg; per side and smallest / largest
    if hs and 'left' in hs and 'right' in hs:
        for side, k in (('left', 'L'), ('right', 'R')):
            d_ = sub(hs[side]['K'], hs[side]['W']); m['palmPitchDeg' + k] = round(deg(math.atan2(-d_[1], math.hypot(d_[0], d_[2]))), 1)   # + = wrist above the knuckles (heel lifted)
            m['wristHeightMm' + k] = round(hs[side]['W'][1] * 1000, 1); m['knuckleHeightMm' + k] = round(hs[side]['K'][1] * 1000, 1)
        m['palmPitchMin'] = min(m['palmPitchDegL'], m['palmPitchDegR']); m['palmPitchMax'] = max(m['palmPitchDegL'], m['palmPitchDegR'])
        m['palmPitchAsym'] = round(abs(m['palmPitchDegL'] - m['palmPitchDegR']), 1)
        m['knuckleHeightMax'] = max(m['knuckleHeightMmL'], m['knuckleHeightMmR'])
    # straight wrist on a fist (knuckle plank): forearm axis vs the back-of-hand axis (W -> K), 0 = straight (no bend either way)
    if hs and 'left' in hs and 'right' in hs:
        for side, k in (('left', 'L'), ('right', 'R')):
            # back-of-hand axis = V5 hand bone (wrist pivot -> middle-finger knuckle centre (MCP) in the hand bone's bind frame, the
            # joint centre tools/flare2-moves-r3/v5/v5r2-ext.js bends the finger about); the skinned landmark K moves with curled fingers
            fa = unit(sub(J[side + 'Hand'], J[side + 'Forearm'])); hb = unit(qrot(Q[side + 'Hand'], [(1 if side == 'left' else -1) * 0.0800, -0.0018, 0.0015]))
            m['wristBendDeg' + k] = round(deg(math.acos(max(-1, min(1, dot(fa, hb))))), 1)
            m['handAxisFromDownDeg' + k] = round(deg(math.acos(max(-1, min(1, -hb[1])))), 1)
        m['wristBendMax'] = max(m['wristBendDegL'], m['wristBendDegR'])
    m['kneeFloorMinMm'] = min(Y.get('shinL', 1e9), Y.get('shinR', 1e9))
    # wrist push-up (r3): V5 hand bone metacarpal line (wrist pivot -> middle MCP centre, hand bone bind frame) per side: pitch above
    # the floor (+ = wrist above the knuckles = heel of the palm lifted), MCP centre position (the pivot that must stay put), wrist height
    for side, k in (('left', 'L'), ('right', 'R')):
        mv = qrot(Q[side + 'Hand'], [(1 if side == 'left' else -1) * 0.0800, -0.0018, 0.0015]); Wp = J[side + 'Hand']
        m['mcp' + k] = add(Wp, mv)
        m['heelLiftDeg' + k] = round(deg(math.atan2(-mv[1], math.hypot(mv[0], mv[2]))), 1)
        m['wristY' + k] = round(Wp[1] * 1000, 1); m['mcpY' + k] = round((Wp[1] + mv[1]) * 1000, 1)
        fdir = unit([mv[0], 0, mv[2]]); m['handAxisFwdDev' + k] = round(deg(math.acos(max(-1, min(1, dot(fdir, f))))), 1)   # V5 metacarpal line vs forward (horizontal)
    m['heelLiftMin'] = min(m['heelLiftDegL'], m['heelLiftDegR']); m['heelLiftMax'] = max(m['heelLiftDegL'], m['heelLiftDegR'])
    m['heelLiftAsym'] = round(abs(m['heelLiftDegL'] - m['heelLiftDegR']), 1)
    m['handAxisFwdDevMax'] = max(m['handAxisFwdDevL'], m['handAxisFwdDevR'])
    # side-plank switch (r3): planted = hand whose lowest skin point is within 10 mm of the floor; elbows of planted arms; the support
    # (single planted hand) shoulder over its hand; the lifted (top) arm vs world up
    pl = [sd for sd, k in (('left', 'L'), ('right', 'R')) if Y.get('hand' + k, 1e9) <= 10]
    m['plantedElbowMin'] = min([s['ang'][sd + 'Elbow'] for sd in pl] or [None]) if pl else None
    m['plantedCount'] = len(pl)
    if len(pl) == 1:
        sd = pl[0]; up_ = 'right' if sd == 'left' else 'left'
        m['supShOverHandCm'] = round(math.hypot(J[sd + 'UpperArm'][0] - J[sd + 'Hand'][0], J[sd + 'UpperArm'][2] - J[sd + 'Hand'][2]) * 100, 2)
        ua = unit(sub(J[up_ + 'Hand'], J[up_ + 'UpperArm'])); m['topArmFromUpDeg'] = round(deg(math.acos(max(-1, min(1, ua[1])))), 1)
    else: m['supShOverHandCm'] = None; m['topArmFromUpDeg'] = None
    m['feetBothDownMm'] = max(Y.get('footL', 1e9), Y.get('footR', 1e9))
    # ---- warmup r1 (2026-11-25): quadruped weight shift / circles over fixed hands: shoulder centre (V5 upper-arm pivots) horizontal
    # offset from the wrists' midpoint (V5 hand bones), total (cm) and its angle (deg, 0 = forward (head side), + = toward the body left)
    hz = [sh[0] - wr[0], 0, sh[2] - wr[2]]; m['shOffsetCm'] = round(norm(hz) * 100, 2)
    m['shSideCm'] = round(dot(hz, lat) * 100, 2)   # + = toward the body left (lat = up x forward = the body's left in a face-down quadruped)
    # back-of-hand support (warmup r1): palm facing up = 180 - smaller palmDownDegV5 (0 = both palms straight up); smaller wrist bend
    if 'palmDownDegV5L' in m: m['palmUpDevMax'] = round(180 - min(m['palmDownDegV5L'], m['palmDownDegV5R']), 1)
    if 'wristBendDegL' in m: m['wristBendMin'] = min(m['wristBendDegL'], m['wristBendDegR'])
    # 90/90 (warmup r1): knee joint heights (V5 shin pivots), lowest skin of each leg's thigh+shin, thorax tilt from vertical
    m['kneeHeightMmL'] = round(J['leftShin'][1] * 1000, 1); m['kneeHeightMmR'] = round(J['rightShin'][1] * 1000, 1)
    m['legLowL'] = min(Y.get('shinL', 1e9), Y.get('thighL', 1e9)); m['legLowR'] = min(Y.get('shinR', 1e9), Y.get('thighR', 1e9))
    m['shinLowL'] = Y.get('shinL', 1e9); m['shinLowR'] = Y.get('shinR', 1e9)
    m['thoraxTiltDeg'] = round(deg(math.acos(max(-1, min(1, qrot(Q['torso'], [0, 1, 0])[1])))), 1)
    pf = qrot(Q['pelvis'], [0, 0, 1]); m['pelvisYawDeg'] = round(deg(math.atan2(pf[0], pf[2])), 1)   # pelvis front heading (world, 0 = +Z, + = toward +X)
    m['legLowMax'] = max(m['legLowL'], m['legLowR']); m['legLowMin'] = min(m['legLowL'], m['legLowR'])
    m['kneeAngMin'] = min(s['ang']['leftKnee'], s['ang']['rightKnee']); m['kneeAngMax'] = max(s['ang']['leftKnee'], s['ang']['rightKnee'])
    m['kneeHeightMin'] = min(m['kneeHeightMmL'], m['kneeHeightMmR'])
    # ---- warmup r2 (2026-11-26): straight-leg raise (right leg): hip -> ankle elevation above horizontal (V5 thigh/foot pivots; + = ankle
    # above the hip), its lowest skin (toe tip) vs the mat, the kneeling knee on the mat, pelvis roll/yaw about the spine (hips stay square)
    lv = sub(J['rightFoot'], J['rightThigh']); m['legLiftDegR'] = round(deg(math.atan2(lv[1], math.hypot(lv[0], lv[2]))), 1)
    lv = sub(J['leftFoot'], J['leftThigh']); m['legLiftDegL'] = round(deg(math.atan2(lv[1], math.hypot(lv[0], lv[2]))), 1)
    m['kneeLowL'] = Y.get('shinL', 1e9); m['kneeLowR'] = Y.get('shinR', 1e9)
    m['footLowL'] = Y.get('footL', 1e9); m['footLowR'] = Y.get('footR', 1e9)
    hl = sub(J['leftThigh'], J['rightThigh']); m['pelvisRollDeg'] = round(deg(math.atan2(hl[1], math.hypot(hl[0], hl[2]))), 1)   # hip line vs horizontal (+ = left hip higher)
    # straddle fold: stance width = ankle pivots apart (cm); hips (thigh pivots midpoint) height above the mat; head height
    m['stanceCm'] = round(math.hypot(J['leftFoot'][0] - J['rightFoot'][0], J['leftFoot'][2] - J['rightFoot'][2]) * 100, 1)
    m['hipHeightMm'] = round(hip[1] * 1000, 1); m['headHeightMm'] = round(J['head'][1] * 1000, 1)
    m['trunkFromVertDeg'] = round(ang(add(hip, [0, 1, 0]), hip, J['torso']), 1)   # 0 = upright, 90 = trunk horizontal, > 90 = shoulders below the hips
    # reverse plank: lowest skin of either foot (heels on the mat), the buttocks/torso clear of the mat
    m['heelFloorMm'] = min(Y.get('footL', 1e9), Y.get('footR', 1e9)); m['heelFloorMaxMm'] = max(Y.get('footL', 1e9), Y.get('footR', 1e9))
    m['seatClearMm'] = Y.get('torso', 1e9)
    # ---- warmup r4 (2026-11-27)
    # single-leg bridge (supine, LEFT foot planted, right leg free): thorax-hip-knee line (V5 torso pivot, hip = thigh pivots midpoint,
    # knee = left shin pivot; 180 = straight), shoulder-hip-knee (upper-arm pivots), free right leg hip -> ankle elevation above the
    # floor, planted heel (ankle pivot) to hip horizontal distance
    # measured in the body's sagittal plane: the lateral (hip axis) component is removed, so the planted knee sitting off the midline
    # (hip width) does not read as a bend
    hax = unit(sub(J['leftThigh'], J['rightThigh'])); sag = lambda p_: sub(p_, mul(hax, dot(sub(p_, hip), hax)))
    kL = J['leftShin']; m['bridgeLineDeg'] = round(ang(sag(J['torso']), hip, sag(kL)), 1); m['bridgeLineShDeg'] = round(ang(sag(sh), hip, sag(kL)), 1)
    m['freeLegElevDeg'] = m['legLiftDegR']
    m['heelToHipCm'] = round(math.hypot(J['leftFoot'][0] - J['leftThigh'][0], J['leftFoot'][2] - J['leftThigh'][2]) * 100, 1)
    m['hipLiftMm'] = round(hip[1] * 1000, 1); m['headFloorMm'] = Y.get('head', 1e9); m['shoulderFloorMm'] = min(Y.get('upperArmL', 1e9), Y.get('upperArmR', 1e9))
    # working leg (either side) in a plank / prone kick: the leg whose ankle is higher; its hip -> ankle elevation above horizontal,
    # its sideways angle out of the body's sagittal plane (deg, + = away from the midline), the other foot on the floor
    wk = 'right' if J['rightFoot'][1] >= J['leftFoot'][1] else 'left'; ot = 'left' if wk == 'right' else 'right'; kw = 'R' if wk == 'right' else 'L'
    lv = sub(J[wk + 'Foot'], J[wk + 'Thigh']); m['kickElevDeg'] = round(deg(math.atan2(lv[1], math.hypot(lv[0], lv[2]))), 1)
    bodyAx = unit([sh[0] - hip[0], 0, sh[2] - hip[2]]); latv = unit(cross([0, 1, 0], bodyAx)); sgn = 1 if dot(sub(J[wk + 'Thigh'], J[ot + 'Thigh']), latv) > 0 else -1
    m['kickOutDeg'] = round(deg(math.atan2(sgn * dot(lv, latv), -dot(lv, bodyAx))), 1)
    m['kickKnee'] = s['ang'][wk + 'Knee']; m['kickSideR'] = 1 if wk == 'right' else 0
    m['ankleLiftMm'] = round(max(J['leftFoot'][1], J['rightFoot'][1]) * 1000, 1); m['ankleLowMm'] = round(min(J['leftFoot'][1], J['rightFoot'][1]) * 1000, 1)
    m['supportFootLowMm'] = Y.get('foot' + ('L' if ot == 'left' else 'R'), 1e9)
    # plank line on the SUPPORT leg (the kicking ankle is excluded): signed hip offset (+ = above = pike, - = sag) from the thorax ->
    # support ankle line, measured along the up direction normal to that line (as hipOffsetMm); hip = thigh pivots midpoint
    sa = J[ot + 'Foot']; axs = unit(sub(sa, J['torso'])); hps = sub(hip, J['torso']); pps = sub(hps, mul(axs, dot(hps, axs)))
    ups = unit(sub([0, 1, 0], mul(axs, dot([0, 1, 0], axs)))); m['plankLineSupMm'] = round(dot(pps, ups) * 1000, 1)
    m['hipYmm'] = round(hip[1] * 1000, 1)
    # warmup r4 split plank (2026-11-27 23:43): plank line in the SAGITTAL plane (x-y; the split support ankle projected onto the midline),
    # hip height above (+ = pike) / below (- = sag) the thorax -> support-ankle line at the hip's x, mm
    m['plankLineSagMm'] = round((hip[1] - (J['torso'][1] + (sa[1] - J['torso'][1]) * (hip[0] - J['torso'][0]) / ((sa[0] - J['torso'][0]) or 1e-9))) * 1000, 1)
    # pointed foot (绷脚背) of the kicking leg: angle between the shin (hub knee -> ankle) and the foot (hub ankle -> toe); ~90 = neutral,
    # larger = pointed (toes along the shin line)
    m['kickFootDeg'] = round(ang(H[wk + 'Knee'], H[wk + 'Ankle'], H[wk + 'Toe']), 1)
    m['hipAboveAnkleSupMm'] = round((hip[1] - J[ot + 'Foot'][1]) * 1000, 1)
    # pelvis: hip line roll (left vs right hip height, mm and deg) and pelvis yaw about the vertical vs the first sample
    m['hipHeightDiffMm'] = round(abs(J['leftThigh'][1] - J['rightThigh'][1]) * 1000, 1)
    m['pelvisFloorMm'] = Y.get('torso', 1e9)
    # prone: front of the hips (pelvis/torso skin) on the mat, the stacked hands under the forehead (head lowest skin vs the mat)
    m['thighFloorL'] = Y.get('thighL', 1e9); m['thighFloorR'] = Y.get('thighR', 1e9)
    m['armFloorMin'] = min(Y.get(k, 1e9) for k in ('forearmL', 'forearmR', 'upperArmL', 'upperArmR'))
    m['legFloorMin'] = min(Y.get(k, 1e9) for k in ('thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR'))
    m['legFloorL'] = min(Y.get(k, 1e9) for k in ('thighL', 'shinL', 'footL'))
    # standing leg swing (facing +Z, body left = +X; right leg swings): right hip -> ankle direction, angle from straight down (deg),
    # azimuth (deg, 0 = straight forward +Z, + = toward the body right -X ... 180 = straight back), ankle X relative to the left ankle (cross)
    dv = sub(J['rightFoot'], J['rightThigh']); hzl = math.hypot(dv[0], dv[2])
    m['swingFromDownDeg'] = round(deg(math.atan2(hzl, -dv[1])), 1)
    m['swingAzDeg'] = round(deg(math.atan2(-dv[0], dv[2])), 1)
    m['crossMm'] = round((J['rightFoot'][0] - J['leftFoot'][0]) * 1000, 1)   # + = right ankle left of the left ankle (crossed over)
    m['standKneeL'] = s['ang']['leftKnee']
    m['swingFootLowMm'] = Y.get('footR', 1e9); m['standFootLowMm'] = Y.get('footL', 1e9)
    # warmup r4 arc fix (2026-11-27 23:3x, 开哥 23:22 高位弧): right hip angles in the PELVIS frame as tools/rom-spec/rom.py (x = right ->
    # left hip, y = up from the pelvis toward the spine, z = front): flexion = sagittal angle of the thigh from straight down, abduction (+)
    # / adduction (-) = asin of its sideways component; ankle height relative to the hip (mm, + = above), the swinging leg's lowest wall
    # clearance (thigh / shin / foot regions), the pointed foot angle (shin -> foot, ~90 neutral, larger = pointed)
    px = unit(sub(J['leftThigh'], J['rightThigh'])); py_ = sub(J['spineLower'], J['pelvis']); py_ = unit(sub(py_, mul(px, dot(py_, px)))); pz = cross(px, py_)
    tv = unit(sub(J['rightShin'], J['rightThigh'])); tl = [dot(tv, px), dot(tv, py_), dot(tv, pz)]
    m['hipFlexR'] = round(deg(math.atan2(tl[2], -tl[1])), 1); m['hipAbdR'] = round(deg(math.asin(max(-1, min(1, -tl[0])))), 1)
    m['hipAddR'] = round(-m['hipAbdR'], 1)
    m['ankleRelHipMm'] = round((J['rightFoot'][1] - J['rightThigh'][1]) * 1000, 1)
    wl_ = (s.get('fm') or {}).get('wall') or {}
    if wl_: m['wallLegMinMm'] = min(wl_.get(k, 1e9) for k in ('thighR', 'shinR', 'footR'))
    m['swingFootDeg'] = round(ang(H['rightKnee'], H['rightAnkle'], H['rightToe']), 1)
    # warmup r4 split fix (开哥 2026-11-27 23:43 分腿平板 / 分腿俯卧): per leg, hip angles in the PELVIS frame (as above): abduction outward
    # (+ = away from the midline), extension (+ = thigh behind the body plane), and the split = angle between the two thighs
    for sd_, sn_ in (('left', 1), ('right', -1)):
        tv_ = unit(sub(J[sd_ + 'Shin'], J[sd_ + 'Thigh'])); c_ = [dot(tv_, px), dot(tv_, py_), dot(tv_, pz)]
        m['hipAbdOut' + sd_[0].upper()] = round(deg(math.asin(max(-1, min(1, sn_ * c_[0])))), 1)
        m['hipExt' + sd_[0].upper()] = round(deg(math.atan2(-c_[2], -c_[1])), 1)
    m['legSplitDeg'] = round(ang(J['leftShin'], mid(J['leftThigh'], J['rightThigh']), J['rightShin']), 1)
    hl_ = sub(J['leftThigh'], J['rightThigh']); m['pelvisYawDeg'] = round(deg(math.atan2(-hl_[2], hl_[0])), 1)   # pelvis turn about the vertical, + = toward the body left
    # mesh-level self-clip pairs requested by the plan (check.mjs --mesh-clip / actions.json meshClip): depth of A inside B, mm (> 0 = inside)
    for kk, mv in (s.get('meshClip') or {}).items():
        if mv and mv.get('mm') is not None: m['mc_' + kk.replace('>', '_')] = mv['mm']
    if s.get('meshClip'):
        th = [m.get('mc_thighR_thighL'), m.get('mc_thighL_thighR')]; th = [x for x in th if x is not None]
        if th: m['thighMeshInMm'] = max(th)
        sh_ = [m.get('mc_shinR_thighL'), m.get('mc_shinR_shinL'), m.get('mc_footR_shinL')]; sh_ = [x for x in sh_ if x is not None and x > -1e6]
        if sh_: m['shinMeshInMm'] = max(sh_)
    return m

M = [(s['t'], metrics(s)) for s in S]
dur = max(t for t, _ in M) + (S[1]['t'] - S[0]['t'] if len(S) > 1 else 0)
def win(name):
    if name in (None, 'all'): return [[0, 1e9]]
    w = phases.get(name); assert w, f'phase {name} not mapped in actions.json phases'
    return w
def pick(name): W = win(name); return [m for t, m in M if any(a - 1e-6 <= t <= b + 1e-6 for a, b in W)]
def agg(vals, how):
    vals = [v for v in vals if v is not None]
    if not vals: return None
    return {'min': min(vals), 'max': max(vals), 'range': max(vals) - min(vals), 'mean': sum(vals) / len(vals)}[how]
def plateau(metric, ref, tol, phase=None):   # longest run (s) where metric stays within tol of ref ('max'/'min' of the cycle)
    seq = [(t, m[metric]) for t, m in M]; vals = [v for _, v in seq]; r = max(vals) if ref == 'max' else min(vals)
    dt = seq[1][0] - seq[0][0]; best = cur = 0
    for _, v in seq + seq:   # wrap (loop)
        cur = cur + 1 if abs(v - r) <= tol else 0; best = max(best, cur)
    return round(min(best, len(seq)) * dt, 2)
def count_peaks(metric, ref, tol):
    seq = [m[metric] for _, m in M]; r = max(seq) if ref == 'max' else min(seq); inn = [abs(v - r) <= tol for v in seq]
    return sum(1 for i in range(len(inn)) if inn[i] and not inn[i - 1])

res = []
for c in std['checks']:
    if c.get('kind') == 'plateau':
        v = plateau(c['metric'], c['ref'], c['tol'])
    elif c.get('kind') == 'diff':   # phase A agg minus phase B agg
        v = agg([m[c['metric']] for m in pick(c['phase'])], c['agg']) - agg([m[c['metric']] for m in pick(c['phase2'])], c['agg2'])
    elif c.get('kind') == 'pins':   # worst contact slip (mm) of the planted hub contact points over their planted windows (check.mjs)
        # hands: V5 hand bones (the hub's metric wrist/palm points are not updated by shoulders.shift; the bones are); feet: hub toe points
        # feet: horizontal drift of the V5 foot contact patch (vertices within 3 mm of the lowest; toe tips on the mat) over each planted window
        which = c.get('which', 'all'); sm = src['summary']
        if which == 'knees':   # kneeling contacts (r3): V5 shin pivots (= knee joints) over their planted windows
            v = max([x['driftMm'] for k, x in sm.get('pins', {}).items() if 'Shin' in k] or [None])
            v = None if v is None else round(v, 2); lo, hi = c.get('min', -1e18), c.get('max', 1e18)
            res.append({'id': c['id'], 'label': c['label'], 'value': v, 'min': c.get('min'), 'max': c.get('max'), 'unit': c.get('unit', ''),
                        'pass': v is not None and lo - 1e-9 <= v <= hi + 1e-9}); continue
        v = max([x['driftMm'] for k, x in sm.get('pins', {}).items() if 'Hand' in k] or [0]) if which in ('all', 'hands') else 0
        for p in plan.get('checks', {}).get('pins', []):
            if 'Foot' not in p['bone'] or which == 'hands': continue
            if 'minP' not in S[0]:   # older check output (no lowest-vertex positions): fall back to the hub toe point
                hp = sm.get('hubPins', {}).get(p['hub'] + (':' + p['label'] if p.get('label') else ''))
                if hp: v = max(v, hp['driftMm'])
                continue
            reg = 'footL' if p['bone'].startswith('left') else 'footR'
            P = [s['minP'].get(reg + 'Patch', s['minP'][reg]) for s in S if any(a - 1e-6 <= s['t'] <= b + 1e-6 for a, b in p['when'])]
            if P: mx, mz = sum(q[0] for q in P) / len(P), sum(q[2] for q in P) / len(P); v = max(v, round(max(math.hypot(q[0] - mx, q[2] - mz) for q in P) * 1000, 1))
    elif c.get('kind') == 'summary':
        v = src['summary']
        for k in c['path'].split('.'): v = v[k]
    elif c.get('kind') == 'plateau_above':   # longest run (s) where metric >= above
        dt = S[1]['t'] - S[0]['t']; best = cur = 0
        for _, m in M + M: cur = cur + 1 if m[c['metric']] >= c['above'] else 0; best = max(best, cur)
        v = round(min(best, len(M)) * dt, 2)
    elif c.get('kind') == 'transition':   # r3: shortest 10%->90% (or 90%->10%; 'frac' overrides) change of the metric over the loop, s (too fast = bouncing)
        seq = [m[c['metric']] for _, m in M]; lo_, hi_ = min(seq), max(seq); fa, fb = c.get('frac', [0.1, 0.9]); a_, b_ = lo_ + fa * (hi_ - lo_), lo_ + fb * (hi_ - lo_)
        # warmup r2: real sample times (check.mjs inserts the --render frames between the stride samples, so the spacing is not uniform)
        tt = [t for t, _ in M]; tt = tt + [t + dur for t in tt]; best = None
        for up in {'up': (True,), 'down': (False,)}.get(c.get('dir'), (True, False)):   # dir: up = 10%->90% only, down = 90%->10% only
            last = None
            for i, x in enumerate(seq + seq):
                if (x <= a_ if up else x >= b_): last = i
                elif last is not None and (x >= b_ if up else x <= a_): best = (tt[i] - tt[last]) if best is None else min(best, tt[i] - tt[last]); last = None
        v = best
    elif c.get('kind') == 'mcp_drift':   # r3: largest distance of the V5 middle-finger MCP centre from its mean over the phase, per hand (mm)
        v = 0
        for k in ('L', 'R'):
            P = [m['mcp' + k] for m in pick(c.get('phase'))]; mn = [sum(p[i] for p in P) / len(P) for i in range(3)]
            v = max(v, max(norm(sub(p, mn)) for p in P) * 1000)
    elif c.get('kind') == 'bone_xz_drift':   # warmup r1: largest horizontal distance (mm) of the V5 bones (e.g. ankles) from their mean over the phase
        v = 0
        for bn in c['bones']:
            P = [s['J'][bn] for s in S if any(a - 1e-6 <= s['t'] <= b + 1e-6 for a, b in win(c.get('phase')))]
            mx, mz = sum(q[0] for q in P) / len(P), sum(q[2] for q in P) / len(P); v = max(v, max(math.hypot(q[0] - mx, q[2] - mz) for q in P) * 1000)
    elif c.get('kind') == 'reps':
        v = count_peaks(c['metric'], c['ref'], c['tol'])
    else:
        v = agg([m[c['metric']] for m in pick(c.get('phase'))], c['agg'])
    v = None if v is None else round(v, 2)
    lo, hi = c.get('min', -1e18), c.get('max', 1e18)
    ok = v is not None and lo - 1e-9 <= v <= hi + 1e-9
    res.append({'id': c['id'], 'label': c['label'], 'value': v, 'min': c.get('min'), 'max': c.get('max'), 'unit': c.get('unit', ''), 'pass': ok,
                **({'advisory': True} if c.get('advisory') else {})})
out = {'id': aid, 'frames': src['frames'], 'stride': src['stride'], 'pass': all(r['pass'] or r.get('advisory') for r in res), 'checks': res,
       'series': {k: [m[k] for _, m in M] for k in std.get('series', [])}, 't': [t for t, _ in M]}
if opt('--out'): json.dump(out, open(opt('--out'), 'w'), ensure_ascii=False, indent=1)
if '--table' in args:
    for r in res:
        rng = f"[{'' if r['min'] is None else r['min']} .. {'' if r['max'] is None else r['max']}]"
        print(f"{'OK ' if r['pass'] else ('ADV' if r.get('advisory') else 'BAD')} {r['id']:<22} {str(r['value']):>9} {r['unit']:<4} {rng:<16} {r['label']}")
print(json.dumps({'id': aid, 'pass': out['pass'], 'failed': [r['id'] for r in res if not r['pass'] and not r.get('advisory')], 'advisory': [r['id'] for r in res if not r['pass'] and r.get('advisory')]}, ensure_ascii=False))
sys.exit(0 if out['pass'] else 1)
