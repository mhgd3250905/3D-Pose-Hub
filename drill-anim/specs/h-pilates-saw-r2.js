import original from './h-pilates-saw.js';
const s=structuredClone(original);
s.id='h-pilates-saw-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV, bodyX, lerp } from './_fb4a-body.mjs';

const DUR = 9.0;
const SP = 38;
const LEGR = reach(TH, SH, 173);
const ARMR = reach(UA, FA, 173);
const PY = 0.125;
const HIP_LEAN = 23; // fixed hip lean keeps hip joints stationary in world space -> 0 mm ankle drift & 0 reach clamp!

function poseAt(t) {
  const lt = t % 4.5;
  const side = t < 4.5 ? 1 : -1; // +1 = reach toward LEFT (+X) foot with RIGHT arm; -1 = reach toward RIGHT (-X) foot with LEFT arm
  let tw = 0, fld = 0;
  if (lt >= 0.3 && lt < 1.3) tw = ez((lt - 0.3) / 1.0);
  else if (lt >= 1.3 && lt < 3.1) tw = 1;
  else if (lt >= 3.1 && lt < 4.1) tw = 1 - ez((lt - 3.1) / 1.0);

  if (lt >= 1.0 && lt < 2.0) fld = ez((lt - 1.0) / 1.0);
  else if (lt >= 2.0 && lt < 2.6) fld = 1;
  else if (lt >= 2.6 && lt < 3.6) fld = 1 - ez((lt - 2.6) / 1.0);

  const yaw = side * 69 * tw;
  const hipLean = HIP_LEAN;
  const waistBend = -16 + 67 * fld;
  return { side, tw, fld, yaw, hipLean, waistBend };
}

const pelPos = [0, PY, 0];
const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], HIP_LEAN]] };
const hipsAt = () => hipsFixed;
const waistAt = t => [[[1, 0, 0], poseAt(t).waistBend], [[0, 1, 0], poseAt(t).yaw]];

// Fixed seated straddle ankles on mat top (flat heels resting calmly, toes pointing straight up)
const hipW = s => bodyX(pelPos, hipsFixed, []).hip(s);
const anklePos = s => {
  const h = hipW(s), a = sg(s) * SP * Math.PI / 180;
  return [+(h[0] + LEGR * Math.sin(a)).toFixed(5), 0.0645, +(h[2] + LEGR * Math.cos(a)).toFixed(5)];
};
const toeOuter = s => {
  const ak = anklePos(s), a = sg(s) * SP * Math.PI / 180;
  return [ak[0] + sg(s) * 0.188, 0.215, ak[2] + 0.008 * Math.cos(a)];
};

function handAt(sideName, t) {
  const p = poseAt(t);
  const X = bodyX(pelPos, hipsAt(t), waistAt(t));
  const S = X.shoulder(sideName);
  const sy = sg(sideName);
  // T-arm direction rotated with waist yaw around Y
  const tDir = nrm(rotV([sy * 0.98, 0.05, 0.16], [0, 1, 0], p.yaw));
  const isFrontReach = (p.side === 1 && sideName === 'right') || (p.side === -1 && sideName === 'left');
  const isBackArm = (p.side === 1 && sideName === 'left') || (p.side === -1 && sideName === 'right');

  let dir = tDir;
  if (isFrontReach && p.fld > 0.001) {
    const targetSide = p.side === 1 ? 'left' : 'right';
    const goal = toeOuter(targetSide);
    const rDir = nrm(sub(goal, S));
    // Arc over the shoe before reaching down along its outer edge.
    const arc = lerp(tDir, rDir, p.fld);
    arc[1]+=0.35*Math.sin(Math.PI*p.fld);
    dir = nrm(arc);
  } else if (isBackArm && p.fld > 0.001) {
    const bDir = nrm(rotV([sy * 0.15, 0.38, -0.90], [0, 1, 0], p.yaw * 0.74));
    dir = nrm(lerp(tDir, bDir, p.fld));
  }
  const W = add(S, mul(dir, ARMR));
  // Rotate the back palm continuously around its own arm.
  const normal = rotV([0,-1,0],dir,isBackArm ? -sy*144*p.fld : 0);
  const pole = add(S, add(mul(dir, .24), [0,-.23,-.06]));
  return { wrist: W.map(v => +v.toFixed(5)), finger: dir.map(v => +v.toFixed(5)), normal, pole: pole.map(v => +v.toFixed(5)) };
}

const handSide = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => handAt(s, t).wrist,
  finger: t => handAt(s, t).finger,
  normal: t => handAt(s, t).normal,
  pole: t => handAt(s, t).pole,
});

const foot = s => {
  const ak = anklePos(s);
  return {
    mode: 'free', frame: 'world',
    ankle: ak,
    rot: [[[1, 0, 0], -78], [[0, 1, 0], sg(s) * SP]],
    pole: [+(ak[0] * 0.65).toFixed(4), 0.72, +(ak[2] * 0.55).toFixed(4)],
  };
};

const P = build(DUR, {
  pelvis: pelPos,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => poseAt(t).hipLean]] },
  chest: { waist: [[[1, 0, 0], t => poseAt(t).waistBend], [[0, 1, 0], t => poseAt(t).yaw]] },
  hands: { left: handSide('left'), right: handSide('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { saw: t => poseAt(t).fld });

s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
// Distribute palm rotation over the forearm while preserving the elbow hinge.
const roll={"left":[[0,66.5],[20,66.7],[31,70.9],[33,69],[36,60.6],[39,46.7],[49,-15.4],[53,-36.7],[55,-44.7],[57,-50.3],[60,-53.5],[78,-53.5],[80,-52],[82,-47.8],[84,-41],[87,-26.8],[96,28.6],[100,49.9],[102,58],[104,63.8],[107,67.8],[116,66.4],[152,67.2],[167,76],[185,91.9],[193,93.9],[213,94],[220,93],[226,90],[238,74.6],[246,68.6],[254,66.7],[270,66.5]],"right":[[0,-66.5],[14,-66.8],[21,-68.6],[38,-80.6],[48,-90.7],[59,-94],[80,-93.9],[88,-91.9],[93,-88],[105,-72.6],[115,-67.2],[153,-66.5],[167,-70.3],[170,-64.1],[173,-51.9],[176,-35.2],[184,15.4],[188,36.7],[190,44.7],[192,50.3],[195,53.5],[213,53.5],[215,52],[217,47.8],[219,41],[222,26.8],[231,-28.6],[234,-45.2],[237,-58],[240,-65.8],[242,-67.8],[250,-66.4],[270,-66.5]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
