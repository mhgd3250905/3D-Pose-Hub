import old from './h-forearm-plank-hip-twist.js';
import {forearmBase,forearmSpec} from './h-forearm-plank-r2.js';
import {reach,TH,SH} from './_fb4a-body.mjs';
import {DEG} from '../lib/home-anim.mjs';

const turn = t => Math.sign(Math.sin(t*Math.PI/3))*old.timeline.tracks.twist[Math.round(t*30)%180][1];
function dip(t) {
  const u=turn(t),roll=43*u;
  const b=forearmBase(66,0,roll,.06);
  for(const [side,sign] of [['left',1],['right',-1]]){
    const foot=b[side],h=b.X.hip(side);
    const r=roll*.52,rad=r*DEG;
    const az=sign*.06+.168*Math.sin(rad);
    // Shoe edge traces the mat as the forefoot rolls about the toe pad.
    const ay=-.00060+foot.ankle[1]*Math.cos(rad)+.055*Math.abs(Math.sin(rad));
    const ax=h[0]+Math.sqrt(reach(TH,SH,176)**2-(ay-h[1])**2-(az-h[2])**2);
    Object.assign(foot,{ankle:[ax,ay,az],roll:r,
      pole:[.84,-.38,sign*.065-.52*Math.sin(roll*DEG)]});
  }
  return b;
}
export default forearmSpec(old,'h-forearm-plank-hip-twist-r2',dip,{twist:old.timeline.tracks.twist});
