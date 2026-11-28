"""AF rule metrics on a Pose Studio anim json (same definitions for r7 and r8). usage: metrics.py anim.json lap_a lap_b tag [dump_out.npz]
lap_a/lap_b: loop frames (r7: 200 568). Plants from the frames' lock flags."""
import sys, json, math, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools')
from wt import *
path, la, lb, tag = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
a = json.load(open(path)); root, loc = from_anim(a); W, P = fk_seq(root, loc); NF = len(root); fps = a.get('fps', 120)
if len(sys.argv) > 5:
    np.savez_compressed(sys.argv[5], fps=np.array(float(fps)), **{'P_' + b: P[b] for b in J}, **{'W_' + b: W[b] for b in J})
lk = np.array([f['lock'] for f in a['frames']])
CM = com(W, P)
# circle fit of the COM (horizontal) over the loops (algebraic least squares)
h = CM[la:lb][:, [0, 2]]; Am = np.c_[2 * h, np.ones(len(h))]; bb = (h ** 2).sum(1); cx, cz, k = np.linalg.lstsq(Am, bb, rcond=None)[0]; Rc = math.sqrt(k + cx * cx + cz * cz)
ctr = np.array([cx, cz]); rr = np.linalg.norm(h - ctr, axis=1)
an = np.unwrap(np.arctan2(h[:, 1] - cz, h[:, 0] - cx)); dan = np.diff(an); sgn = np.sign(dan.sum())
back = float((np.sign(dan) != sgn).mean())
# lateral sway: COM offset perpendicular to its own smoothed path direction is not defined on a loop; report radial spread instead
ev = []
for j, s in enumerate(('left', 'right')):
    m = lk[:, j]; i = 0
    while i < NF:
        if m[i]:
            e = i
            while e + 1 < NF and m[e + 1]: e += 1
            ev.append((i, e, s)); i = e + 1
        else: i += 1
ev.sort()
rows = []
for i, e, s in ev:
    sg = 1 if s == 'left' else -1; mid = (i + e) // 2; p = P[s + 'Hand'][i:e + 1].mean(0)
    f = W[s + 'Hand'][mid] @ (sg * X3); out = p[[0, 2]] - ctr
    dev = (math.degrees(math.atan2(f[2], f[0]) - math.atan2(out[1], out[0])) + 180) % 360 - 180
    nrmv = W[s + 'Hand'][mid] @ (-Y3); flat = math.degrees(math.acos(max(-1, min(1, -nrmv[1]))))
    el = elbow({k_: P[k_][i:e + 1] for k_ in P}, s); slide = np.linalg.norm(P[s + 'Hand'][i:e + 1][:, [0, 2]] - P[s + 'Hand'][i][[0, 2]], axis=1).max()
    rows.append(dict(f0=i, f1=e, hand=s, ang=math.degrees(math.atan2(out[1], out[0])), r=np.linalg.norm(out), finger_dev=dev, palm_tilt=flat, elbow_min=float(el.min()), elbow_min_f=int(i + el.argmin()), slide=float(slide), pos=p))
for k in range(1, len(rows)):
    d = np.linalg.norm(rows[k]['pos'][[0, 2]] - rows[k - 1]['pos'][[0, 2]]); adv = (rows[k]['ang'] - rows[k - 1]['ang']) * sgn
    adv = (adv + 180) % 360 - 180; rows[k]['gap'] = d; rows[k]['adv'] = adv
# elbows/knees
sup = {s: lk[:, j] for j, s in enumerate(('left', 'right'))}
E = {s: elbow(P, s) for s in ('left', 'right')}; K = {s: knee(P, s) for s in ('left', 'right')}
semin = min((E[s][sup[s]].min(), s, int(np.where(sup[s])[0][E[s][sup[s]].argmin()])) for s in ('left', 'right'))
free = {s: (~sup[s]) & (P[s + 'Hand'][:, 1] > 0.15) for s in ('left', 'right')}
femin = min((E[s][free[s]].min(), s, int(np.where(free[s])[0][E[s][free[s]].argmin()])) for s in ('left', 'right'))
kmin = min((K[s].min(), s, int(K[s].argmin())) for s in ('left', 'right'))
kminL = min((K[s][la:lb].min(), s, int(la + K[s][la:lb].argmin())) for s in ('left', 'right'))
# floor: lowest points (fingertips, toes/heels, head, knees) when not planted
Q = extra(W, P)
low = {nm: float(Q[nm][:, 1].min()) for nm in ('HEAD', 'FINGleft', 'FINGright', 'TOEleft', 'TOEright')}
# hips / crotch: leg spread and abduction
spread = ang(P['leftShin'] - P['leftThigh'], P['rightShin'] - P['rightThigh'])
ab = []
for s, sg in (('left', 1), ('right', -1)):
    tl = np.einsum('nji,nj->ni', W['pelvis'], P[s + 'Shin'] - P[s + 'Thigh']); tl /= np.linalg.norm(tl, axis=1)[:, None]; ab.append(np.degrees(np.arcsin(np.clip(sg * tl[:, 0], -1, 1))))
# trunk twist (pelvis vs torso about the spine) and lumbar fold
tw = []
for i in range(NF):
    Rr = W['pelvis'][i].T @ W['torso'][i]; tw.append(abs(math.degrees(Rot.from_matrix(Rr).as_euler('YXZ')[0])))
tw = np.array(tw)
def twist_y(Rm):
    q = Rot.from_matrix(Rm).as_quat(); return np.degrees(2 * np.arctan2(q[:, 1], q[:, 3]))
lt = np.abs((twist_y(np.einsum('nji,njk->nik', W['pelvis'], W['spineUpper'])) + 180) % 360 - 180)
tt_ = np.abs((twist_y(np.einsum('nji,njk->nik', W['pelvis'], W['torso'])) + 180) % 360 - 180)
lfl = ang(np.einsum('nij,j->ni', W['pelvis'], Y3), np.einsum('nij,j->ni', W['spineUpper'], Y3))
# heading speed evenness in the loops (pelvis yaw from the hip axis)
hx = np.einsum('nij,j->ni', W['pelvis'], X3)[la:lb]; yaw = np.unwrap(np.arctan2(hx[:, 2], hx[:, 0])); yr = np.diff(yaw) * fps
res = dict(tag=tag, frames=NF, loops=(la, lb), support_elbow_min=semin, free_elbow_min=femin, knee_min=kmin, knee_min_loops=kminL,
           com_circle=dict(centre=np.round(ctr, 3).tolist(), radius=round(Rc, 3), max_dev=round(float(np.abs(rr - Rc).max()), 3), rms_dev=round(float(np.sqrt(((rr - Rc) ** 2).mean())), 3),
                           radial_spread=round(float(rr.max() - rr.min()), 3), backward_frac=round(back, 3), turn_deg=round(float(abs(an[-1] - an[0]) * 180 / math.pi), 0)),
           lowest=low, leg_spread_max=round(float(spread.max()), 1), hip_abd_max=round(float(max(ab[0].max(), ab[1].max())), 1), trunk_twist_max=round(float(tt_[la:lb].max()), 1), lumbar_twist_max=round(float(lt[la:lb].max()), 1), lumbar_bend_max=round(float(lfl[la:lb].max()), 1),
           yaw_rate_cv_loops=round(float(np.std(yr) / abs(np.mean(yr))), 2))
print(json.dumps(res, ensure_ascii=False, default=float))
print('plants (frame, hand, angle about COM centre, radius, finger vs outward, palm tilt, support elbow min @f, slide, gap to previous, advance along rotation):')
for r_ in rows:
    print('  %4d-%4d %-5s ang %5.0f r %.2f finger %+5.0f tilt %4.1f elbow %5.1f@%d slide %.3f %s' % (r_['f0'], r_['f1'], r_['hand'], r_['ang'], r_['r'], r_['finger_dev'], r_['palm_tilt'], r_['elbow_min'], r_['elbow_min_f'], r_['slide'],
          ('gap %.2f adv %+.0f' % (r_['gap'], r_['adv'])) if 'gap' in r_ else ''))
json.dump({'summary': res, 'plants': [{k: (v.tolist() if hasattr(v, 'tolist') else v) for k, v in r_.items()} for r_ in rows]}, open(path.replace('.json', '') + '_metrics.json', 'w'), default=float, indent=1)
