// V5 action adapter for the rolled towel in h-towel-isometric-deadlift-r2.
// One fixed-length half per hand. The slack bends outward, away from the
// shins. Release the ends at floor level instead of stretching them uphill.
export function installTowel(){
  const props=window.__props;
  const bands=props.list.filter(o=>o.userData.band);
  if(bands.length!==9)throw Error('Expected a foot strip and two four-part towel ends');
  const point=side=>({bone:side+'Hand',offset:[side==='left'?.09564:-.09564,-.02992,-.006]});
  const length=.3274, link=length/3;
  return t=>{
    const phase=Math.min(t,6-t);
    const catchUp=(1-Math.cos(Math.PI*Math.min(1,Math.max(0,(phase-1.25)/.22))))/2;
    const spans=[];
    for(const [side,g,base] of [['left',1,1],['right',-1,5]]){
      const grip=props.pt(point(side));
      const A=grip.clone().set(g*.21,.018,.075);
      const B=grip.clone().set(g*.244,.018,.210).lerp(grip,catchUp);
      const ray=B.clone().sub(A),d=ray.length();
      const axis=ray.normalize();
      // At rest all three links lie flat. At full extension they align.
      const out=ray.clone().set(g*ray.z,0,-g*ray.x).normalize();
      const along=(d-link)/2;
      const bend=Math.sqrt(Math.max(0,link*link-along*along));
      const C=A.clone().addScaledVector(axis,along).addScaledVector(out,bend);
      const D=B.clone().addScaledVector(axis,-along).addScaledVector(out,bend);
      const end=p=>B.clone().addScaledVector(out,-g*p).lerp(
        props.pt({...point(side),offset:[g*.09564,-.02992,-.006+p]}).sub(grip).add(B),catchUp);
      const parts=[[A,C],[C,D],[D,B],[end(.044),end(-.052)]];
      for(const [i,[a,b]] of parts.entries()){
        const o=bands[base+i],u=b.clone().sub(a).normalize();
        const from=a.clone().addScaledVector(u,i===1||i===2?-.003:0);
        const to=b.clone().addScaledVector(u,i<2?.003:0);
        Object.assign(o.userData.spec,{from:from.toArray(),to:to.toArray()});
        props.place(o);
      }
      spans.push(parts.map(pair=>pair.map(v=>v.toArray())));
    }
    return spans;
  };
}
