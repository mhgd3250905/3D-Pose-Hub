import * as THREE from 'three';

export function gpuProbe() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=640;
  const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true});
  if (!gl) throw Error('WebGL 2 required');
  const originalLink=gl.linkProgram.bind(gl);
  gl.linkProgram=program=>{
    gl.transformFeedbackVaryings(program,['gl_Position'],gl.INTERLEAVED_ATTRIBS);
    originalLink(program);
  };
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true});
  renderer.setSize(640,640,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  const tf=gl.createTransformFeedback(),buffer=gl.createBuffer();
  const direct=renderer.renderBufferDirect.bind(renderer);
  const arrays=gl.drawArrays.bind(gl),elements=gl.drawElements.bind(gl);
  const pixels=new Uint8Array(640*640*4);
  let output=null,current=null,capacity=0;
  renderer.renderBufferDirect=(camera,scene,geometry,mat,obj,group)=>{
    if (output && group) throw Error('Unaccounted material group');
    current=output?{object:obj,geometry,mat}:null;
    try{return direct(camera,scene,geometry,mat,obj,group);}finally{current=null;}
  };
  function capture() {
    if(!current)return;
    const {geometry,mat,object}=current, count=geometry.getAttribute('position').count;
    const values=new Float32Array(count*4);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,tf);
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,buffer);
    if(values.byteLength>capacity) {
      capacity=values.byteLength;
      gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,capacity,gl.STREAM_READ);
    }
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffer);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.beginTransformFeedback(gl.POINTS);
    arrays(gl.POINTS,0,count);
    gl.endTransformFeedback();
    gl.disable(gl.RASTERIZER_DISCARD);
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,values);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,null);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Vertex shader capture failed');
    output.push({object:object.name,material:mat.name,count,values});
  }
  gl.drawElements=(...args)=>{capture();return elements(...args);};
  gl.drawArrays=(...args)=>{capture();return arrays(...args);};
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  return {renderer,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    frame(scene,camera,inspect) {
      output=inspect?[]:null;
      renderer.render(scene,camera);
      if(!inspect)return;
      const draws=output;
      output=null;
      gl.readPixels(0,0,640,640,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      const palette=new Set();
      for(let k=0;k<pixels.length;k+=64)palette.add(pixels[k]*65536+pixels[k+1]*256+pixels[k+2]);
      if(palette.size<8 || draws.length===0 || renderer.info.render.triangles===0)
        throw Error('No visible normal triangle rendering');
      return {draws,palette:palette.size,triangles:renderer.info.render.triangles};
    },dispose(){gl.deleteBuffer(buffer);gl.deleteTransformFeedback(tf);renderer.dispose();}};
}

export async function hashBytes(x) {
  const bytes=await crypto.subtle.digest('SHA-256',x);
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}

export function cameraFor(track) {
  const cam=track.cams.v0,camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  return camera;
}

export function matrices(bones) {
  const names=Object.keys(bones).sort(),values=new Float64Array(names.length*16);
  if(names.length!==86)throw Error('Expected 86 bones, found '+names.length);
  for(const [i,n] of names.entries())bones[n].matrixWorld.toArray(values,16*i);
  return {names,values};
}

export async function snapshot(id,result,bones) {
  const {draws,palette,triangles}=result, m=matrices(bones);
  const sorted=draws.map((row,order)=>({...row,order})).sort((a,b)=>a.object.localeCompare(b.object)
    ||a.material.localeCompare(b.material)||a.count-b.count||a.order-b.order);
  const length=sorted.reduce((n,x)=>n+x.values.length,0);
  const buffer=new Float32Array(length);
  let offset=0;
  for(const row of sorted){buffer.set(row.values,offset);offset+=row.values.length;}
  const response=await fetch('/__qa/snapshot/'+id,{method:'POST',body:buffer});
  if(!response.ok)throw Error('Could not persist shader snapshot');
  return {id,palette,triangles,vertices:length/4,
    draws:sorted.map(({object,material,count})=>({object,material,count})),
    shaderSha256:await hashBytes(buffer),bones:m.names,matrices:[...m.values]};
}
