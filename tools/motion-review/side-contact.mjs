// Replay measured V6 poses, using world Y as the height for the palm test.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {setup} from './surface.mjs';
import {cast} from './mesh-gap.mjs';
const {geo,bones,apply}=await setup();
const v=bones.pelvis.position.clone();
for(const file of process.argv.slice(2)){
  const data=JSON.parse(fs.readFileSync(file)),side=data.id==='deltoids-A'?'left':'right';
  const bench=data.props.find(p=>p.type==='bench');
  const boxes=[];
  if(bench){
    const {length:L,height:H,width:W}=bench;
    assert.equal(bench.yaw??0,0);
    boxes.push([0,H-.03,0,L,.06,W],[0,H-.08,0,L*.86,.04,.05]);
    for(const sign of [-1,1]){
      const x=L*.36*sign;
      boxes.push([x,(H-.1)/2+.02,0,.05,H-.1,.05],[x,.02,0,.06,.04,W+.12]);
    }
  }
  const cache=new Set(),gaps=[],ankle=[],lower=[];
  for(const f of data.frames){
    const key=JSON.stringify([f.J,f.Q]);
    if(cache.has(key))continue;
    cache.add(key);apply(f);
    const points=[],faces=[];
    let top=Infinity,bottom=Infinity;
    for(const {mesh,parts} of geo){
      const pts=[];
      for(let i=0;i<parts.length;i++){
        const k=parts[i],m=k.startsWith(side)&&/Hand|Wrist/.test(k);
        const shoe=bench&&/Shin|Foot|Toe/.test(k);
        if(!m&&!shoe&&!/spine|torso|pelvis|Hip|Thigh/.test(k))continue;
        mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
        if(shoe){
          const x=v.x-bench.at[0],z=v.z-bench.at[2];
          if(k.startsWith('right')){
            if(Math.abs(x)<bench.length/2&&Math.abs(z)<bench.width/2)top=Math.min(top,(v.y-bench.height)*1000);
          }else{
            for(const [X,Y,Z,w,h,d] of boxes){
              const sep=Math.max(Math.abs(x-X)-w/2,Math.abs(v.y-Y)-h/2,Math.abs(z-Z)-d/2);
              bottom=Math.min(bottom,sep*1000);
            }
          }
          continue;
        }
        const p={x:v.y*1000,y:v.x*1000,z:v.z*1000};
        if(m)points.push(p);else pts[i]=p;
      }
      const idx=mesh.geometry.index.array;
      for(let i=0;i<idx.length;i+=3){
        const a=pts[idx[i]],b=pts[idx[i+1]],c=pts[idx[i+2]];
        if(a&&b&&c)faces.push([a,b,c]);
      }
    }
    const gap=cast(points,faces,1).gap;
    // In the Copenhagen setup the free hand settles as the hips rise.
    // Only the extended position holds that hand still on the hip.
    if(!bench||f.f>=66&&f.f<=171)assert(gap<5);
    gaps.push(gap);
    if(bench){ankle.push(top);lower.push(bottom);}
  }
  const bounds=a=>a.length?[Math.min(...a),Math.max(...a)].map(x=>+x.toFixed(3)):null;
  console.log(data.id,cache.size,'poses, mm',bounds(gaps),bounds(ankle),bounds(lower));
  assert(gaps.every(v=>v>0&&Number.isFinite(v)));
  assert(ankle.every(v=>v>0&&v<2)&&lower.every(v=>v>2));
}
