import old from './h-push-up-shoulder-tap.js';
import {build,DEG} from '../lib/home-anim.mjs';
import {TH,SH,UA,FA,bodyX,reach,sub,add,mul,lerp,slerpV,win,rotV} from './_fb4a-body.mjs';

const hips=tilt=>({up:[1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest=bodyX([0,0,0],hips(0)), S=rest.shoulder('right'), H=rest.hip('right');
const back=Math.hypot(H[0]-S[0],H[1]-S[1]);
const offset=Math.atan2(S[1]-H[1],S[0]-H[0])/DEG;
const wy=.02978,wz=.208,az=.224;
const span=back+Math.sqrt(reach(TH,SH,175)**2-(az-H[2])**2);
const down=t=>win(t%4,.20,1.15)-win(t%4,1.35,2.20);
const tap=t=>win(t%4,2.40,2.965)-win(t%4,3.24,3.85);

// Intersect the arm and trunk reach circles. Rotate the ankles over
// stationary toe pads as the elbows flex, then rise before each tap.
function position(t){
  const d=down(t), pitch=56+25*d, q=pitch*DEG;
  const ax=-1.179-.1457756*Math.cos(q)+.0640207653*Math.sin(q);
  const ay=.02036+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  const arm=Math.sqrt(reach(UA,FA,175-89*d)**2-(wz-S[2])**2);
  const r=Math.hypot(ax,ay-wy);
  const u=(r*r+arm*arm-span*span)/(2*r),v=Math.sqrt(arm*arm-u*u);
  const sx=(ax*u+(ay-wy)*v)/r,sy=wy+((ay-wy)*u-ax*v)/r;
  const tilt=Math.atan2(sy-ay,sx-ax)/DEG-offset;
  const pelvis=sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('right'));
  const data={pelvis,tilt,pitch,ax,ay,d};
  for(const [side,sign] of [['left',-1],['right',1]]) {
    const a=(t<4)===(side==='left')?tap(t):0;
    const shoulder=[sx,sy,sign*S[2]],ground=[0,wy,sign*wz];
    // Guide the palm to the front of the opposite deltoid. Interpolate
    // arm direction and elbow angle separately so lift-off stays smooth.
    const target=[sx+.061,sy-.10425,-sign*.093];
    const start=sub(ground,shoulder),end=sub(target,shoulder);
    const alpha=Math.acos((UA*UA+FA*FA-Math.hypot(...end)**2)/(2*UA*FA))/DEG;
    const wrist=a===0?ground:add(shoulder,mul(slerpV(start,end,a),reach(UA,FA,lerp(175,alpha,a)-23*Math.sin(a*Math.PI))));
    // Keep the bent forearm beneath the chest while the hand travels across.
    const pole=add(shoulder,[-.5+.41*a,-.4*a,sign*.38*(1-a)]);
    const spin=v=>rotV(rotV(rotV(v,[1,0,0],sign*180*a),[0,1,0],sign*70*a),[0,0,1],48*a*a);
    const finger=spin([1,sign===1?-.004:0,sign*.12*(1-a)]),normal=spin([0,-1,0]);
    data[side]={wrist,pole,finger,normal,twist:-sign*(30+29*d+20*a-95*a*a+3*Math.sin(2*Math.PI*a))};
  }
  return data;
}
const frames=Array.from({length:240},(_,i)=>position(i/30));
const at=t=>frames[Math.round(t*30)%240];
const hand=side=>{
  const field=k=>t=>at(t)[side][k];
  return {mode:'free',frame:'world',wrist:field('wrist'),finger:field('finger'),
    normal:field('normal'),pole:field('pole'),elbowTwist:field('twist'),relax:0};
};
const foot=sign=>({mode:'free',frame:'world',ankle:t=>[at(t).ax,at(t).ay,sign*az],
  rot:[[[1,0,0],t=>at(t).pitch],[[0,1,0],90]],pole:[-.78,-.4,sign*.16]});
const motion=build(8,{
  pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
  hands:{left:hand('left'),right:hand('right')},feet:{left:foot(-1),right:foot(1)},
  constraints:[],solve:{vars:[],reg:{}},
},{down,tapL:t=>t<4?tap(t):0,tapR:t=>t>=4?tap(t):0,pad:t=>-at(t).pitch});
export default {...old,id:'h-push-up-shoulder-tap-r3',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration:8,tracks:motion.tracks},
  v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,userAccepted:false,releaseEligible:false};
