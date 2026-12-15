import original from './h-double-pigeon.js';
const s=structuredClone(original);
s.id='h-double-pigeon-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { build, keys, sg, r4, DEG } from './_home-armfix-r1.mjs';
import { footRot } from '../lib/foot-orient.mjs';
const DUR = 27, PY = 0.147, BY = 0.083, TY = 0.202;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
// stacked geometry for side A (left bottom); side B is its mirror (x -> -x, left <-> right)
const HY = PY - 0.04759, zk = (x, y, s) => -0.00453 + Math.sqrt(0.4097 ** 2 - (x - sg(s) * 0.081543) ** 2 - (y - HY) ** 2);
const KB = [0.21, BY, zk(0.21, BY, 'left')], KT = [-0.21, TY, zk(-0.21, TY, 'right')];   // bottom (left) / top (right) knee
const SD = (() => { const d = [KB[0] - KT[0], 0, KB[2] - KT[2]], l = Math.hypot(...d); return d.map(x => x / l); })();   // shin line (top knee -> bottom knee)
const AB = [KB[0] - 0.4167 * SD[0], BY, KB[2] - 0.4167 * SD[2]], AT = [KT[0] + 0.4167 * SD[0], TY, KT[2] + 0.4167 * SD[2]];
const mx = p => [-p[0], p[1], p[2]];
const FLAT = s => [sg(s) * 0.509, 0.094, 0.617], KFLAT = s => [sg(s) * 0.48, 0.42, 0.40];
// leg state per side: 'bot' | 'top' | 'flat'; A: left bot, right top. B: right bot, left top.
const POS = { A: { left: 'bot', right: 'top' }, B: { left: 'top', right: 'bot' } };
function target(s, cfg, kind) {
  if (kind === 'flat') return { A: FLAT(s), K: KFLAT(s), edge: 0 };
  const m = cfg === 'A' ? (p => p) : mx;
  return kind === 'bot' ? { A: m(AB), K: m(KB), edge: 1 } : { A: m(AT), K: m(KT), edge: 1 };
}
// switch segments (t0, side moving, from-state, to-state)
const SW = [[10.7, 'right', 'A', 'top', 'flat'], [11.4, 'left', 'A', 'bot', 'flat'], [12.1, 'right', 'B', 'flat', 'bot'], [12.8, 'left', 'B', 'flat', 'top'],
            [24.2, 'left', 'B', 'top', 'flat'], [24.9, 'right', 'B', 'bot', 'flat'], [25.6, 'left', 'A', 'flat', 'bot'], [26.3, 'right', 'A', 'flat', 'top']];
const MV = 0.7;
function leg(s, t) {
  t = ((t % DUR) + DUR) % DUR;
  let cur = target(s, 'A', POS.A[s]), lift = 0, zb = 0;
  for (const [t0, side, cfg, from, to] of SW) {
    if (side !== s || t < t0) continue;
    const f = target(s, cfg, from), g = target(s, cfg, to);
    const u = Math.min(1, (t - t0) / MV), e = ss(u);
    cur = { A: lerp(f.A, g.A, e), K: lerp(f.K, g.K, e), edge: f.edge + (g.edge - f.edge) * e };
    lift = 0.103 * Math.sin(Math.PI * e) * (u < 1 ? 1 : 0);
    zb = from === 'top' ? 0.85 * lift : (to === 'top' ? 0.85 * lift : 0);
  }
  // the hinge carries the hip joints a little; the top shin rises with it (+2 mm at full hinge) so it keeps resting on the bottom one
  const top = (t >= 12 && t < 25) ? 'left' : 'right', dy = s === top ? 0.002 * hinge(t) : 0;
  // the top leg swings out forward when it unstacks (+z bump) so the knee stays low and clear of the arms
  return { A: [cur.A[0], cur.A[1] + lift + dy, cur.A[2] + zb], K: [cur.K[0], cur.K[1] + lift + dy, cur.K[2] + zb], edge: cur.edge };
}
const HIP = s => [sg(s) * 0.081543, PY - 0.04759, -0.00453];
const pole = s => t => { const L = leg(s, t), H = HIP(s), M = lerp(H, L.A, 0.5); return r4(L.K.map((k, i) => k + 2 * (k - M[i]))); };
// flexed feet on their outer edges: left foot sole -X, right foot sole +X, toes forward and a little up
const EDGE = { left: footRot([0, 0.3, 1], [0, -1, 0], [1, 0, 0])[0], right: footRot([0, 0.3, 1], [0, -1, 0], [-1, 0, 0])[0] };
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(leg(s, t).A),
  rot: [[EDGE[s][0], t => +(EDGE[s][1] * leg(s, t).edge).toFixed(4)], [[1,0,0],t=>-42*(1-leg(s,t).edge)]], pole: pole(s), thighTwist: 0 });
// hinge per side (A 0-10, B 13-23): 0.5 settle, 0.5-3.5 tall, 3.5-5 hinge, 5-9 hold, 9-10 up (+0.5 into the switch)
const hinge = keys([[0, 0], [3.5, 0], [5.0, 1], [9.0, 1], [10.0, 0], [17.0, 0], [18.5, 1], [22.5, 1], [23.5, 0]], DUR);
const LEAN = 23, WAIST = 37;

// Raise the elbows while the knees pass underneath the hands.
const change = keys([[0,1],[.6,0],[10,0],[10.7,1],[13.5,1],[14.1,0],[23.5,0],[24.2,1]],DUR);
const hand = side => {
 const g = sg(side);
 const extend = t=>ss(hinge(t)/.72);
 const plant = t=>ss((hinge(t)-.39)/.61);
 return {mode:'free',frame:'world',
   wrist:t=>r4(lerp(lerp([g*.035,.426+.112*change(t),.235],[g*.364,.387,.43],extend(t)),[g*.408,.032,.393],plant(t))),
   finger:t=>r4(nrm(lerp([0,.83,.5],[-g*.1,0,1],extend(t)))),
   normal:t=>r4(nrm(lerp([-g,0,0],[0,-1,0],extend(t)))),
   pole:t=>r4(lerp([g*.55,.25+.31*change(t),.04],[g*.69,.42,.12],extend(t)))};
};
const P=build(DUR,{
 pelvis:[0,PY,0],hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],t=>LEAN*hinge(t)]]},
 chest:{waist:[[[1,0,0],t=>WAIST*hinge(t)]]},
 hands:{left:hand('left'),right:hand('right')},feet:{left:foot('left'),right:foot('right')}
},{stretch:t=>.35+.65*hinge(t)});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
// Distribute palm rotation over the forearm while preserving the elbow hinge.
const roll={"left":[[0,-44.2],[3,-39.6],[10,-15.1],[13,-9.6],[16,-7.2],[105,-6.9],[114,-3.6],[122,-10.3],[124,-7.8],[129,2.8],[133,6.1],[142,1.5],[150,3.2],[270,3.2],[275,1.5],[282,5.9],[284,2.8],[288,-9.5],[289,-10.3],[294,-3.6],[304,-8.1],[307,-11],[311,-19.1],[318,-40.8],[321,-44.2],[405,-44.2],[408,-39.6],[413,-21],[416,-12.8],[419,-8.5],[422,-7],[510,-6.9],[519,-3.6],[527,-10.3],[529,-7.8],[534,2.8],[538,6.1],[547,1.5],[555,3.2],[675,3.2],[680,1.5],[686,6.1],[689,2.8],[693,-9.5],[694,-10.3],[699,-3.6],[709,-8.1],[712,-11],[715,-16.6],[722,-38.2],[725,-43.8],[810,-44.2]],"right":[[0,44.2],[3,39.6],[10,15.1],[13,9.6],[16,7.2],[105,6.9],[114,3.6],[122,10.3],[124,7.8],[129,-2.8],[133,-6.1],[142,-1.5],[150,-3.2],[270,-3.2],[275,-1.5],[282,-5.9],[284,-2.8],[288,9.5],[289,10.3],[294,3.6],[304,8.1],[307,11],[311,19.1],[318,40.8],[321,44.2],[405,44.2],[408,39.6],[413,21],[416,12.8],[419,8.5],[422,7],[510,6.9],[519,3.6],[527,10.3],[529,7.8],[534,-2.8],[538,-6.1],[547,-1.5],[555,-3.2],[675,-3.2],[680,-1.5],[686,-6.1],[689,-2.8],[693,9.5],[694,10.3],[699,3.6],[709,8.1],[712,11],[715,16.6],[722,38.2],[725,43.8],[810,44.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
