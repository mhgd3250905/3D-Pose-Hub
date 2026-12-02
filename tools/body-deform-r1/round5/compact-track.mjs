import {ZSTDDecoder} from 'three/addons/libs/zstddec.module.js';
import {applySample,primaryJointNames} from '../rig.mjs';

const sha256=async bytes=>{
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
};

/** The per-action data contains only local position/quaternion/scale for the auxiliary bones. */
export async function loadCompactTrack(actor,track,url=new URL('./af-r9f.json',import.meta.url)) {
  const fetchOk=async path=>{
    const res=await fetch(path);
    if (!res.ok) throw Error('辅助骨资源 HTTP '+res.status+' '+path);
    return res;
  };
  const manifest=await (await fetchOk(url)).json();
  if (manifest.format!=='posehub.helper-track/1' || manifest.action!==track.id ||
      manifest.frames!==track.frames.length || manifest.fps!==track.fps ||
      manifest.trackContentSha256!==await sha256(new TextEncoder().encode(JSON.stringify(track)))) {
    throw Error('辅助骨数据与原轨不匹配');
  }
  const names=Object.keys(actor.rig.bones).filter(n=>!primaryJointNames.includes(n));
  if (names.length!==64 || manifest.orderSha256!==await sha256(new TextEncoder().encode(JSON.stringify(names)))) {
    throw Error('辅助骨顺序与模型不匹配');
  }
  const spec=manifest.file;
  const packed=new Uint8Array(await (await fetchOk(new URL(spec.path,url))).arrayBuffer());
  if (packed.byteLength!==spec.bytes || await sha256(packed)!==spec.sha256) throw Error('辅助骨文件校验失败');
  const decoder=new ZSTDDecoder();
  await decoder.init();
  const stride=10*names.length;
  const raw=decoder.decode(packed,track.frames.length*stride*4);
  if (raw.byteLength!==track.frames.length*stride*4 || await sha256(raw)!==spec.decodedSha256)
    throw Error('辅助骨帧数据校验失败');
  const data=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
  const bones=names.map(n=>actor.rig.bones[n]);
  let current=-1;
  return {manifest,get frame(){return current;},advance(frame){
    if (!Number.isInteger(frame)||frame<0||frame>=track.frames.length) throw RangeError('无效的源帧号');
    if (frame===current) return;
    let i=frame*stride;
    for (const bone of bones) {
      bone.position.fromArray(data,i);
      bone.quaternion.fromArray(data,i+3);
      bone.scale.fromArray(data,i+7);
      i+=10;
    }
    applySample(actor.rig,track.frames[frame]);
    current=frame;
  }};
}
