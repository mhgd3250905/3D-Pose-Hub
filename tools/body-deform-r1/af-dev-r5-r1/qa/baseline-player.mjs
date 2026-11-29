import * as THREE from 'three';
import {cameraFor,gpuProbe,matrices,snapshot} from './gpu.mjs';
import {loadActor,bindTrack,loadAirFlare} from '/round3/playback.mjs';
import {installCompact,loadCompactTrack} from '/round5/compact.mjs';

// The test server reads every reference module and asset from immutable Git blobs.
export async function run() {
  const renderer=gpuProbe(),track=await loadAirFlare();
  const repeat=await (await fetch('/__qa/upstream-loop.json')).json();
  const camera=cameraFor(track), frames=[],snapshots=[];
  let actor,player;
  async function make(type) {
    if(type==='original'){
      actor=await loadActor('palm',renderer.renderer,camera,{baked:true});
      await installCompact(actor,renderer.renderer);
      player=await loadCompactTrack(actor,track);
    }else{
      actor=await loadActor('palm',renderer.renderer,camera);
      player=bindTrack(actor,repeat);
    }
    actor.scene.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});
  }
  async function take(label,f,inspect=false){
    player.advance(f);
    const result=renderer.frame(actor.scene,camera,inspect);
    frames.push(matrices(actor.rig.bones).values);
    if(inspect)snapshots.push(await snapshot(label,result,actor.rig.bones));
  }
  async function visit(name,n,inspect) {
    for(let f=0;f<n;f++)await take(name+'-'+f,f,inspect.includes(f));
  }
  await make('original');
  await visit('original',661,[0,69,178,516,517,552,660]);
  for(const [i,f] of [660,0,552,178,178,0].entries())await take('original-seek-'+i,f,true);
  await take('after-rejected-track',69,true);
  await make('loop');
  await visit('loop',248,[0,1,124,246,247]);
  for(const [i,f] of [0,1,247,0,125,124,124,247].entries())await take('loop-seek-'+i,f,true);
  await make('original');
  await take('switch-back',122,true);
  await make('original');
  await take('reinstall',0,true);
  const flat=new Float64Array(frames.length*86*16);
  frames.forEach((m,i)=>flat.set(m,86*16*i));
  const res=await fetch('/__qa/matrices',{method:'POST',body:flat});if(!res.ok)throw Error('Matrix upload failed');
  renderer.dispose();
  return {version:THREE.REVISION,gpu:renderer.gpu,frameCount:frames.length,bones:Object.keys(actor.rig.bones).sort(),
    snapshots,projection:camera.projectionMatrix.toArray()};
}
