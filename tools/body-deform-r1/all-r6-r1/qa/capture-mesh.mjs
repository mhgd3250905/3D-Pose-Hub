// CPU capture of archived poses against the actual V5 and R6 body assets.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

const [repoArg, jobsFile, output] = process.argv.slice(2);
if (!output) throw Error('Usage: node capture-mesh.mjs <Pose-Hub checkout> <jobs.json> <output dir>');
const repo = path.resolve(repoArg);
const body = path.join(repo, 'tools/body-deform-r1');
const requireFromRepo = createRequire(path.join(repo, 'package.json'));
const three = path.dirname(path.dirname(requireFromRepo.resolve('three')));
const fetchModule = rel => import(pathToFileURL(path.join(repo, rel)).href);
const THREE = await import(pathToFileURL(path.join(three, 'build/three.module.js')).href);
const {GLTFLoader} = await import(pathToFileURL(path.join(three, 'examples/jsm/loaders/GLTFLoader.js')).href);
const {MeshoptDecoder} = await import(pathToFileURL(path.join(three, 'examples/jsm/libs/meshopt_decoder.module.js')).href);
const {prepare, applySample, captureJoints, installLayers, primaryJointNames} = await fetchModule('tools/body-deform-r1/rig.mjs');
const {createDriver} = await fetchModule('tools/body-deform-r1/variants.mjs');
const {installWristFix} = await fetchModule('tools/v5/runtime/wristfix-r2.js');
const {applyCrotchFixV5} = await fetchModule('tools/v5/runtime/crotchfix-v5-r1.js');
const r6Model = 'tools/body-deform-r1/af-dev-r6-r2/assets/af-r5-coach-palm.glb';
const v5Model = 'tools/v5/runtime/model/coach-v3r3-wristfix.glb';
const afModel = 'tools/body-deform-r1/model/coach-v3r3.glb';
const r6Hash = '3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file));
const json = value => JSON.stringify(value) + '\n';
const sideNames = ['left', 'right'];
globalThis.window = {};
globalThis.location = {search: ''};
if (THREE.REVISION !== '170') throw Error('Expected Three.js 0.170.0');

function makePoints(mesh, offset, boneNames) {
  const g = mesh.geometry;
  const n = g.attributes.position.count;
  const inputs = new Float64Array(3*n), weights = new Float32Array(4*n), joints = new Uint16Array(4*n);
  const skinIndices = new Uint16Array(4*n), v = new THREE.Vector3();
  const matrices = mesh.skeleton.bones.map(() => new THREE.Matrix4());
  const getSkinMatrices = () => {
    for (const [i, m] of matrices.entries()) m.copy(mesh.skeleton.bones[i].matrixWorld)
      .multiply(mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix);
    return new THREE.Matrix4().multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse).elements;
  };
  for (let i=0; i<n; i++) {
    v.fromBufferAttribute(g.attributes.position,i).toArray(inputs,3*i);
    for (let j=0; j<4; j++) {
      const k=4*i+j, index=g.attributes.skinIndex.getComponent(i,j);
      if (!mesh.skeleton.bones[index]) throw Error('Unset skin joint');
      weights[k]=g.attributes.skinWeight.getComponent(i,j);
      skinIndices[k]=index;
      joints[k]=boneNames.indexOf(mesh.skeleton.bones[index].name);
    }
  }
  let outer=getSkinMatrices();
  function point(i, into, pi=0) {
    const h=i*3, a=inputs[h], b=inputs[h+1], c=inputs[h+2];
    let x=0, y=0, z=0;
    for (let k=i*4; k<i*4+4; k++) {
      const w=weights[k];
      if (w===0) continue;
      const m=matrices[skinIndices[k]].elements;
      x += w*(m[0]*a+m[4]*b+m[8]*c+m[12]);
      y += w*(m[1]*a+m[5]*b+m[9]*c+m[13]);
      z += w*(m[2]*a+m[6]*b+m[10]*c+m[14]);
    }
    into[pi]=outer[0]*x+outer[4]*y+outer[8]*z+outer[12];
    into[pi+1]=outer[1]*x+outer[5]*y+outer[9]*z+outer[13];
    into[pi+2]=outer[2]*x+outer[6]*y+outer[10]*z+outer[14];
    return into;
  }
  function refresh(updateGeometry) {
    outer=getSkinMatrices();
    if (updateGeometry) for (let i=0; i<n; i++) v.fromBufferAttribute(g.attributes.position,i).toArray(inputs,3*i);
  }
  function validate(i) {
    const exact=mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).toArray();
    const computed=point(i,new Float64Array(3));
    if (exact.some((value,j)=>Math.abs(value-computed[j])>2e-7)) throw Error(`CPU mesh probe mismatch at ${mesh.name} ${i}`);
  }
  return {mesh, n, offset, weights, joints, point, refresh, validate};
}

function witnesses(parts, rig, side, sign) {
  const wrist=rig.bones[side+'Hand'].getWorldPosition(new THREE.Vector3());
  const hand=[], forearm=[], shoe=[];
  for (const part of parts) if (['skin','shoe'].includes(part.mesh.material.name)) {
    for (let i=0; i<part.n; i++) {
      const rest=new THREE.Vector3().fromArray(part.point(i,new Float64Array(3)));
      if (sign*rest.x<=0) continue;
      if (part.mesh.material.name==='shoe') {shoe.push({part,i,rest}); continue;}
      const distance=sign*(rest.x-wrist.x);
      if (distance<-.035 || Math.abs(rest.y-wrist.y)>.085 || Math.abs(rest.z-wrist.z)>.09) continue;
      (distance>=0?hand:forearm).push({part,i,rest});
    }
  }
  const palm=[];
  for (const x of [.028,.074]) for (const z of [-.018,0,.018]) {
    const nearby=hand.filter(p=>Math.hypot(p.rest.x-wrist.x-x*sign,p.rest.z-wrist.z-z)<.007);
    if (!nearby.length) throw Error('Missing palm landmark for '+side);
    palm.push(nearby.reduce((a,b)=>a.rest.y<b.rest.y?a:b));
  }
  const ring=[-1,1].map(d=>{
    const aim=wrist.clone().add(new THREE.Vector3(-.014*sign,0,d*.028));
    return forearm.reduce((a,b)=>a.rest.distanceToSquared(aim)<b.rest.distanceToSquared(aim)?a:b);
  });
  if (new Set(palm).size!==6 || ring[0]===ring[1] || !shoe.length) throw Error('Invalid contact witnesses');
  const v=new Float64Array(3);
  const at=p=>new THREE.Vector3().fromArray(p.part.point(p.i,v));
  const readMin=list=>list.reduce((min,p)=>Math.min(min,p.part.point(p.i,v)[1]),Infinity);
  return {
    ids:{palm:palm.map(p=>p.part.offset+p.i), wrist:ring.map(p=>p.part.offset+p.i), handVertices:hand.length, shoeVertices:shoe.length},
    observe(floor) {
      const pp=palm.map(at);
      const along=pp[3].clone().sub(pp[0]).add(pp[4].clone().sub(pp[1])).add(pp[5].clone().sub(pp[2]));
      const across=pp[2].clone().sub(pp[0]).add(pp[5].clone().sub(pp[3]));
      const normal=along.cross(across).normalize().multiplyScalar(sign);
      if (normal.lengthSq()<.99) throw Error('Degenerate palm: '+side);
      const wristBone=rig.bones[side+'Hand'], fore=rig.bones[side+'Forearm'];
      const F=fore.getWorldQuaternion(new THREE.Quaternion());
      const bracket=at(ring[1]).sub(at(ring[0])).applyQuaternion(F.clone().invert());
      const tiltDeg=THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(-normal.y,-1,1)));
      const padMinMm=1000*(Math.min(...pp.map(p=>p.y))-floor);
      // A conservative bounding band excludes only vertices that cannot
      // reach the ground. Include lows far into the negative half-plane.
      const handMinMm=wristBone.getWorldPosition(new THREE.Vector3()).y<=floor+.32 ? 1000*(readMin(hand)-floor) : null;
      const shoeMinMm=rig.bones[side+'Foot'].getWorldPosition(new THREE.Vector3()).y<=floor+.32 ? 1000*(readMin(shoe)-floor) : null;
      return {tiltDeg,padMinMm,handMinMm,shoeMinMm,rollDeg:sign*THREE.MathUtils.radToDeg(Math.atan2(-bracket.y,bracket.z)),wristQ:wristBone.quaternion.clone()};
    },
  };
}

async function load(model, {patch, afLayers=false, wristFix=false, candidate=false}={}) {
  const input=fs.readFileSync(path.join(repo,model));
  if (candidate && sha(input)!==r6Hash) throw Error('R6 model fingerprint changed');
  const {scene:root}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
    input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength),'');
  const scene=new THREE.Scene(); scene.add(root);
  const rig=prepare(root);
  if (wristFix) {
    for (const side of sideNames) for (const name of Object.keys(rig.bones).filter(n=>n.startsWith(side+'ForearmTwist') || n.startsWith(side+'WristBend'))) {
      const b=rig.bones[name];
      if (b.parent!==rig.bones[side+'Forearm']) rig.bones[side+'Forearm'].attach(b);
      b.quaternion.identity();
    }
  }
  if (patch) {
    const bytes=fs.readFileSync(path.join(repo,patch.path));
    if (patch.sha256 && sha(bytes)!==patch.sha256) throw Error('V5 crotch patch fingerprint changed');
    applyCrotchFixV5({root,patch:JSON.parse(bytes)});
  }
  const layers=afLayers ? await installLayers(rig,scene) : [];
  root.updateMatrixWorld(true);
  const names=Object.keys(rig.bones), helpers=names.filter(n=>!primaryJointNames.includes(n)).map(n=>rig.bones[n]);
  const parts=[];
  let count=0;
  for (const mesh of rig.meshes) {
    const part=makePoints(mesh,count,names);
    parts.push(part);
    count+=part.n;
  }
  const hands=sideNames.map((side,i)=>witnesses(parts,rig,side,i===0?1:-1));
  const mode={afLayers,wristFix,candidate,patch:patch?.path??null};
  const template={sha256:sha(input), model, mode, rest:captureJoints(rig),bones:names,
    meshes:parts.map(p=>({material:p.mesh.material.name,offset:p.offset,size:p.n})),
    witnesses:hands.map(h=>h.ids)};
  const helpersFloat=new Float32Array(10);
  const originalPose = Object.values(rig.bones).map(bone=>[bone,bone.position.clone(),bone.quaternion.clone(),bone.scale.clone()]);
  function vertices() {
    const out=new Float32Array(3*count);
    for (const part of parts) for (let j=0; j<part.n; j++) part.point(j,out,(part.offset+j)*3);
    return out;
  }
  const rest=vertices();
  return {
    template,rig,hands,parts,rest,vertices,
    async start() {
      for (const [bone,position,rotation,scale] of originalPose) {
        bone.position.copy(position); bone.quaternion.copy(rotation); bone.scale.copy(scale);
      }
      root.updateMatrixWorld(true);
      const driver = candidate ? await createDriver('palm',THREE,root,file=>read(path.join(body,file))) : null;
      const wrist = wristFix ? installWristFix({bones:rig.bones,renderer:{render(){}}}) : null;
      for (const layer of layers) layer.gate?.(false);
      return (sample, frame, doLayers) => {
        applySample(rig,sample);
        driver?.update({discontinuity:frame===0});
        wrist?.update();
        if (candidate) for (const bone of helpers) {
          bone.position.toArray(helpersFloat); bone.quaternion.toArray(helpersFloat,3); bone.scale.toArray(helpersFloat,7);
          bone.position.fromArray(helpersFloat); bone.quaternion.fromArray(helpersFloat,3); bone.scale.fromArray(helpersFloat,7);
        }
        root.updateMatrixWorld(true);
        if (doLayers) for (const layer of layers) {
          layer.update();
          if (layer.stats.err) throw Error(layer.stats.err);
        }
        for (const p of parts) p.refresh(doLayers && p.mesh===rig.pants);
      };
    },
  };
}

function pickFrames(frames, af) {
  const selected=new Set([0,Math.floor((frames.length-1)/2),frames.length-1]);
  if (af) for (const f of [122,178,290,348,368,403,426,528,550]) if (f<frames.length) selected.add(f);
  for (const joints of [['leftThigh','rightThigh'],['leftShin','rightShin'],['leftHand','rightHand'],['leftUpperArm','rightUpperArm']]) {
    const magnitude = f=>Math.max(...joints.map(n=>1-Math.abs(f.q[n][3])));
    selected.add(frames.reduce((i,f,j)=>magnitude(f)>magnitude(frames[i])?j:i,0));
  }
  return selected;
}

function note(stats,name,value,frame,side,extra={}) {
  if (!(stats[name]?.value>=value)) stats[name]={value,frame,side,...extra};
}

function sampleMesh(actor, dir, name, frame, geo) {
  const file=`${name}-${frame}.f32`;
  const vertices=actor.vertices();
  fs.writeFileSync(path.join(dir,file),Buffer.from(vertices.buffer),{flag:'wx'});
  geo[name]={file,joints:captureJoints(actor.rig)};
  return vertices;
}

function staticPart(actor, folder, key) {
  const dir=path.join(folder,key);
  if (fs.existsSync(dir)) return;
  fs.mkdirSync(dir);
  const dump=(name,value)=>fs.writeFileSync(path.join(dir,name),ArrayBuffer.isView(value)?Buffer.from(value.buffer):json(value),{flag:'wx'});
  const faces=[],weights=new Float32Array(actor.rest.length/3*4),joints=new Uint16Array(weights.length);
  for (const p of actor.parts) {
    const index=p.mesh.geometry.index;
    if (!index || index.count%3) throw Error('Missing triangle indices');
    for (const i of index.array) faces.push(i+p.offset);
    weights.set(p.weights,p.offset*4); joints.set(p.joints,p.offset*4);
  }
  dump('rest.f32',actor.rest);dump('faces.i32',Int32Array.from(faces));dump('weights.f32',weights);
  dump('joints.u16',joints);dump('mesh.json',actor.template);
}

const jobs=read(jobsFile);
const cache=new Map();
fs.mkdirSync(output,{recursive:true});
fs.mkdirSync(path.join(output,'meshes'),{recursive:true});
const candidateOff=await load(r6Model,{candidate:true});
const candidateOn=await load(r6Model,{candidate:true,afLayers:true});
for (const job of jobs) {
  const {id,source}=job;
  const dir=path.join(output,id);
  if (fs.existsSync(path.join(dir,'capture.json'))) continue;
  const af=id==='breaking-airflare';
  const model=af?afModel:v5Model;
  const patch=job.patch;
  const mode=af?'af-original':patch?path.basename(patch.path).replace('.weights.json',''):'v5-original';
  if (!cache.has(mode)) cache.set(mode,await load(model,{afLayers:af,wristFix:!af,patch}));
  const baseline=cache.get(mode), candidate=af?candidateOn:candidateOff;
  if (job.approvedModelSha256 && baseline.template.sha256!==job.approvedModelSha256) throw Error(`${id} approved model fingerprint changed`);
  const bytes=fs.readFileSync(source), track=JSON.parse(bytes);
  if (!Number.isInteger(track.fps) || track.id!==id || !Array.isArray(track.frames) || track.frames.length===0 ||
      (job.sourceSha256 && job.sourceSha256!==sha(bytes))) throw Error(`${id} track identity or fingerprint mismatch`);
  const floor=job.floorY??0;
  const selected=pickFrames(track.frames,af);
  const candidateKey=af?'r6-af-layers':'r6-off';
  for (const [actor,key] of [[candidate,candidateKey],[baseline,mode]]) staticPart(actor,path.join(output,'meshes'),key);
  fs.mkdirSync(dir,{recursive:true});
  const basePose=await baseline.start(), r6Pose=await candidate.start();
  const compareLayers=job.compareLayers && !af;
  if (compareLayers) staticPart(candidateOn,path.join(output,'meshes'),'r6-af-layers');
  const r6WithLayers=compareLayers ? await candidateOn.start() : null;
  const latest=[null,null], geo=[], stats={}, contact={supportCandidates:0,authoredSupportFrames:0,flips:0,excessRoll:0,newHandPenetration:0,newShoePenetration:0};
  for (const [i,sample] of track.frames.entries()) {
    basePose(sample,i,af); r6Pose(sample,i,af);
    for (const [j,side] of sideNames.entries()) {
      const base=baseline.hands[j].observe(floor), now=candidate.hands[j].observe(floor), last=latest[j];
      const authored=typeof sample.lock?.[j]==='boolean';
      const loaded=authored ? sample.lock[j] : base.padMinMm<=15 && base.padMinMm>=-35 && base.tiltDeg<55;
      const nonNative=(job.specialHands??[]).includes(side);
      if (!nonNative && loaded) {
        contact.supportCandidates++; if (authored) contact.authoredSupportFrames++;
        if (now.tiltDeg>=90) contact.flips++;
        note(stats,'tiltDeg',now.tiltDeg,i,side,{approvedDeg:base.tiltDeg});
        if (last) {
          const delta=Math.abs(((now.rollDeg-last.rollDeg+540)%360)-180);
          const excess=Math.max(0,delta-THREE.MathUtils.radToDeg(last.wristQ.angleTo(now.wristQ)));
          if (excess>15) contact.excessRoll++;
          note(stats,'excessRollDeg',excess,i,side);
        }
        if (now.handMinMm!==null && now.handMinMm < -5 && !(base.handMinMm < -5)) contact.newHandPenetration++;
      }
      if (now.shoeMinMm!==null && now.shoeMinMm < -5 && !(base.shoeMinMm < -5)) contact.newShoePenetration++;
      if (!nonNative && now.handMinMm!==null) note(stats,'handFloorDepthMm',-now.handMinMm,i,side,{approvedDepthMm:base.handMinMm===null?null:-base.handMinMm});
      if (now.shoeMinMm!==null) note(stats,'shoeFloorDepthMm',-now.shoeMinMm,i,side,{approvedDepthMm:base.shoeMinMm===null?null:-base.shoeMinMm});
      latest[j]=now;
    }
    if (r6WithLayers) r6WithLayers(sample,i,true);
    if (selected.has(i)) {
      const group={frame:i};
      if (i===0) for (const actor of [baseline,candidate]) for (const p of actor.parts) p.validate(Math.round((p.n-1)/2));
      sampleMesh(baseline,dir,'approved',i,group); sampleMesh(candidate,dir,'candidate',i,group);
      if (r6WithLayers) sampleMesh(candidateOn,dir,'candidateWithAfLayers',i,group);
      geo.push(group);
    }
  }
  fs.writeFileSync(path.join(dir,'capture.json'),json({id,sourceSha256:sha(bytes), frames:track.frames.length, fps:track.fps,
    floorY:floor, contactAssumption:af?'track lock flags':'approved ground-near palm geometry; load is not archived',
    baselineKey:mode, candidateKey, specialHands:job.specialHands??[], sourceLimitations:job.sourceLimitations??[],
    contact:{...contact,extrema:stats}, approvedModelSha256:baseline.template.sha256, candidateModelSha256:candidate.template.sha256,
    geometry:geo}),{flag:'wx'});
  console.log(JSON.stringify({id,frames:track.frames.length,geometry:geo.length,...contact}));
}
