import * as THREE from 'three';
import {createCapture, visibleMeshes, compareMesh, recordMax} from '/round4/audit/vertex-internals.mjs';
import {bindTrack,loadActor,loadAirFlare} from '../../../round3/playback.mjs';
import {installCompact,loadCompactTrack} from '../../compact.mjs';

// Direct entry, a backward seek, consecutive frames after a seek, isolated jumps.
const schedule=[516,517,516,517,518,73,516,517,520,518,514,515,516,517,518,76,517];

export async function verifySeek(direct517=false) {
  const cap=createCapture(), af=await loadAirFlare(), cam=af.cams.v0;
  const camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  const ref=await loadActor('palm',cap.renderer,camera);
  const next=await loadActor('palm',cap.renderer,camera,{baked:true});
  await installCompact(next,cap.renderer);
  const left=bindTrack(ref,af), right=await loadCompactTrack(next,af);
  const refRecords=visibleMeshes(ref), newRecords=visibleMeshes(next);
  if(refRecords.size!==22 || newRecords.size!==22)throw Error('Incomplete visual mesh capture');
  const a=[...refRecords.values()], b=[...newRecords.values()];
  const views={}, maximum={maxMm:null}, frames=[];
  for(const frame of direct517 ? [517,517] : schedule) {
    left.advance(frame);right.advance(frame);
    cap.frame(ref,refRecords,camera);cap.frame(next,newRecords,camera);
    const peak={maxMm:null};
    for(let j=0;j<a.length;j++) {
      const {mm,vertex}=compareMesh(a[j],b[j],camera,frame,views,null,0);
      recordMax(peak,mm,frame,a[j].label,vertex);
      recordMax(maximum,mm,frame,a[j].label,vertex);
    }
    frames.push({...peak,historyComponents:next.layers[1].stats.historyComponents});
  }
  const ext=cap.gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=cap.gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:cap.gl.RENDERER);
  cap.renderer.dispose();
  return {thresholdMm:.1,gpu,maximum,views,frames,passed:maximum.maxMm<=.1};
}
