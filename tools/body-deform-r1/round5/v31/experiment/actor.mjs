import {createR7GPU} from '../../r7/gpu/runtime.mjs';
import {createV31} from '../runtime.mjs';

// An independent GL context keeps FBO validation and drawable transform
// feedback separate. The shared-context path resets Three.js' state cache.
export async function installGPUExperiment(actor,renderer,{mode,shadow=false,shared=false}) {
  const gl=shared?renderer.getContext():document.createElement('canvas').getContext('webgl2',
    {antialias:false,depth:false,stencil:false});
  if(!gl)throw Error('WebGL 2 required');
  const {rig}=actor,geometry=rig.pants.geometry;
  const gpu=await createR7GPU(rig,{gl,mode});
  const drawn=geometry.attributes.position;
  let cpu=null;
  if(shadow) {
    // The switch supplies original r7 inputs only to the Float32 history
    // comparison. The positions passed to the shader still come from the FBO.
    const {createR7}=await import('../../r7/runtime.mjs');
    cpu=await createR7(rig);
  }
  const exact=geometry.attributes.position;
  const v31=createV31(rig,renderer,{precision:'none',outline:'shader'});
  geometry.setAttribute('position',drawn);
  const ids=drawn.r7ControlIndices, before=shadow?new Float32Array(3*ids.length):null;
  const dirty=[],raw=[];
  const previous=actor.scene.onBeforeRender;
  actor.layers=[gpu,v31];
  actor.scene.onBeforeRender=function(...args) {
    previous?.apply(this,args);
    if(shadow) {
      for(let k=0;k<dirty.length;k++)drawn.array[dirty[k]]=raw[k];
      if(dirty.length)drawn.needsUpdate=true;
      dirty.length=0;raw.length=0;
    }
    gpu.update();
    if(shared)renderer.resetState();
    if(shadow) {
      cpu.update();
      for(let j=0;j<ids.length;j++)for(let c=0;c<3;c++)before[3*j+c]=exact.array[3*ids[j]+c];
    }
    v31.update();
    if(shadow) {
      for(let j=0;j<ids.length;j++)for(let c=0;c<3;c++) {
        const i=3*ids[j]+c,selected=exact.array[i];
        if(selected!==before[3*j+c]) {
          dirty.push(i);raw.push(drawn.array[i]);drawn.array[i]=selected;
        }
      }
      if(dirty.length)drawn.needsUpdate=true;
    }
  };
  return {gpu,v31,cpu};
}
