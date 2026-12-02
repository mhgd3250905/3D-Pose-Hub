// node tools/home-essentials-r2/legs-check.mjs
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Quaternion, Vector3 } from 'three';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';

const rig = await createRigSampler();
const v = xyz => new Vector3().fromArray(xyz);
const round = n => +n.toFixed(4);
function footGeometry(j,side) {
  const ankle=v(j[side+'Ankle']);
  const rotation=rig.scene.getObjectByName(side+'Foot').getWorldQuaternion(new Quaternion());
  const hip=v(j[side+'Hip']), knee=v(j[side+'Knee']);
  const angle=hip.sub(knee).angleTo(ankle.clone().sub(knee))*180/Math.PI;
  const p=new Vector3();
  let sole=Infinity,forefoot=Infinity,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const local of rig.engine.footPts[side]){
    p.copy(local).applyQuaternion(rotation).add(ankle);
    sole=Math.min(sole,p.y);
    if(p.z > ankle.z+.15) forefoot=Math.min(forefoot,p.y);
    minX=Math.min(minX,p.x); maxX=Math.max(maxX,p.x);
    minZ=Math.min(minZ,p.z); maxZ=Math.max(maxZ,p.z);
  }
  return {sole,forefoot,minX,maxX,minZ,maxZ,angle,ankle};
}
async function evaluate(id) {
  const recipe=fileURLToPath(new URL('../../catalog/production/home-essentials-r2/recipes/'+id+'.json',import.meta.url));
  const {spec}=await prepareRecipe(recipe);
  assert.equal(spec.fps,30);
  const rows=[];
  for (let f=0; f<spec.fps*spec.timeline.duration; f++){
    const j=rig.sample(spec,f/spec.fps);
    assert.deepEqual([...rig.motion.getMetrics().warnings],[],'solver warnings at frame '+f);
    rows.push({f,j,left:footGeometry(j,'left'),right:footGeometry(j,'right')});
  }
  assert.equal(rows.length,240);
  return {spec,rows};
}
const skater=await evaluate('h-skater-bound');
const flights=[];
for(let bound=0;bound<4;bound++){
  const start=bound*60,from=bound%2?'left':'right',to=bound%2?'right':'left';
  const airborne=[];
  for(let k=0;k<60;k++){
    const row=skater.rows[start+k];
    if(k<=24) {
      assert(Math.abs(row[from].sole)<.0005 && row[to].sole>.08);
      assert(Math.abs(row[from].ankle.x-skater.rows[start][from].ankle.x)<.001);
    } else if(k>=36) {
      assert(Math.abs(row[to].sole)<.0005 && row[from].sole>.08);
      assert(Math.abs(row[to].ankle.x-skater.rows[start+44][to].ankle.x)<.001);
    } else {
      assert(Math.min(row.left.sole,row.right.sole)>.04);
      airborne.push(row.f);
    }
  }
  const origin=skater.rows[start+11],push=skater.rows[start+24],apex=skater.rows[start+30],land=skater.rows[start+36],sink=skater.rows[start+44];
  assert(origin[from].angle<105 && push[from].angle>143);
  assert(land[to].angle>140 && sink[to].angle<107);
  assert(Math.min(apex.left.sole,apex.right.sole)>.25);
  assert(Math.abs(sink.j.pelvis[0]-sink[to].ankle.x)<.04);
  assert(Math.abs(sink[to].ankle.x-origin[from].ankle.x)>.63);
  flights.push({from,to,airborne:[airborne[0],airborne.at(-1)],landing:land.f,apexSoleM:round(Math.min(apex.left.sole,apex.right.sole)),
    pushKneeDeg:round(push[from].angle),landingKneeDeg:round(land[to].angle),absorbedKneeDeg:round(sink[to].angle)});
}
const step=await evaluate('h-step-down-heel-tap');
const block=step.spec.props.find(p=>p.type==='wall'),[cx,,front]=block.at,[width,height,depth]=block.size;
let toeOnTap=Infinity,ankleDrift=0;
for(const row of step.rows){
  const {left:l,right:r}=row,phase=row.f%120;
  assert(Math.abs(l.sole-height)<.0001);
  assert(l.minX>cx-width/2 && l.maxX<cx+width/2 && l.minZ>front-depth && l.maxZ<front);
  assert(r.maxX<cx-width/2 && r.sole>=-.0001);
  ankleDrift=Math.max(ankleDrift,l.ankle.distanceTo(step.rows[0].left.ankle));
  assert(Math.abs(row.j.leftKnee[0]-l.ankle.x)<.035);
  if(phase>=60&&phase<=70){
    assert(Math.abs(r.sole)<.0003 && l.angle<101);
    toeOnTap=Math.min(toeOnTap,r.forefoot);
  }
  if(phase<=11||phase>=110) assert(r.sole>.18 && l.angle>163);
}
assert(ankleDrift<.0001 && toeOnTap>.045);
console.log(JSON.stringify({skater:{frames:skater.rows.length,flights},stepDown:{frames:step.rows.length,heightM:height,
  heelTapFrames:[[60,70],[180,190]],freeForefootClearanceM:round(toeOnTap),supportAnkleDriftMm:round(ankleDrift*1000),
  kneeDegrees:[round(step.rows[0].left.angle),round(step.rows[60].left.angle)]}},null,2));
