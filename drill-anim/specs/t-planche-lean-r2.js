// Move the straight plank forward by rolling around stationary toe pads.
// The static hold uses the very same endpoint, without a second solve.
import source from './t-planche-lean.js';
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,sub,add,reach,TH,SH,UA,FA} from './_fb4a-body.mjs';

const Z=[0,0,1], X=[1,0,0], Y=[0,1,0];
const shift=[0,-.01,.02], waist=[[Z,3]];
const hips=a=>({up:[-1,0,0],front:[0,-1,0],rot:[[Z,a]]});
const body=bodyX([0,0,0],hips(0),waist);
const S=add(body.shoulder('left'),body.dirUp(shift)), H=body.hip('left');
const [dx,dy]=sub(H,S);
const wx=-.03,wy=.02978,wz=.20,az=.10;
const length=Math.hypot(dx,dy)+Math.sqrt(reach(TH,SH,176)**2-(az-H[2])**2);
const arm=Math.sqrt(reach(UA,FA,176.5)**2-(wz-S[2])**2);
const roll=a=>[.1457756*Math.cos(a)-.06402077*Math.sin(a),
                .07568+.1457756*Math.sin(a)+.06402077*Math.cos(a)];
const start=51, end=90;
const [rx,ry]=roll(start*DEG);
const pivot=wx+Math.sqrt(length**2-(wy+arm-ry)**2)-rx;

export function plancheSupport(fixed) {
  const lean=fixed ? ()=>1 : keys([[0,0],[.6,0],[2.2,1],[6.4,1]],8);
  function position(t) {
    const pitch=start+(end-start)*lean(t);
    const [x,y]=roll(pitch*DEG),ax=x+pivot;
    // Intersection of the arm and body reach circles in the sagittal plane.
    const a=ax-wx,b=y-wy,d=Math.hypot(a,b);
    const u=(arm**2+d**2-length**2)/(2*d),v=Math.sqrt(arm**2-u**2);
    const shoulder=[wx+(u*a-v*b)/d,wy+(u*b+v*a)/d,S[2]];
    const tilt=(Math.atan2(y-shoulder[1],ax-shoulder[0])-Math.atan2(dy,dx))/DEG;
    const frame=bodyX([0,0,0],hips(tilt),waist);
    const pelvis=sub(shoulder,add(frame.shoulder('left'),frame.dirUp(shift)));
    return {ax,y,pitch,tilt,pelvis};
  }
  const hands={},feet={};
  for(const [side,g] of [['left',1],['right',-1]]) {
    hands[side]={
      mode:'free',frame:'world',wrist:[wx,wy,g*wz],relax:0,
      finger:[-.45,g===1 ? 0 : -.005,g],normal:[0,-1,0],pole:[.42,.29,g*.39],elbowTwist:-17*g,
    };
    feet[side]={
      mode:'free',frame:'world',ankle:t=>[position(t).ax,position(t).y,g*az],
      pole:[.77,-.32,g*.09],rot:[[X,t=>position(t).pitch],[Y,-90]],
    };
  }
  const motion=build(8,{
    pelvis:t=>position(t).pelvis,hips:hips(t=>position(t).tilt),
    chest:{waist},shoulders:{shift},hands,feet,
    constraints:[],solve:{vars:[],reg:{}},
  },{lean,tip:t=>54-position(t).pitch});
  return {
    alignBendPlanes:true,solveShoulders:true,breath:0,
    timeline:{duration:8,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
    v6:{forefoot:{left:'tip',right:'tip'}},
    props:[{type:'mat',at:[.55,0,0],size:[1.83,.8,.006]}],
    reviewed:false,releaseEligible:false,
  };
}
export default {
  ...source,...plancheSupport(false),id:'t-planche-lean-r2',revisionOf:source.id,
};
