import * as THREE from 'three';
import {createCapture,visibleMeshes,compareMesh,recordMax} from '/round4/audit/vertex-internals.mjs';
import {loadActor,bindTrack,loadAirFlare} from '../../round3/playback.mjs';
import {applySample,captureJoints,primaryJointNames} from '../../rig.mjs';
import {createDriver} from '../../variants.mjs';
import {installCompact,loadCompactTrack} from '../compact.mjs';

function matrixComparison(a,b,bones) {
  const result={main:0,helpers:0,mainTranslationMm:0,helperTranslationMm:0};
  for (const n of bones) {
    const x=a.rig.bones[n].matrixWorld.elements,y=b.rig.bones[n].matrixWorld.elements;
    const max=Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
    const mm=1000*Math.hypot(x[12]-y[12],x[13]-y[13],x[14]-y[14]);
    if (!Number.isFinite(max+mm)) throw Error('Nonfinite bone '+n);
    const field=primaryJointNames.includes(n)?'main':'helpers';
    const dist=field==='main'?'mainTranslationMm':'helperTranslationMm';
    result[field]=Math.max(max,result[field]);result[dist]=Math.max(mm,result[dist]);
  }
  return result;
}

async function actors(capture,track) {
  const {renderer}=capture, cam=track.cams.v0;
  const camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  const ref=await loadActor('palm',renderer,camera);
  const next=await loadActor('palm',renderer,camera,{baked:true});
  await installCompact(next,renderer);
  const bones=Object.keys(ref.rig.bones);
  if (bones.length!==86 || bones.some(n=>!next.rig.bones[n]) ||
      ref.layers.length!==2 || next.layers.length!==2 || next.driver) throw Error('Incorrect R4/A rig or correction wiring.');
  return {ref,next,camera,bones};
}

// Return the actual corrected position before hardware skinning. This is then
// skinned using the same Three.js CPU entry point as the frozen regional audit.
function bindProbe(actor) {
  const mesh=actor.rig.pants;
  const material=mesh.material;
  const original=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer) {
    original.call(this,shader,renderer);
    const needle='#include <skinning_vertex>';
    if ((shader.vertexShader.split(needle).length-1)!==1) throw Error('Cannot identify the bind-space skinning input.');
    const marked=shader.vertexShader.replace(needle,'vec3 auditBindPosition=transformed;\n'+needle);
    const end=marked.lastIndexOf('}');
    shader.vertexShader=marked.slice(0,end)+'\n gl_Position=vec4(auditBindPosition,1.0);\n'+marked.slice(end);
  };
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'/audit-bind';
  material.needsUpdate=true;
  actor.scene.traverse(obj=>{
    if (obj.isMesh && obj!==mesh) obj.visible=false;
  });
  const records=visibleMeshes(actor);
  if (records.size!==1 || !records.has(mesh)) throw Error('Pants-only audit visibility error.');
  return records;
}

async function postSkinned(actor,records,mode,index) {
  const mesh=actor.rig.pants,captured=records.get(mesh).output,n=captured.length/4;
  const geom=mesh.geometry,previous=geom.attributes.position;
  const bind=new Float32Array(n*3),world=new Float32Array(135136*3);
  for(let i=0;i<n;i++) {
    if(captured[4*i+3]!==1) throw Error('Did not capture bind-space position.');
    for(let j=0;j<3;j++)bind[3*i+j]=captured[4*i+j];
  }
  // CPU mesh skinning reads BufferAttribute.getX/Y/Z. Never upload this temporary attribute.
  geom.attributes.position=new THREE.BufferAttribute(bind,3);
  const v=new THREE.Vector3();
  try {
    let offset=0;
    for(const part of actor.rig.meshes) {
      const count=part.geometry.getAttribute('position').count;
      for(let i=0;i<count;i++)
        part.getVertexPosition(i,v).applyMatrix4(part.matrixWorld).toArray(world,3*(offset+i));
      offset+=count;
    }
    if(offset*3!==world.length)throw Error('Incomplete body geometry.');
  } finally {geom.attributes.position=previous;}
  const response=await fetch('/capture/'+mode+'/'+index,{method:'POST',body:world});
  if (!response.ok) throw Error('Mesh capture HTTP '+response.status);
}

export async function check({suite,count,seed=0}) {
  const cap=createCapture(), af=await loadAirFlare();
  const {camera,ref,next,bones}=await actors(cap,af);
  const matrices=[],frames=[],views={},maximum={maxMm:null},joints=[];
  let sources,ls,ns,clip;
  if (suite==='af') {
    const x=bindTrack(ref,af),y=await loadCompactTrack(next,af);
    const left=visibleMeshes(ref),right=visibleMeshes(next);
    ls=[...left.values()];ns=[...right.values()];
    if (ls.length!==22 || ls.length!==ns.length) throw Error('Unexpected visible mesh inventory.');
    clip=af.frames.length;
    for(let f=0;f<Math.min(count??clip,clip);f++) {
      x.advance(f);y.advance(f);
      cap.frame(ref,left,camera);cap.frame(next,right,camera);
      const current={maxMm:null};
      for(let i=0;i<ls.length;i++) {
        let comparison;
        try { comparison=compareMesh(ls[i],ns[i],camera,f,views,null,0); }
        catch(error) {
          const a=ls[i].output,b=ns[i].output;
          for(let j=0;j<a.length;j++) if(!Number.isFinite(a[j]+b[j]) || (j%4===3 && (a[j]===0 || b[j]===0))) {
            const k=j-j%4;
            const mesh=next.rig.pants, index=k/4, attributes={};
            for(const n of ['position','skinIndex','skinWeight','aV31L','aV31R']) {
              const attr=mesh.geometry.getAttribute(n);
              if(attr)attributes[n]=Array.from({length:attr.itemSize},(_,c)=>attr.getComponent(index,c));
            }
            throw Error(error.message+' vertex='+k/4+' r4='+[...a.slice(k,k+4)]+' A='+[...b.slice(k,k+4)]+
                        ' attributes='+JSON.stringify(attributes)+' layers='+JSON.stringify(next.layers.map(l=>l.stats)));
          }
          throw error;
        }
        const {mm,vertex}=comparison;
        recordMax(current,mm,f,ls[i].label,vertex);recordMax(maximum,mm,f,ls[i].label,vertex);
      }
      frames.push(current);matrices.push(matrixComparison(ref,next,bones));
      if ((f+1)%100===0) console.info('AF compact '+(f+1)+'/'+clip+' max '+maximum.maxMm);
    }
    sources=y.manifest;
  } else {
    if (!['original','holdout'].includes(suite)) throw Error('Unknown static suite.');
    const file=suite==='original'?'motion-samples.json':'round3/holdout-samples.json';
    const samples=(await (await fetch(new URL(file,document.baseURI))).json()).samples;
    const driver=await createDriver('palm',THREE,next.rig.root,async file=>(await fetch(new URL(file,document.baseURI))).json());
    const left=bindProbe(ref),right=bindProbe(next);
    const helpers=bones.filter(n=>!primaryJointNames.includes(n)).map(n=>next.rig.bones[n]);
    const stored=new Float32Array(helpers.length*10);
    clip=samples.length;
    for(let i=seed;i<Math.min(seed+(count??clip),clip);i++) {
      const pose=samples[i];
      applySample(ref.rig,pose);ref.driver.update({discontinuity:true});
      applySample(next.rig,pose);driver.update({discontinuity:true});
      // Serialize the isolated pose exactly as one on-disk helper sample.
      for(let h=0;h<helpers.length;h++) {
        const bone=helpers[h],offset=10*h;
        bone.position.toArray(stored,offset);bone.quaternion.toArray(stored,offset+3);bone.scale.toArray(stored,offset+7);
        bone.position.fromArray(stored,offset);bone.quaternion.fromArray(stored,offset+3);bone.scale.fromArray(stored,offset+7);
      }
      next.rig.root.updateMatrixWorld(true);
      cap.frame(ref,left,camera);cap.frame(next,right,camera);
      await postSkinned(ref,left,'control',i);await postSkinned(next,right,'compact',i);
      frames.push({action:pose.actionId,frame:pose.frame});
      matrices.push(matrixComparison(ref,next,bones));
      joints.push(captureJoints(next.rig));
    }
  }
  const each=Object.keys(matrices[0]),matrixPeak={};
  for(const key of each)matrixPeak[key]=Math.max(...matrices.map(r=>r[key]));
  const gl=cap.gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
  cap.renderer.dispose();
  return {suite,availableFrames:clip,compared:frames.length,frames,matrices,matrixPeak,joints,bonesPerFrame:bones.length,
    category:views,maximum,drawsPerActorPerFrame:ls?.length,verticesPerActorPerFrame:ls?.reduce((s,r)=>s+r.count,0),
    gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    helperTrack:sources,passed:suite==='af'?frames.length===661&&maximum.maxMm<=.1&&matrixPeak.main===0:matrixPeak.main===0};
}
