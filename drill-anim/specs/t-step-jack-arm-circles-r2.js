// With V6 feet the original 14 degree toe-down pitch consumes the entire
// 50 mm ankle lift. Keep each step and arm track, but clear the passing toe.
import original from './t-step-jack-arm-circles.js';
const s=structuredClone(original);
s.id='t-step-jack-arm-circles-r2';
for(const [key,side] of [['k24','left'],['k28','right']]){
  if(s.pose.deltas[key].feet?.[side]?.rot?.[1]?.[1]!==1)throw Error('Unexpected step pitch channel');
  for(const row of s.timeline.tracks[key])row[1]*=.5;
}
// Finish four full backward turns. The old 7.7 s cutoff put the last
// wrist back at the start before it finished sweeping behind the torso.
const rad=Math.PI/180;
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(v,a)=>v.map(x=>x*a);
const sub=(a,b)=>add(a,mul(b,-1)),dot=(a,b)=>a.reduce((r,v,i)=>r+v*b[i],0);
const unit=a=>mul(a,1/Math.hypot(...a));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const project=(a,d)=>unit(sub(a,mul(d,dot(a,d))));
const mix=(a,b,v)=>add(mul(a,1-v),mul(b,v));
function rotation(a,d,t){
  return add(add(mul(a,Math.cos(t)),mul(cross(d,a),Math.sin(t))),mul(d,dot(a,d)*(1-Math.cos(t))));
}
function ramp(v){
  const u=Math.max(0,Math.min(1,v));
  return u*u*(3-2*u);
}
function phase(t){
  const r=.36, span=7.6;
  const u=Math.min(span,Math.max(0,t-8));
  const z=u<r ? u*u/(2*r) : u>span-r ? span-r-(span-u)**2/(2*r) : u-r/2;
  return 8*Math.PI*z/(span-r);
}
// Roll in the arm's own frame, around the direction of each solved segment.
// Keep the palm and elbow planes turning together across the phase boundary.
function roll(rest,dir,target,previous){
  const axis=cross(rest,dir);
  const neutral=rotation([0,-1,0],unit(axis),Math.acos(dot(rest,dir)));
  const a=project(neutral,dir), b=project(target,dir);
  const t=Math.atan2(dot(cross(a,b),dir),dot(a,b))/rad;
  return t+360*Math.round((previous-t)/360);
}
const T=s.timeline.tracks;
for(const [side,sign,offset] of [['left',1,3],['right',-1,12]]){
  const hand=s.pose.base.hands[side];
  const channels=['elbowTwist','upperArmTwist','px','py','pz'].map((key,index)=>{
    const k=side+'_'+key;
    const val=index<2?{[key]:1}:{poleUp:[0,1,2].map(i=>i===index-2?1:0)};
    s.pose.deltas[k]={hands:{[side]:val}};
    return T[k]=[];
  });
  const basePole=hand.poleUp;
  hand.poleUp=[0,0,0];
  hand.elbowTwist=hand.upperArmTwist=0;
  const xyz=(n,i)=>[0,1,2].map(j=>T['k'+(offset+n+j)][i][1]);
  const write=(n,i,v)=>v.forEach((a,j)=>{T['k'+(offset+n+j)][i][1]=a;});
  const S=[sign*.1879,1.3702,-.0042], lateral=[sign,0,0];
  const A=[sign*Math.cos(20*rad),0,Math.sin(20*rad)], down=[0,-1,0];
  const start=xyz(3,0), transverse=mul(cross(A,down),-sign);
  let fore=0,upper=0;
  for(const [i,[t]] of T.k3.entries()){
    const w=ramp((t-7.4)/.84)*ramp((15.96-t)/.75);
    const amp=ramp((t-8)/.38)*ramp((15.96-t)/.38);
    let pole=basePole;
    if(t>=7.4){
      const theta=phase(t);
      const sweep=add(mul(down,Math.cos(theta)),mul(transverse,Math.sin(theta)));
      const circle=add(mul(A,Math.cos(76*rad)),mul(sweep,Math.sin(76*rad)));
      const d=t<8 ? unit(xyz(3,i)) : unit(mix(start,circle,amp));
      // Near the horizontal jack position projecting lateral onto the
      // arm plane swaps sides. Turn from the authored palm until arms hang.
      const normal=t<8 ? rotation(project(xyz(6,i),d),d,-sign*Math.PI*w)
        : rotation(project(lateral,d),d,sign*Math.PI*(1-w));
      write(0,i,add(S,mul(d,.481)));
      write(3,i,d);
      write(6,i,normal);
      const upPalm=rotation(normal,d,sign*w*85*rad);
      const forePalm=rotation(normal,d,sign*w*15*rad);
      pole=mix(basePole,add(S,mul(cross(d,upPalm),sign)),w);
      const plane=project(sub(pole,S),d);
      const along=(.2567805323**2-.2280465039**2+.481**2)/(.962);
      const elbow=add(mul(d,along),mul(plane,Math.sqrt(.2567805323**2-along**2)));
      const arm=unit(elbow), lower=unit(sub(mul(d,.481),elbow));
      const fade=r=>r+(360*Math.round(r/360)-r)*(1-w);
      fore=fade(roll(unit([sign*.9961,-.054,.0702]),lower,forePalm,fore));
      upper=fade(roll(unit([sign*.9941,-.0716,-.0811]),arm,upPalm,upper));
    }
    // Whole turns are equivalent. Hold through the loop seam, never tween
    // backwards through four turns from the final key to the first key.
    [fore,upper,...pole].forEach((v,k)=>channels[k].push([t,v,i===479?'hold':'linear']));
  }
}
export default s;
