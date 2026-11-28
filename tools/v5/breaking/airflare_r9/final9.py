"""final packaging: out_x.json (+ meta) -> breaking-airflare-r9.json (r7-compatible top-level fields) + markers.json (13 teaching markers)."""
import sys, json, math, pickle, hashlib, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools'); sys.path.insert(0, '/workspace/work/af-r8/r8')
from wt import *
from build import Seq, ry
OUTD = '/workspace/work/af-r9/out/'
x = json.load(open('out_x.json')); M = pickle.load(open('out_x_meta.pkl', 'rb')); A = pickle.load(open('/workspace/work/af-r8/r8/asm.pkl', 'rb')); C = pickle.load(open('/workspace/work/af-r8/r8/canon.pkl', 'rb'))
fr = x['frames']; NF = len(fr); T0 = M['T0']; NL = M['NL']; F = M['F']; CT = M['CT']
root, loc = from_anim({'frames': fr}); W, P = fk_seq(root, loc)
# camera of AF4 in the final world (position + viewing direction)
S4 = Seq('AF4'); th0, _ = C['AL'][('AF4', 0)]; Rt = ry(-A['Dth']) @ ry(th0)
cam = np.array(M['cam']); fwd = Rt @ (S4.B @ np.array([0, 0, -1.0])); dist = np.linalg.norm(cam[[0, 2]])
tgt = cam + fwd * dist; fov = math.degrees(2 * math.atan(540 / 2202.9072265625))
hip = 0.5 * (P['leftThigh'] + P['rightThigh']); chest = np.einsum('nij,j->ni', W['torso'], Z3)
def first(b, k): return CT[b][k][0]
def last(b, k): return CT[b][k][1]
# laps: lap n (0..2) = [T0[n], T0[n+1]); L window n, R window n+1 (right windows: 0 = entry)
phases = [{'n': '起势：右脚+右手入式', 'f': 0}, {'n': '左手接撑（入圈）', 'f': T0[0]}]
for n in range(3):
    ru = last('rightHand', n); lu = last('leftHand', n); rc = first('rightHand', n + 1)
    cu = ru + int(np.argmax(chest[ru:lu - 3, 1]))
    phases += [{'n': f'圈{n + 1} 左手单撑', 'f': ru}, {'n': f'圈{n + 1} 胸朝上', 'f': cu}, {'n': f'圈{n + 1} 腾空展开', 'f': lu}, {'n': f'圈{n + 1} 右手接撑', 'f': rc}]
phases += [{'n': '收势：左脚落地', 'f': CT['leftFoot'][0][0]}, {'n': '右脚落地', 'f': CT['rightFoot'][-1][0]}]
# start markers
r_td = first('rightHand', 0); s2 = max(0, r_td - 18) + int(np.argmin(hip[max(0, r_td - 18):r_td + 19, 1]))
inv = np.where((hip[:, 1] > P['neck'][:, 1] + 0.25) & (np.arange(NF) > max(s2, CT['rightFoot'][0][1])))[0]; s3 = int(inv[0]) if len(inv) else s2 + 24
spread = ang(P['leftShin'] - P['leftThigh'], P['rightShin'] - P['rightThigh'])
s4 = s3 + int(np.argmax(spread[s3:T0[0] - 6] + 200 * (hip[s3:T0[0] - 6, 1]))) if T0[0] - 6 > s3 else s3 + 20
s5 = T0[0] + 2
start = [{'id': 'S1', 'frame': 0, 'name': '起势前探'}, {'id': 'S2', 'frame': int(s2), 'name': '1 号手落地（骨盆最低）'}, {'id': 'S3', 'frame': int(s3), 'name': 'Power Kick 踢起·右手单撑倒置'},
         {'id': 'S4', 'frame': int(s4), 'name': '单手倒立双腿打开'}, {'id': 'S5', 'frame': int(s5), 'name': '2 号手接撑入圈'}]
# loop markers on lap 2
n = 1; ld = T0[n]; ru = last('rightHand', n); lu = last('leftHand', n); rc = first('rightHand', n + 1); ld2 = T0[n + 2] if n + 2 < len(T0) else T0[-1]
ld2 = T0[n + 1]
trunk = P['neck'] - P['pelvis']; legs = 0.5 * (P['leftFoot'] + P['rightFoot']) - P['pelvis']; fold = ang(trunk, legs)
a3, b3 = ru + int(0.35 * (lu - ru)), lu - int(0.15 * (lu - ru))
m = {1: ld + max(3, (ru - ld) // 2), 2: ru + int(round(0.25 * (lu - ru))), 3: a3 + int(np.argmin(fold[a3:b3 + 1])), 4: lu - 2,
     5: lu + int(np.argmax(hip[lu:rc + 1, 1])), 6: rc + 2, 7: rc + int(round(0.4 * (ld2 - rc))), 8: ld2 - 6}
names = {1: '双手撑·胸朝下', 2: '2 号手接重', 3: '侧立折髋', 4: '2 号手推地起跳', 5: '腾空·骨盆最高', 6: '3 号手接撑', 7: '转回胸朝下·开腿', 8: '1 号手回落接下一圈'}
markers = {'format': 'airflare-markers@1', 'id': 'breaking-airflare', 'revision': 'r9', 'unit': 'trackFrame', 'fps': 120,
           'start': start, 'loopAngles': {'lap': 2, 'points': [{'id': k, 'frame': int(v), 'name': names[k]} for k, v in m.items()]},
           'note': '含义同 r7 的 13 个教学标记（S1–S5 起步；循环角度 1–8 取第 2 圈）；帧号按 r9 的接触事件自动求出（定义与 r8 相同）：1=第2圈左手落地后双手撑中点，2=右手离地后 1/4 单撑，3=单撑中段髋角最小，4=左手离地前 2 帧，5=腾空段骨盆最高，6=右手接撑后 2 帧，7=右手单撑 40%，8=下一次左手落地前 6 帧。'}
anim = {'cams': {'v0': {'p': [round(float(v), 4) for v in cam], 't': [round(float(v), 4) for v in tgt], 'f': round(fov, 2)}},
        'id': 'breaking-airflare', 'name': 'Air Flare（7 段视频多机位拟合融合，起步 + 三圈）r9', 'model': 'v3', 'fps': 120, 'count': NF,
        'source': 'airflare_r9 (r8 + load-bearing arm stacked under the shoulder: root offset + plant spots solved jointly, lean at touch-down, shrug at push-off; r21-style v3 fitter on data/af-video-r8 AF4 full + AF5/AF2 laps; phase-aligned confidence-weighted lap fusion; AF rules: straight arms/legs, COM circle, fingers out, plants along the circle)',
        'phases': phases, 'frames': fr}
import os; os.makedirs(OUTD, exist_ok=True)
s = json.dumps(anim, ensure_ascii=False, separators=(',', ':')); open(OUTD + 'breaking-airflare-r9.json', 'w').write(s)
json.dump(markers, open(OUTD + 'markers.json', 'w'), ensure_ascii=False, indent=1)
h = hashlib.sha256(open(OUTD + 'breaking-airflare-r9.json', 'rb').read()).hexdigest()
open(OUTD + 'breaking-airflare-r9.json.sha256', 'w').write(h + '  breaking-airflare-r9.json\n')
print('sha256', h, 'frames', NF, 'seconds %.3f' % ((NF - 1) / 120), 'laps 3', 'bytes', len(s.encode()))
print('phases', [(p['n'], p['f']) for p in phases]); print('markers', [(q['id'], q['frame']) for q in start], [(k, v) for k, v in m.items()])
print('cam', anim['cams'])
