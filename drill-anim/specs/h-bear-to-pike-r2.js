import old from './h-bear-to-pike.js';
import {bearAt,bearMotion} from './h-bear-plank-r5.js';
import {DEG} from '../lib/home-anim.mjs';
import {sampleTrack} from './_draft-native8-r1.mjs';
import {bodyX,reach,sub,TH,SH,UA,FA,lerp} from './_fb4a-body.mjs';

const start=bearAt(0,.137),wy=.02978;
const {duration,tracks:{pike}}=old.timeline;
const hips=d=>({up:[1,0,0],front:[0,-1,0],rot:[[[0,0,1],d]]});
const rest=bodyX([0,0,0],hips(0)),S=rest.shoulder('right'),H=rest.hip('right');
const arm=Math.sqrt(reach(UA,FA,175)**2-(S[2]-.208)**2);
const back=Math.hypot(S[0]-H[0],S[1]-H[1]),offset=Math.atan2(S[1]-H[1],S[0]-H[0]);
const stance=bodyX(start.pelvis,hips(start.tilt)).hip('right');
const initial=Math.acos((TH*TH+SH*SH-((stance[0]-start.ax)**2+(stance[1]-start.ay)**2))/(2*TH*SH))/DEG;
function pose(t){
  const d=sampleTrack(pike,duration,t),pitch=lerp(start.pitch,24,d*(2-d)),q=pitch*DEG;
  const ax=-.845-.1457756*Math.cos(q)+.0640207653*Math.sin(q);
  const ay=.02068+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  const leg=reach(TH,SH,lerp(initial,175,d)),span=arm+back,r=Math.hypot(ax,ay-wy);
  // At full extension the line from hands to hips passes through the shoulders.
  const end=Math.atan2(ay-wy,ax)-Math.acos((r*r+span*span-leg*leg)/(2*r*span));
  const a=lerp(Math.PI/2,end,d),sx=arm*Math.cos(a),sy=wy+arm*Math.sin(a);
  const dx=sx-ax,dy=sy-ay,L=Math.hypot(dx,dy);
  const u=(L*L+back*back-leg*leg)/(2*L),v=Math.sqrt(back*back-u*u);
  const tilt=(Math.atan2(dy,dx)-Math.atan2(v,u)-offset)/DEG;
  const pelvis=sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('right'));
  return {pelvis,tilt,pitch,ax,ay,sx,sy,kx:0,ky:-.15,twist:31.35+3*d+2.15*Math.sin(d*Math.PI)};
}
export default bearMotion(old,'h-bear-to-pike-r2',{pike},pose);
