import source from './h-db-press-lfx1.js';
import { REST, UA, FA, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, cross } from './_fb3h-body.mjs';

const s = structuredClone(source);
s.id = 'h-db-press-r2';
s.revisionOf = source.id;
const t = s.timeline.tracks;
s.pose.base.pelvis = [0,.956,.004];
delete t.kn1y;
delete s.pose.deltas.kn1y;
for (const [side,start] of [['left',0],['right',12]]) {
  const g=sg(side), sh=REST.shoulder(side);
  s.pose.base.feet[side]={mode:'free',frame:'world',ankle:[g*.11,.084,.035],rot:[[[1,0,0],0]],pole:[g*.13,.5,.9]};
  // Carry the grip orientation through the forearm.
  const az=79*DEG, angle=179*DEG;
  Object.assign(s.pose.base.hands[side],{upperArmTwist:0,elbowTwist:g*273.1});
  const up=[0,g,0], y=[g*Math.sin(angle),0,Math.cos(angle)], lateral=cross(up,y);
  const tilt=g*15.8*DEG;
  const x=add(mul(up,Math.cos(tilt)),mul(lateral,Math.sin(tilt))), z=cross(x,y);
  const hand=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
  const finger=hand([g*.98253144,.05483374,.17783482]);
  const normal=hand([g*.06068526,-.99777448,-.02762938]);
  s.pose.deltas[side+'roll']={hands:{[side]:{upperArmTwist:1}}};
  t[side+'roll']=[];
  for (const [i,[time,p]] of t.press.entries()) {
    t[side+'roll'].push([time,-g*(104.5-17.8*(1-p)),'linear']);
    const a=(112-106*p)*DEG;
    const upper=[g*Math.sin(a)*Math.sin(az),Math.cos(a),Math.sin(a)*Math.cos(az)];
    const shoulder=sh;
    const elbow=add(shoulder,mul(upper,UA)), wrist=add(elbow,[-g*FA*Math.sin(4*DEG),FA*Math.cos(4*DEG),0]);
    const pole=sub(sub(mul(elbow,3),shoulder),wrist);
    [...wrist,...finger,...normal,...pole].forEach((v,j)=>{t['k'+(start+j)][i][1]=v;});
  }
}
export default s;
