import source from './h-band-overhead-pull-apart-r2.js';
import {arm,pOf} from './h-band-overhead-pull-apart.js';
import {build,REST,sg,r4} from './_home-armfix-r1.mjs';

// The top grip used to be more than twice shoulder width. Rotate the
// arms inwards about each shoulder only while the band is above the head.
const s=structuredClone(source);
s.id='h-band-overhead-pull-apart-r3';
s.revisionOf=source.id;
for(const side of ['left','right']){
  const shoulder=REST.shoulder(side);
  const turn=(t,key,point=false)=>{
    const a=sg(side)*13*Math.PI/180*(1-pOf(t))**2;
    const [x,y,z]=arm(t,side)[key];
    const [dx,dy]=point?shoulder:[0,0];
    return r4([dx+(x-dx)*Math.cos(a)-(y-dy)*Math.sin(a),dy+(x-dx)*Math.sin(a)+(y-dy)*Math.cos(a),z]);
  };
  Object.assign(s.pose.base.hands[side],{
    wrist:t=>turn(t,'W',true),poleUp:t=>turn(t,'pole',true),
    finger:t=>turn(t,'finger'),normal:t=>turn(t,'normal'),
  });
}
const {duration}=s.timeline;
const {base,deltas,tracks}=build(duration,s.pose.base,{pull:pOf});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
