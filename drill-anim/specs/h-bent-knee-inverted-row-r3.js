import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const pull = keys([
  [0, 0], [0.45, 0], [1.70, 1], [2.15, 1], [3.55, 0],
  [4.45, 0], [5.70, 1], [6.15, 1], [7.55, 0],
], duration);
const bar = { z: 0.02, height: 0.74, width: 1.14 };

import {bodyX,TH,SH,UA,FA} from './_fb3h-body.mjs';
import {gripPoseFixed} from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const grip = g => gripPoseFixed(g>0?'left':'right',[g*.210,bar.height,bar.z],[-g,0,0],[0,.228,-.97366]);
const hipFrame = {up:[0,0,-1],front:[0,1,0]};
const base=bodyX([0,0,0],hipFrame),S=base.shoulder('left'),H=base.hip('left');
const footX=.111,footZ=.681,footY=.085;
const dy=H[1]-S[1],dz=H[2]-S[2],L=Math.hypot(dy,dz)+Math.sqrt(TH**2-(footX-H[0])**2);
const [wx,wy,wz]=grip(1).wrist;
function frame(time){
 const u=pull(time),sz=-.136-.056*u;
 const low=wy-Math.sqrt(UA*UA+FA*FA-2*UA*FA*Math.cos(174*Math.PI/180)-(wx-S[0])**2-(wz+.136)**2);
 const sy=low+(.573-low)*u;
 // Intersect the shoulder-to-knee and shin circles with both soles planted.
 const d=Math.hypot(footZ-sz,footY-sy);
 const a=Math.atan2(footY-sy,footZ-sz)+Math.acos((L*L+d*d-SH*SH)/(2*L*d));
 const r=Math.atan2(dy,dz)-a;
 return {pelvis:[0,sy-S[1]*Math.cos(r)+S[2]*Math.sin(r),sz-S[2]*Math.cos(r)-S[1]*Math.sin(r)],angle:r*180/Math.PI};
}
const hand=g=>({mode:'free',frame:'world',...grip(g),pole:[g*.42,.25,.32],relax:0,elbowTwist:g*60.1});
const foot=g=>({mode:'floor',floor:.001,at:[g*footX,footZ],heading:0,pitch:0,pole:[g*footX,.85,footZ]});
const motion=build(duration,{
 pelvis:t=>frame(t).pelvis,
 hips:{...hipFrame,rot:[[[1,0,0],t=>frame(t).angle]]},
 hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
 constraints:[],solve:{vars:[],reg:{}}
},{pull});

export default {
  id: 'h-bent-knee-inverted-row-r3', revisionOf:'h-bent-knee-inverted-row',
  name: '屈膝低杠反向划船',
  nameEn: 'Bent-Knee Inverted Row',
  modelProfile: 'training-human-v2plus',
  fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 6, hubGraspHands: ['left', 'right'] },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['lats', 'scapular', 'biceps'], side: 'both', pulseTrack: 'pull', pulseBase: 0.3 },
  camera: { dir: [0.84, 0.21, -1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.20, k: 1, at: 1.86, drift: 0 },
  frame: { mode: 'fit', width: 795, cx: 512, cy: 527 },
  props: [{ type: 'pullupBar', at: [0, 0, bar.z], height: bar.height, width: bar.width }],
  keyFrames: [0, 0.45, 1.08, 1.86, 2.15, 2.87, 3.55, 4.45, 5.08, 5.86, 6.15, 7.55, 8],
  stillAt: 1.86,
  qa: {
    pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    allowContact: [],
  },
};



