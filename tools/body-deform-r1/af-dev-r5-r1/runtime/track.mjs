import {ZSTDDecoder} from 'three/addons/libs/zstddec.module.js';
import {asBytes,defaultTrack,defaultHelper,modelHash,sha256} from './resources.mjs';
import {applySample,primaryJointNames} from './rig.mjs';

export async function readTrack(rig,source,trackRef=defaultTrack,helperRef=defaultHelper) {
  const [track,manifest]=await Promise.all([source.json(trackRef),source.json(helperRef?.manifest ?? helperRef)]);
  const names=Object.keys(rig.bones).filter(name=>!primaryJointNames.includes(name));
  const helperBones=names.map(name=>rig.bones[name]);
  const frames=track?.frames;
  if (!Array.isArray(frames) || !frames.length || !Number.isFinite(track.fps) || track.fps<=0 ||
      manifest?.format!=='posehub.helper-track/1' || !manifest.action ||
      ![track.id,track.actionId].includes(manifest.action) || manifest.frames!==frames.length ||
      manifest.fps!==track.fps || manifest.modelSha256!==modelHash || names.length!==64) {
    throw Error('AF source track, model or helper descriptor mismatch');
  }
  const encoder=new TextEncoder();
  const [trackHash,order]=await Promise.all([
    sha256(encoder.encode(JSON.stringify(track))),sha256(encoder.encode(JSON.stringify(names)))
  ]);
  if (trackHash!==manifest.trackContentSha256 || order!==manifest.orderSha256) {
    throw Error('AF source content or helper bone order mismatch');
  }
  const file=manifest.file;
  const supplied=helperRef?.manifest && (ArrayBuffer.isView(helperRef.bytes) || helperRef.bytes instanceof ArrayBuffer);
  const bytes=supplied ? asBytes(helperRef.bytes) : await source.read(file.path);
  if (bytes.byteLength!==file.bytes || await sha256(bytes)!==file.sha256) throw Error('Helper payload checksum mismatch');
  const decoder=new ZSTDDecoder();
  await decoder.init();
  const stride=10*names.length;
  const raw=decoder.decode(bytes,frames.length*stride*4);
  if (raw.byteLength!==frames.length*stride*4 || await sha256(raw)!==file.decodedSha256) {
    throw Error('Decoded helper payload mismatch');
  }
  const data=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
  function apply(frame) {
    let i=frame*stride;
    for (const bone of helperBones) {
      bone.position.fromArray(data,i);
      bone.quaternion.fromArray(data,i+3);
      bone.scale.fromArray(data,i+7);
      i+=10;
    }
    applySample(rig,frames[frame]);
  }
  return {track,manifest,apply};
}
