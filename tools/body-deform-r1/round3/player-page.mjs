import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {bindTrack, loadActor, loadAirFlare} from './playback.mjs';

const $ = id => document.getElementById(id);
const url = new URL(location);
url.searchParams.set('hair', 'spiky');
history.replaceState(null, '', url);
const key = url.searchParams.get('model') || 'r3';
$('variant').value = key;
$('holdout').href = './index.html?' + new URLSearchParams({set:'holdout',model:key});
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(640,640,false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(30,1,.02,50);
const orbit = new OrbitControls(camera,renderer.domElement);

async function start() {
  const [track, actor] = await Promise.all([loadAirFlare(), loadActor(key,renderer,camera)]);
  const player = bindTrack(actor,track);
  const cam = track.cams.v0;
  camera.fov = cam.f;
  camera.updateProjectionMatrix();
  camera.position.fromArray(cam.p);
  orbit.target.fromArray(cam.t);
  orbit.update();
  const last = track.frames.length - 1;
  const render = () => {
    renderer.render(actor.scene,camera);
    for (const layer of actor.layers) if (layer.stats.err) throw Error(layer.stats.err);
  };
  let timer = null, origin = 0;
  function draw(frame) {
    player.advance(frame);
    render();
    $('frame').value = frame;
    $('time').textContent = 'f' + frame + ' · ' + (frame / track.fps).toFixed(2) + ' s';
  }
  function pause() {
    if (timer !== null) cancelAnimationFrame(timer);
    timer = null;
    $('play').textContent = player.frame === last ? '重播' : '播放';
  }
  function tick(now) {
    const next = Math.min(last, Math.max(0,Math.floor((now-origin)*track.fps/1000)));
    if (player.frame !== next) draw(next);
    if (next === last) pause();
    else timer = requestAnimationFrame(tick);
  }
  $('play').onclick = () => {
    if (timer !== null) return pause();
    if (player.frame === last) draw(0);
    origin = performance.now() - player.frame*1000/track.fps;
    $('play').textContent = '暂停';
    timer = requestAnimationFrame(tick);
  };
  $('frame').oninput = () => { draw(Number($('frame').value)); pause(); };
  $('variant').onchange = () => {
    pause(); url.searchParams.set('model',$('variant').value); location.assign(url);
  };
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  orbit.addEventListener('change',render);
  $('frame').max = last;
  draw(0);
  $('play').disabled = $('frame').disabled = false;
  $('status').textContent = track.frames.length + ' 帧，可拖动时间轴或旋转模型。';
  window.afReview = {track,actor,player,renderer,camera,draw,pause};
}
start().catch(e => { $('status').textContent = String(e); console.error(e); });
