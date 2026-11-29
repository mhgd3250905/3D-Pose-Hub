import * as THREE from 'three';
import {bindTrack, loadActor, loadAirFlare} from '../../round3/playback.mjs';
import {primaryJointNames} from '../../rig.mjs';

// Capture the actual linked vertex shader's homogeneous output, after skinning,
// toon rib inflation and screen-space ink expansion. A POINTS draw visits every
// vertex of each visible primitive, including vertices shared by triangles.
function createCapture() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {antialias:true});
  if (!gl) throw Error('WebGL 2 is required for transform feedback.');
  const link = gl.linkProgram.bind(gl);
  gl.linkProgram = program => {
    gl.transformFeedbackVaryings(program, ['gl_Position'], gl.INTERLEAVED_ATTRIBS);
    link(program);
  };
  const renderer = new THREE.WebGLRenderer({canvas, context:gl, antialias:true});
  renderer.setSize(640,640,false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const feedback = gl.createTransformFeedback();
  const buffer = gl.createBuffer();
  let capacity = 0, current, actorRecords;
  const direct = renderer.renderBufferDirect.bind(renderer);
  renderer.renderBufferDirect = (camera,scene,geometry,material,object,group) => {
    const entry = actorRecords.get(object);
    if (!entry || group) throw Error('Unexpected rendered primitive or material group.');
    current = entry;
    try { direct(camera,scene,geometry,material,object,group); } finally { current = null; }
  };
  const drawArrays = gl.drawArrays.bind(gl);
  const drawElements = gl.drawElements.bind(gl);
  function capture() {
    if (current.seen) throw Error('Unexpected second draw of '+current.label);
    current.seen = true;
    const output = current.output;
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,feedback);
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,buffer);
    if (capacity < output.byteLength) {
      capacity = output.byteLength;
      gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,capacity,gl.STREAM_READ);
    }
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffer);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.beginTransformFeedback(gl.POINTS);
    drawArrays(gl.POINTS,0,output.length/4);
    gl.endTransformFeedback();
    gl.disable(gl.RASTERIZER_DISCARD);
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,output);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,null);
    const error = gl.getError();
    if (error !== gl.NO_ERROR) throw Error('WebGL transform feedback '+error+' on '+current.label);
  }
  gl.drawElements = (...args) => current ? capture() : drawElements(...args);
  gl.drawArrays = (...args) => current ? capture() : drawArrays(...args);
  return {renderer, gl, frame(actor,records,camera) {
    actorRecords=records;
    for (const row of records.values()) row.seen=false;
    renderer.render(actor.scene,camera);
    for (const row of records.values()) if (!row.seen) throw Error('Missing draw: '+row.label);
    if (actor.layers.some(l=>l.stats.err)) throw Error('Live pants correction error.');
  }};
}

function visibleMeshes(actor) {
  const records = new Map();
  function visit(obj, path, insideHair) {
    if (!obj.visible) return;
    const hair=insideHair || Boolean(obj.userData.__hair);
    if (obj.isMesh && obj.material.visible) {
      obj.frustumCulled=false;
      const ink=Boolean(obj.userData.__outline);
      const pants=obj===actor.rig.pants || obj.parent===actor.rig.pants;
      const category=pants ? (ink?'pantsInk':'pants') :
        hair ? (ink?'hairInk':'hair') : ink ? 'bodyInk' : obj.isSkinnedMesh ? 'body' : 'face';
      const count=obj.geometry.attributes.position.count;
      if (obj.isInstancedMesh) throw Error('Unaccounted instancing.');
      records.set(obj,{label:path+'/'+obj.name+'@'+obj.material.name,category,count,output:new Float32Array(4*count)});
    }
    obj.children.forEach((child,i)=>visit(child,path+'.'+i,hair));
  }
  visit(actor.scene,'0',false);
  return records;
}

function recordMax(target,mm,frame,mesh,vertex) {
  if (target.maxMm===null || mm>target.maxMm) Object.assign(target,{maxMm:mm,frame,mesh,vertex});
}

// For AF's symmetric perspective projection, clip.x=P00*view.x,
// clip.y=P11*view.y and clip.w=-view.z. View/world have identical metric scale.
function compareMesh(a,b,camera,frame,totals,outliers,thresholdSquared) {
  if (a.label!==b.label || a.category!==b.category || a.count!==b.count) throw Error('Different drawable layouts.');
  const x=a.output, y=b.output, p=camera.projectionMatrix.elements;
  let maximum=-1, vertex=-1;
  for (let i=0; i<x.length; i+=4) {
    const dx=(x[i]-y[i])/p[0], dy=(x[i+1]-y[i+1])/p[5], dz=x[i+3]-y[i+3];
    const squared=dx*dx+dy*dy+dz*dz;
    if (!Number.isFinite(squared) || !Number.isFinite(x[i+2]) || !Number.isFinite(y[i+2]) ||
        x[i+3]===0 || y[i+3]===0) throw Error('Invalid captured clip vertex '+a.label+' at '+frame);
    if (squared>maximum) { maximum=squared; vertex=i/4; }
    if (outliers && squared>thresholdSquared) {
      if (outliers.length>=1000000) throw Error('Over one million outliers; measure categories without the detailed trace.');
      outliers.push([frame,a.category,i/4,1000*Math.sqrt(squared)]);
    }
  }
  const mm=Math.sqrt(maximum)*1000;
  const category=totals[a.category]??={verticesCompared:0, maxMm:null};
  category.verticesCompared+=a.count;
  recordMax(category,mm,frame,a.label,vertex);
  return {mm,vertex};
}

export async function verify({mode='baked', variant='r3', manifest, streamed=false, count=661, outlierMm=null}) {
  if (!['self','control','baked'].includes(mode)) throw Error('Expected self, control or baked.');
  if (!['r3','palm'].includes(variant)) throw Error('Expected r3 or palm actor.');
  const {renderer,gl,frame:capture}=createCapture();
  const track=await loadAirFlare();
  if (track.frames.length!==661 || track.fps!==120 || !(count>=1 && count<=661)) throw Error('Invalid AF track or range.');
  const cam=track.cams.v0, camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p); camera.lookAt(...cam.t); camera.updateMatrixWorld(true);
  const otherCamera=camera.clone();
  // A known 1 mm camera-space X shift must be recovered on every kind of mesh.
  if (mode==='control') { otherCamera.translateX(.001); otherCamera.updateMatrixWorld(true); }
  const live=await loadActor(variant,renderer,camera);
  const left=bindTrack(live,track);
  const baked=await loadActor(variant,renderer,otherCamera,{baked:mode==='baked'});
  let right;
  if (mode!=='baked') right=bindTrack(baked,track);
  else if (streamed) right=await (await import('../stream.mjs')).openBakedStream(baked.rig,track,new URL(manifest));
  else right=await (await import('../bake/runtime.mjs')).loadBakedTrack(baked.rig,track,manifest);
  if (live.layers.length!==2 || (mode==='baked' && (baked.layers.length!==0 || baked.driver))) throw Error('Incorrect actor mode.');
  const liveMeshes=visibleMeshes(live), bakedMeshes=visibleMeshes(baked);
  const ls=[...liveMeshes.values()], bs=[...bakedMeshes.values()];
  if (ls.length!==bs.length || ls.length<18 || !ls.some(x=>x.category==='pantsInk') ||
      !ls.some(x=>x.category==='hairInk') || !ls.some(x=>x.category==='face')) throw Error('Incomplete drawable coverage.');
  const bones=Object.keys(live.rig.bones);
  if (bones.length!==86 || bones.some(n=>!baked.rig.bones[n])) throw Error('Missing R3 joints.');
  const views={}; const frames=[]; const maximum={maxMm:null};
  const outliers=outlierMm===null?null:[];
  const boneMax={main:{translationMm:0,matrixElement:0},helper:{translationMm:0,matrixElement:0}};
  for (let f=0;f<count;f++) {
    left.advance(f);
    if (right.ready && !right.ready(f) && !await right.prepare(f)) throw Error('Frame prepare was superseded.');
    right.advance(f);
    capture(live,liveMeshes,camera); capture(baked,bakedMeshes,otherCamera);
    const peak={maxMm:null};
    for (let i=0;i<ls.length;i++) {
      const {mm,vertex}=compareMesh(ls[i],bs[i],camera,f,views,outliers,(outlierMm/1000)**2);
      recordMax(peak,mm,f,ls[i].label,vertex);
      recordMax(maximum,mm,f,ls[i].label,vertex);
    }
    for (const name of bones) {
      const a=live.rig.bones[name].matrixWorld.elements,b=baked.rig.bones[name].matrixWorld.elements;
      const group=boneMax[primaryJointNames.includes(name)?'main':'helper'];
      const mm=1000*Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14]);
      const el=Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
      if (!Number.isFinite(mm+el)) throw Error('Invalid bone matrix '+name);
      if (mm>group.translationMm) Object.assign(group,{translationMm:mm,translationFrame:f,translationBone:name});
      if (el>group.matrixElement) Object.assign(group,{matrixElement:el,matrixFrame:f,matrixBone:name});
    }
    frames.push(peak);
    if ((f+1)%100===0) console.info('AF vertex verification '+(f+1)+'/'+count);
  }
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const result={mode,variant,streamed,streamStats:right.stats,sourceFrames:track.frames.length,sourceHz:track.fps,framesCompared:count,
    drawsPerActorPerFrame:ls.length,verticesPerActorPerFrame:ls.reduce((sum,row)=>sum+row.count,0),
    drawables:ls.map(({label,category,count})=>({label,category,vertices:count})),
    webgl:gl.getParameter(gl.VERSION),gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    camera:cam,drawSize:[640,640],byCategory:views,maximum,bonesPerFrame:bones.length,boneMax,frames,
    passesAllFrames:count===661 && maximum.maxMm<=.1 && Object.values(boneMax).every(b=>b.translationMm<=.1)};
  if (outliers) Object.assign(result,{outlierMm,outliers});
  renderer.dispose();
  return result;
}
