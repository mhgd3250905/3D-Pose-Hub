// Keep a straight line from shoulder to ankle. Solve the slight change in
// slope as the sliders move together, preserving their 18 cm travel.
import original from './h-slider-body-saw.js';
import {plankAt,straightPlank} from './h-plank-side-step-r3.js';

const {out}=original.timeline.tracks;
const width=.185, footGap=.10, discHeight=.008;
const base=plankAt(-.012,width,footGap,discHeight);
const frames=out.map(([,p])=>{
  const target=base.ax+.18*p;
  let x=-.012+.18*p,b;
  for(let i=0;i<5;i++){
    b=plankAt(x,width,footGap,discHeight);
    x+=target-b.ax;
  }
  return b;
});
const body=t=>frames[Math.round(t*30)%frames.length];
const ankle=(t,sign)=>[body(t).ax,body(t).ay,sign*footGap];
const props=original.props.map(p=>p.type==='sliders'?{...p,offset:[-.049,0,0]}:p);
export default straightPlank(original,'h-slider-body-saw-r2',body,width,ankle,{out},props);
