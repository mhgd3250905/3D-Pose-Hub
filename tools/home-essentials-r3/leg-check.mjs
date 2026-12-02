// From the checkout root: node tools/home-essentials-r3/leg-check.mjs
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Vector3, Quaternion } from 'three';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';

const rig=await createRigSampler();
const sides=['left','right'];
const v=xyz=>new Vector3().fromArray(xyz);
const mm=n=>+(n*1000).toFixed(2);
function sampleFoot(j,side) {
  const ankle=v(j[side+'Ankle']), knee=v(j[side+'Knee']);
  const angle=v(j[side+'Hip']).sub(knee).angleTo(ankle.clone().sub(knee))*180/Math.PI;
  const rotation=rig.scene.getObjectByName(side+'Foot').getWorldQuaternion(new Quaternion());
  let sole=Infinity, forefoot=Infinity;
  const point=new Vector3();
  for (const local of rig.engine.footPts[side]) {
    const y=point.copy(local).applyQuaternion(rotation).y+ankle.y;
    sole=Math.min(sole,y);
    if (local.z>.15) forefoot=Math.min(forefoot,y);
  }
  return {ankle,knee:angle,sole,forefoot};
}
async function cycle(id) {
  const path=fileURLToPath(new URL('../../catalog/production/home-essentials-r3/recipes/'+id+'.json',import.meta.url));
  const {spec}=await prepareRecipe(path);
  assert.equal(spec.fps,30);
  const rows=[];
  for(let f=0;f<=spec.timeline.duration*spec.fps;f++){
    const j=rig.sample(spec,f/spec.fps);
    assert.deepEqual([...rig.motion.getMetrics().warnings],[],id+' at '+f);
    rows.push({f,j,left:sampleFoot(j,'left'),right:sampleFoot(j,'right')});
  }
  for(const k of Object.keys(rows[0].j))
    assert(v(rows[0].j[k]).distanceTo(v(rows.at(-1).j[k]))<.0001,'loop seam at '+k);
  return {rows:rows.slice(0,-1),spec};
}
function checkStep(rows,side,start,end,surface,travel,clearance) {
  const planted=side==='left'?'right':'left';
  const a=rows[start], b=rows[end];
  assert(Math.abs(b[side].ankle.x-a[side].ankle.x-travel)<.0003);
  for(let f=start;f<=end;f++){
    assert(rows[f][planted].ankle.distanceTo(a[planted].ankle)<.0003,'support ankle drift at '+f);
    assert(Math.abs(rows[f][planted].sole-surface)<.0003,'support shoe clearance at '+f);
    if(f>start && f<end) assert(rows[f][side].sole>surface+.0003,'moving shoe still grounded at '+f);
  }
  assert(Math.abs(b[side].sole-surface)<.0003);
  assert(Math.abs(rows[(start+end)/2][side].sole-surface-clearance)<.0003);
}
const bridge=await cycle('h-hamstring-bridge-walkout');
const mat=bridge.spec.props.find(p=>p.type==='mat'), surface=mat.at[1];
const starts=[35,56,77,98,132,153,174,195];
for(const [i,f] of starts.entries()) checkStep(bridge.rows,i%2?'left':'right',f,f+16,surface,i<4?.11:-.11,.05);
const lifted=bridge.rows.slice(30,219);
const heights=lifted.map(r=>r.j.pelvis[1]);
const drift=Math.max(...heights)-Math.min(...heights);
const raised=heights[0]-bridge.rows[0].j.pelvis[1];
assert(drift<.0002 && raised>.145);
for(const r of lifted) {
  assert(Math.abs(r.j.leftHip[1]-r.j.rightHip[1])<.0002);
  assert(Math.abs(Math.min(r.left.sole,r.right.sole)-surface)<.0003);
  for(const limb of sides){
    assert(r[limb].forefoot-r[limb].sole>.035);
    assert(v(r.j[limb+'Palm']).distanceTo(v(lifted[0].j[limb+'Palm']))<.0003);
  }
}
assert(bridge.rows[119].left.knee>140 && bridge.rows[30].left.knee<100);
for(const s of sides) {
  assert(Math.abs(bridge.rows[119][s].ankle.x-bridge.rows[30][s].ankle.x-.22)<.0003);
  assert(bridge.rows[215][s].ankle.distanceTo(bridge.rows[30][s].ankle)<.0003);
}
const walk=await cycle('h-lateral-squat-walk');
const sideOrder=['right','left','right','left','left','right','left','right'];
let minimumStance=Infinity,minimumKnee=Infinity,maximumKnee=-Infinity;
for(const [i,side] of sideOrder.entries()) {
  const f=12+i*30, planted=side==='left'?'right':'left';
  checkStep(walk.rows,side,f,f+12,0,i<4?-.18:.18,.055);
  for(let k=f;k<=f+12;k++)
    assert(Math.abs(walk.rows[k].j.pelvis[0]-walk.rows[k][planted].ankle.x)<.025);
}
for(const row of walk.rows) {
  assert(Math.abs(Math.min(row.left.sole,row.right.sole))<.0003,'lost both feet at '+row.f);
  minimumStance=Math.min(minimumStance,row.left.ankle.x-row.right.ankle.x);
  for(const side of sides){
    minimumKnee=Math.min(minimumKnee,row[side].knee);maximumKnee=Math.max(maximumKnee,row[side].knee);
  }
}
assert(minimumStance>.245 && minimumKnee>85 && maximumKnee<130);
assert(Math.abs(walk.rows[119].j.pelvis[0]+.36)<.001);
console.log(JSON.stringify({
  bridgeWalkout:{fps:30,frames:bridge.rows.length,firstSwing:'right',swingPeaks:starts.map(n=>n+8),
    singleStepMm:110,totalHeelTravelOutMm:220,clearanceMm:50,hipRiseMm:mm(raised),walkingHipHeightDriftMm:mm(drift),
    kneeDegrees:[bridge.rows[30].left.knee,bridge.rows[119].left.knee].map(n=>+n.toFixed(1))},
  lateralWalk:{fps:30,frames:walk.rows.length,stepOrder:sideOrder,singleStepMm:180,outwardPelvisTravelMm:360,
    minimumStanceMm:mm(minimumStance),kneeDegrees:[minimumKnee,maximumKnee].map(n=>+n.toFixed(1))},
},null,2));
