// Full original tracks, CPU-skinned palm/forearm witnesses and hand/shoe surfaces.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare, applySample, installLayers} from './rig.mjs';
import {variants as entryPoints, createDriver} from './variants.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const corrected=args.includes('--r3')?'r3':'r2';
const includeCorrected=args.includes('--r2') || args.includes('--r3');
const [output, afFile] = args.filter(arg=>!['--r2','--r3'].includes(arg));
if (!output) throw Error('Usage: node motion-contact.mjs <report.json> [pinned-af-track.json] [--r2|--r3]');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const af = afFile ? fs.readFileSync(afFile) : execFileSync('git',
  ['show','1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json'],
  {cwd:here,maxBuffer:8*1024*1024});
if (sha(af) !== '5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351') throw Error('AF track mismatch');
const flare = fs.readFileSync(path.join(here, '../v5/runtime/anim/flare-arm8legs-v3r3.json'));
const rad2deg = THREE.MathUtils.radToDeg;
const round = v => +v.toFixed(4);
const sideNames = ['left', 'right'];
const v = new THREE.Vector3();
const vertex = (point, out = new THREE.Vector3()) =>
  point.mesh.getVertexPosition(point.i, out).applyMatrix4(point.mesh.matrixWorld);
const read = rel => fs.readFileSync(path.join(here, rel));

async function load(variant) {
  const key=variant==='v3r3'?'bare':variant, config=entryPoints[key];
  const data = read(config.model);
  const {scene} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  const rig = prepare(scene);
  const driver=await createDriver(key,THREE,scene,p=>JSON.parse(read(p)));
  const layers=config.layers?await installLayers(rig,scene):[];
  return {rig,driver,layers,sha256:sha(data),hands:sideNames.map((s,i)=>landmarks(rig,s,i===0?1:-1))};
}

function landmarks(rig, side, sign) {
  const wrist = rig.bones[side+'Hand'].getWorldPosition(new THREE.Vector3());
  const hand = [], forearm = [], shoe = [];
  for (const mesh of rig.meshes) {
    if (!['skin', 'shoe'].includes(mesh.material.name)) continue;
    for (let i=0;i<mesh.geometry.attributes.position.count;i++) {
      const point = {mesh,i};
      vertex(point, v);
      if (sign*v.x <= 0) continue;
      if (mesh.material.name === 'shoe') {shoe.push(point);continue;}
      const dx = (v.x-wrist.x)*sign;
      if (dx < -0.035 || Math.abs(v.y-wrist.y)>0.085 || Math.abs(v.z-wrist.z)>0.09) continue;
      point.rest = v.clone();
      if (dx>=0) hand.push(point);
      else forearm.push(point);
    }
  }
  const nearest = (points, target) => points.reduce((best,p) =>
    p.rest.distanceToSquared(target) < best.rest.distanceToSquared(target) ? p : best);
  const palm = [];
  for (const dx of [0.028, 0.074]) for (const dz of [-0.018,0,0.018]) {
    const target = wrist.clone().add(new THREE.Vector3(dx*sign, 0, dz));
    // Actual ventral vertex in a 7 mm disk around each rest-space landmark.
    const nearby = hand.filter(p=>Math.hypot(p.rest.x-target.x,p.rest.z-target.z)<0.007);
    if (!nearby.length) throw Error(side+' palm landmark missing');
    palm.push(nearby.reduce((best,p)=>p.rest.y<best.rest.y ? p : best));
  }
  const ring = [-1,1].map(d=>nearest(forearm, wrist.clone().add(new THREE.Vector3(-0.014*sign,0,d*0.028))));
  if (!shoe.length || ring[0].i===ring[1].i || new Set(palm.map(p=>p.i)).size!==6) throw Error('invalid witnesses');
  // Re-use single-weight rigid groups. A vertex is evaluated in full whenever
  // it has multiple weights, a corrective delta or any non-unit rigid weight.
  function group(points) {
    const dynamic=[], rigid=new Map();
    for (const p of points) {
      const g=p.mesh.geometry, w=g.attributes.skinWeight, idx=g.attributes.skinIndex;
      const components=[0,1,2,3].map(k=>w.getComponent(p.i,k));
      const k=components.indexOf(1);
      const hasDelta=(g.morphAttributes.position??[]).some(a=>a.getX(p.i)!==0 || a.getY(p.i)!==0 || a.getZ(p.i)!==0);
      if(k<0 || components.filter(x=>x!==0).length!==1 || hasDelta) {dynamic.push(p); continue;}
      const bone=p.mesh.skeleton.bones[idx.getComponent(p.i,k)];
      if (!rigid.has(bone)) rigid.set(bone,[]);
      rigid.get(bone).push(bone.worldToLocal(vertex(p)));
    }
    return {dynamic,rigid,points};
  }
  return {sign,side,palm,ring,hand:group(hand),shoe:group(shoe),counts:{hand:hand.length,shoe:shoe.length}};
}

function minimumY(group, verify) {
  let y=Infinity;
  for(const [bone,points] of group.rigid) {
    const m=bone.matrixWorld.elements;
    for(const p of points) y=Math.min(y,m[1]*p.x+m[5]*p.y+m[9]*p.z+m[13]);
  }
  for(const p of group.dynamic) y=Math.min(y,vertex(p,v).y);
  if (verify) {
    let direct=Infinity;
    for(const p of group.points) direct=Math.min(direct,vertex(p,v).y);
    if (Math.abs(direct-y)>0.00001) throw Error('Cached and direct floor probes disagree');
  }
  return y;
}

function observe(rig, lm, verify) {
  const p=lm.palm.map(w=>vertex(w));
  const long=p[3].clone().sub(p[0]).add(p[4].clone().sub(p[1])).add(p[5].clone().sub(p[2]));
  const wide=p[2].clone().sub(p[0]).add(p[5].clone().sub(p[3]));
  const normal=long.cross(wide).normalize().multiplyScalar(lm.sign); // rest points ventrally
  const tilt=rad2deg(normal.angleTo(new THREE.Vector3(0,-1,0)));
  const handQ=rig.bones[lm.side+'Hand'].getWorldQuaternion(new THREE.Quaternion());
  const forearmQ=rig.bones[lm.side+'Forearm'].getWorldQuaternion(new THREE.Quaternion());
  const ring=vertex(lm.ring[1]).sub(vertex(lm.ring[0])).applyQuaternion(forearmQ.clone().invert());
  if(Math.hypot(ring.y,ring.z)<1e-6) throw Error('collapsed wrist witness');
  return {tilt, normalInHand:normal.applyQuaternion(handQ.clone().invert()),
    roll:rad2deg(Math.atan2(-ring.y,ring.z))*lm.sign,
    wristQ:forearmQ.invert().multiply(handQ), palmMin:Math.min(...p.map(x=>x.y))*1000,
    palmMax:Math.max(...p.map(x=>x.y))*1000,
    handMin:minimumY(lm.hand,verify)*1000, shoeMin:minimumY(lm.shoe,verify)*1000};
}

function classify(frames, i, side) {
  const current=!!frames[i].lock[side];
  if(i>0 && current!==!!frames[i-1].lock[side]) return current?'touchdown':'release';
  if(!current) return 'unloaded';
  return frames[i].lock[1-side] ? 'doubleSupport':'singleSupport';
}

function statistics(records) {
  const result={n:records.length};
  if (!records.length) return result;
  const summary=(key,wantMin=false)=>{
    const valid=records.filter(r=>Number.isFinite(r[key])).sort((a,b)=>a[key]-b[key]);
    if (!valid.length) return null;
    const worst=valid[wantMin?0:valid.length-1];
    return {worst:round(worst[key]),frame:worst.frame,side:worst.side,
      p50:round(valid[Math.floor((valid.length-1)*0.5)][key]),
      p95:round(valid[Math.floor((valid.length-1)*0.95)][key])};
  };
  for(const k of ['tilt','palmMin','palmMax','wristInputStep','rollStep','excessRoll','localSurfaceStep']) result[k]=summary(k);
  result.handLowestMm=summary('handMin',true);
  result.shoeLowestMm=summary('shoeMin',true);
  result.framesWithPalmFlipped=records.filter(r=>r.tilt>=90).length;
  result.framesWithAllPalmWitnessesOver10mm=records.filter(r=>r.palmMin>10).length;
  result.framesWithHandBelowMinus5mm=records.filter(r=>r.handMin < -5).length;
  result.framesWithShoeBelowMinus5mm=records.filter(r=>r.shoeMin < -5).length;
  result.framesWithExcessRollOver15deg=records.filter(r=>r.excessRoll>15).length;
  return result;
}

const variants={};
globalThis.window={}; globalThis.location={search:''};
for(const variant of includeCorrected?['v3r3','layers','candidate',corrected]:['v3r3','candidate']) variants[variant]=await load(variant);
const report={units:'mm, degrees; ground plane y = 0; n counts frame-side observations',
  groundReference:{worldY:0,visibleFloorDiscY:-0.001,transparentRenderHidesDisc:true,
    source:'758cacf7 tools/airflare-r2-v34/page/move-airflare.js; tools/v5/runtime/fx.js shadowVS',
    description:'The root is directly under the scene and pelvis takes track.p. The shadow shader projects onto world Y=0 before adding a 1.4/2.6 mm depth bias. Disks, ripples and screen-space outline are not physical contact surfaces.'},
  models:Object.fromEntries(Object.entries(variants).map(([n,m])=>[n,{
    sha256:m.sha256,landmarks:m.hands.map(h=>({side:h.side,...h.counts,
      palm:h.palm.map(p=>p.rest.toArray()),wristBand:h.ring.map(p=>p.rest.toArray())}))}])),
  rulesSha256:sha(read('assets/coach-v4-candidate.rules.json')),
  runtimeSha256:sha(read('candidate-runtime.mjs')),
  upperLimbDriveScale:JSON.parse(read('assets/coach-v4-candidate.rules.json')).upperLimbDriveScale,
  method:'All rendered hand vertices distal to each wrist, all shoe vertices, six ventral palm landmarks. Palm direction uses their cross product. Wrist skin roll uses two opposite wrist-band vertices in forearm coordinates. Per-frame excess roll = positive part of absolute skin roll step minus the input hand-relative-to-forearm quaternion step. Motion input is preserved. Legacy AF layers only affect pants; hands and shoes are identical with or without those layers.',
  tracks:{}};
if(includeCorrected){
  const {runtime,rules}=entryPoints[corrected];
  report[corrected]={rulesSha256:sha(read(rules)),runtimeSha256:sha(read(runtime)),
    crotchfixR7Sha256:sha(read('reference/crotchfix.js')),crotchfixV31Sha256:sha(read('reference/crotchfix-v31.js'))};
}
const crossModelDeltas=(tested,baseline)=>{
  const deltas={};
  for(const key of ['tilt','palmMin','palmMax','handMin','shoeMin','rollStep','localSurfaceStep']){
    const rows=tested.map((r,i)=>({frame:r.frame,side:r.side,delta:r[key]-baseline[i][key]})).filter(r=>Number.isFinite(r.delta));
    const peak=rows.reduce((a,b)=>Math.abs(a.delta)>Math.abs(b.delta)?a:b);
    deltas[key]={...peak,delta:round(peak.delta)};
  }
  return deltas;
};
for(const [id,bytes] of [['AF-r9f',af],['Flare',flare]]) {
  const {frames,fps}=JSON.parse(bytes);
  if(frames.some(f=>!Array.isArray(f.lock)||f.lock.length!==2)) throw Error(id+' lacks contact flags');
  const results={};
  const raw={};
  for(const [variant,model] of Object.entries(variants)) {
    const records=[], previous=[null,null];
    for(const [i,sample] of frames.entries()){
      applySample(model.rig,sample);
      model.driver?.update({discontinuity:i===0});
      for(const layer of model.layers){layer.update();if(layer.stats.err)throw Error(layer.stats.err);}
      for(const [side,lm] of model.hands.entries()) {
        const o=observe(model.rig,lm,[0,5,37,122,144,165,193,536].includes(i)), old=previous[side];
        const r={frame:i,side:lm.side,group:classify(frames,i,side),locked:!!sample.lock[side],
          tilt:o.tilt,palmMin:o.palmMin,palmMax:o.palmMax,handMin:o.handMin,shoeMin:o.shoeMin};
        if(old){
          r.wristInputStep=rad2deg(old.wristQ.angleTo(o.wristQ));
          r.localSurfaceStep=rad2deg(old.normalInHand.angleTo(o.normalInHand));
          r.rollStep=Math.abs(((o.roll-old.roll+540)%360)-180);
          r.excessRoll=Math.max(0,r.rollStep-r.wristInputStep);
        }
        records.push(r); previous[side]=o;
      }
    }
    raw[variant]=records;
    results[variant]=Object.fromEntries(['all','locked','singleSupport','doubleSupport','touchdown','release','unloaded'].map(group=>
      [group,statistics(records.filter(r=>group==='all' || (group==='locked'?r.locked:r.group===group)))]));
  }
  const track={sha256:sha(bytes),fps,frames:frames.length,results,largestCandidateMinusBaselineDelta:crossModelDeltas(raw.candidate,raw.v3r3)};
  if(includeCorrected){
    track['largest'+corrected.toUpperCase()+'MinusProductionDelta']=crossModelDeltas(raw[corrected],raw.layers);
    track.newLoadedHandBelowMinus5mm=raw[corrected].flatMap((r,i)=>{
      const reference=raw.layers[i];
      return r.locked && r.handMin < -5 && reference.handMin >= -5
        ? [{frame:r.frame,side:r.side,phase:r.group,approvedMm:round(reference.handMin),[corrected+'Mm']:round(r.handMin)}]
        : [];
    });
    track.witnessFrames=Object.fromEntries(Object.entries(raw).map(([model,rows])=>[
      model,rows.filter(r=> id==='AF-r9f' ? r.side==='right' && [165,536].includes(r.frame) : r.side==='left' && r.frame===5)
        .map(r=>Object.fromEntries(Object.entries(r).map(([key,value])=>[key,typeof value==='number'?round(value):value])))
    ]));
  }
  report.tracks[id]=track;
}
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(Object.entries(report.tracks).map(([id,t])=>id+': '+t.frames+' frames').join(', '));
