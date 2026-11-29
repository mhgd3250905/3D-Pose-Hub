// Re-evaluate only the published descriptor's orientation (no IK or renderer).
// The tracks used here have no solver-controlled body/waist angle at these frames.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

const {requests,rest} = JSON.parse(fs.readFileSync(0,'utf8'));
const here=path.dirname(fileURLToPath(import.meta.url));
const pelvis=rest.pelvis, torso=rest.torso;
const refs=new Map();
const results=[];
function gitFile(commit,file) {
  return execFileSync('git',['show',commit+':'+file],{cwd:here,encoding:'utf8',maxBuffer:16*1024*1024});
}
function moduleUrl(commit,file) {
  const key=commit+':'+file;
  if(refs.has(key)) return refs.get(key);
  const text=gitFile(commit,file).replace(/(\bfrom\s+)(['"])(\.[^'"]+)\2/g,
    (_,prefix,quote,relative)=>prefix+quote+moduleUrl(commit,path.posix.join(path.posix.dirname(file),relative))+quote);
  const url='data:text/javascript;base64,'+Buffer.from(text).toString('base64');
  refs.set(key,url);
  return url;
}
for(const req of requests) {
  const {spec,renderCommit,frame,fps,actionId}=req;
  if(!/^[0-9a-f]{40}$/.test(renderCommit) || !spec.path.startsWith('drill-anim/specs/')) throw Error('Unexpected descriptor source');
  const raw=gitFile(renderCommit,spec.path);
  if(createHash('sha256').update(raw.replaceAll('\r\n','\n')).digest('hex')!==spec.sha256) throw Error(actionId+' incorrect recipe hash');
  const {default:descriptor}=await import(moduleUrl(renderCommit,spec.path));
  const globals={window:{__toonT:THREE},structuredClone};
  vm.runInNewContext(gitFile(renderCommit,'drill-anim/page/engine.js'),globals);
  const engine=globals.window.__drill;
  engine.R={pelvis,waist:pelvis.map((x,i)=>x+(torso[i]-x)*0.30)};
  const params=engine.sample(descriptor.timeline,frame/fps);
  const pose=engine.blend(descriptor.pose.base,descriptor.pose.deltas,params);
  // hip orientation comes from the recorded input. A solved hip variable is
  // therefore allowed; solved b/c variables would preclude this reconstruction.
  const vars=(pose.solve?.vars??[]);
  if(vars.some(v=>/^[bc][0-9]+$/.test(typeof v==='string'?v:v.name))) throw Error(actionId+' body angle requires archived solver state');
  const body=engine.body(pose,{});
  const readQ = xs => new THREE.Quaternion().fromArray(xs).normalize();
  const pelvisQ=readQ(req.pelvisQ), torsoQ=readQ(req.torsoQ);
  // D.chest is a rotation about world axes. Retain the actual archived hip
  // orientation rather than recalculating any solver adjustment to the hip.
  const bodyQ=body.qB.clone().multiply(body.qP.clone().invert()).multiply(pelvisQ);
  const predictedTorso=body.qUpper.clone().multiply(body.qB.clone().invert()).multiply(bodyQ);
  if(predictedTorso.angleTo(torsoQ)>1e-5) throw Error(actionId+' reconstructed torso rotation differs from the archive');
  results.push({actionId,frame,bodyQ:bodyQ.toArray(),upperQResidualRad:predictedTorso.angleTo(torsoQ),vars});
}
process.stdout.write(JSON.stringify(results));
