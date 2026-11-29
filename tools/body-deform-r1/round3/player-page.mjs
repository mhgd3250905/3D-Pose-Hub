import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {bindTrack, loadActor, loadAirFlare} from './playback.mjs';

const $ = id => document.getElementById(id);
const url = new URL(location);
url.searchParams.set('hair', 'spiky');
history.replaceState(null, '', url);
let key = url.searchParams.get('model') || 'r3';
const gpuTrial = key==='compact-gpu';
if (gpuTrial) $('variant').add(new Option('GPU 迭代实验 · 掌根版',key));
$('variant').value = key;
const baked = key==='baked' || key==='baked-palm';
const compact = key==='compact' || key==='r6' || gpuTrial;
const sourceModel = key==='baked-palm' || compact ? 'palm' : key==='baked' ? 'r3' : key;
$('holdout').href = './index.html?' + new URLSearchParams({set:'holdout',model:key==='r6'?'r6':compact?'compact':sourceModel});
if (gpuTrial) $('holdout').textContent='查看轻量掌根版的 96 个留出姿态';
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(640,640,false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(30,1,.02,50);
const orbit = new OrbitControls(camera,renderer.domElement);

async function start() {
  const [track, actor] = await Promise.all([loadAirFlare(), loadActor(sourceModel,renderer,camera,{baked:baked||compact})]);
  let player;
  if (compact) {
    const {installCompact,loadCompactTrack}=await import('../round5/compact.mjs');
    if (gpuTrial) {
      const {installGPUExperiment}=await import('../round5/v31/experiment/actor.mjs');
      await installGPUExperiment(actor,renderer,{mode:'accurate190',shadow:true});
    } else await installCompact(actor,renderer);
    if (key==='r6') {
      const {installR6}=await import('../round6/runtime/candidate-r6.mjs');
      actor.appearance=await installR6(actor,renderer);
    }
    player=await loadCompactTrack(actor,track);
  } else if (baked) {
    const {openBakedStream} = await import('../round4/stream.mjs');
    const manifest = new URL('../round4/bake/assets/af-r9f-'+sourceModel+'.json',import.meta.url);
    player = await openBakedStream(actor.rig,track,manifest);
  } else {
    player = bindTrack(actor,track);
  }
  const cam = track.cams.v0;
  camera.fov = cam.f;
  camera.updateProjectionMatrix();
  camera.position.fromArray(cam.p);
  orbit.target.fromArray(cam.t);
  const view = url.searchParams.get('view')?.split(',').map(Number);
  if (view?.length===6 && view.every(Number.isFinite)) {
    camera.position.fromArray(view);
    orbit.target.fromArray(view,3);
  }
  orbit.update();
  const last = track.frames.length - 1;
  const render = () => {
    renderer.render(actor.scene,camera);
    for (const layer of actor.layers) if (layer.stats.err) throw Error(layer.stats.err);
  };
  let timer = null, origin = 0, playRun=0, request=0, playing=false;
  function draw(frame) {
    const token=++request;
    function apply() {
      if (token!==request) return;
      player.advance(frame);
      render();
      $('frame').value = frame;
      $('time').textContent = 'f' + frame + ' · ' + (frame / track.fps).toFixed(2) + ' s';
    }
    if (player.ready && !player.ready(frame)) {
      return player.prepare(frame).then(ok=>{ if (ok) apply(); });
    }
    apply();
  }
  function pause() {
    playRun++; request++; playing=false;
    if (timer !== null) cancelAnimationFrame(timer);
    timer = null;
    $('play').textContent = player.frame === last ? '重播' : '播放';
  }
  function fail(error) {
    pause();
    $('status').textContent=String(error);
    console.error(error);
  }
  async function tick(now) {
    const run=playRun;
    const next = Math.min(last, Math.max(0,Math.floor((now-origin)*track.fps/1000)));
    const waiting=player.ready && !player.ready(next);
    const startTime=waiting ? performance.now() : 0;
    try { if (player.frame !== next) await draw(next); }
    catch (error) { fail(error); return; }
    if (run!==playRun) return;
    if (waiting) origin+=performance.now()-startTime;
    if (next === last && !$('loop').checked) return pause();
    if (next === last) origin = now;
    timer = requestAnimationFrame(tick);
  }
  $('play').onclick = async () => {
    if (playing) return pause();
    const run=++playRun;
    playing=true;
    try { if (player.frame === last) await draw(0); }
    catch (error) { fail(error); return; }
    if (run!==playRun) return;
    origin = performance.now() - player.frame*1000/track.fps;
    $('play').textContent = '暂停';
    timer = requestAnimationFrame(tick);
  };
  $('frame').oninput = () => {
    pause();
    Promise.resolve(draw(Number($('frame').value))).catch(fail);
  };
  $('variant').onchange = async () => {
    pause();
    const next=$('variant').value;
    url.searchParams.set('model',next);
    url.searchParams.set('frame',String(player.frame));
    url.searchParams.set('view',[...camera.position.toArray(),...orbit.target.toArray()].join(','));
    url.searchParams.set('loop',$('loop').checked?'1':'0');
    if (!['r6','compact'].includes(key) || !['r6','compact'].includes(next)) return location.assign(url);
    $('variant').disabled=true;
    try {
      if (next==='r6') {
        const {installR6}=await import('../round6/runtime/candidate-r6.mjs');
        actor.appearance=await installR6(actor,renderer);
      } else {
        actor.appearance.dispose();
        actor.appearance=null;
      }
      render();
      key=next;
      history.replaceState(null,'',url);
      $('holdout').href='./index.html?' + new URLSearchParams({set:'holdout',model:next});
    } catch (error) {
      $('variant').value=key;
      fail(error);
    } finally {
      $('variant').disabled=false;
    }
  };
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  window.addEventListener('pagehide',event=>{
    pause();
    if (!event.persisted) {
      actor.appearance?.dispose();
      player.dispose?.();
    }
  });
  orbit.addEventListener('change',render);
  $('frame').max = last;
  const requestedFrame=Number(url.searchParams.get('frame'));
  await draw(Number.isInteger(requestedFrame)?Math.max(0,Math.min(last,requestedFrame)):0);
  $('loop').checked=url.searchParams.get('loop')==='1';
  $('frame').disabled = false;
  const readyText=track.frames.length + ' 帧，可拖动时间轴或旋转模型。';
  if (player.bufferNetworkTrack) {
    const update=(n,total)=>{ $('status').textContent='正在缓存全片 '+n+' / '+total+' 块，可先拖动查看。'; };
    update(0,player.manifest.chunks.length);
    await player.bufferNetworkTrack(update);
  }
  $('play').disabled = false;
  $('status').textContent = readyText;
  window.afReview = {track,actor,player,renderer,camera,draw,pause};
}
start().catch(e => { $('status').textContent = String(e); console.error(e); });
