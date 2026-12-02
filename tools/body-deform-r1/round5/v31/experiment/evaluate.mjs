import * as THREE from 'three';
import {createCapture,visibleMeshes,compareMesh,recordMax} from '/round4/audit/vertex-internals.mjs';
import {loadActor,bindTrack,loadAirFlare} from '../../../round3/playback.mjs';
import {loadCompactTrack} from '../../compact-track.mjs';
import {installGPUExperiment} from './actor.mjs';

export async function evaluate({mode,shadow,shared,full,frames=[184,185,514,515,516,517]}) {
  const cap=createCapture(),track=await loadAirFlare(),cam=track.cams.v0;
  const camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  const ref=await loadActor('palm',cap.renderer,camera),next=await loadActor('palm',cap.renderer,camera,{baked:true});
  const layers=await installGPUExperiment(next,cap.renderer,{mode,shadow,shared});
  const left=bindTrack(ref,track),right=await loadCompactTrack(next,track);
  const x=visibleMeshes(ref),y=visibleMeshes(next),xs=[...x.values()],ys=[...y.values()];
  if(xs.length!==22 || ys.length!==22) throw Error('Incomplete visual coverage');
  const schedule=full?Array.from({length:track.frames.length},(_,i)=>i):frames;
  const views={},maximum={maxMm:null},rows=[];
  for(const f of schedule) {
    left.advance(f);right.advance(f);
    cap.frame(ref,x,camera);cap.frame(next,y,camera);
    const peak={maxMm:null};
    for(let k=0;k<xs.length;k++) {
      const {mm,vertex}=compareMesh(xs[k],ys[k],camera,f,views,null,0);
      recordMax(peak,mm,f,xs[k].label,vertex);recordMax(maximum,mm,f,xs[k].label,vertex);
    }
    rows.push({...peak,historyComponents:layers.v31.stats.historyComponents,r7Ms:layers.gpu.stats.ms,
      v31Ms:layers.v31.stats.ms,shadowMs:layers.cpu?.stats.ms});
    if(rows.length%100===0)console.info('GPU r7 frame '+f+' peak '+maximum.maxMm);
  }
  const ext=cap.gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=cap.gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:cap.gl.RENDERER);
  cap.renderer.dispose();
  return {mode,shadow,shared,gpu,draws:xs.length,vertices:xs.reduce((t,x)=>t+x.count,0),
    framesCompared:rows.length,maximum,views,rows,passed:maximum.maxMm<=.1};
}
