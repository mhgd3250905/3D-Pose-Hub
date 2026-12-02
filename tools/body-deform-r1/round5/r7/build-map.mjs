// Derive topology once from the production setup. This only reads bind pose.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {zstdCompressSync, constants} from 'node:zlib';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare} from '../../rig.mjs';

const base = new URL('../../', import.meta.url);
const model = fs.readFileSync(new URL('round3/r3/assets/coach-v4-candidate-r3.glb', base));
const hash = data => createHash('sha256').update(data).digest('hex');
const ref = fs.readFileSync(new URL('reference/crotchfix.js', base), 'utf8');
if (hash(ref.replaceAll('\r\n','\n')) !== '6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434') {
  throw Error('Recheck bind map against revised r7 reference');
}
// The private reference topology is not exported. Evaluate its original
// setup up to the first per-frame allocation, then return only bind data.
const marker = '  const act = new Int32Array(nw)';
const prefix = ref.slice(0,ref.indexOf(marker));
if (!prefix || !ref.includes(marker)) throw Error('Missing reference setup');
const source = prefix.replace("'three'", JSON.stringify(import.meta.resolve('three'))) +
  'return {S,wid,W0,rows,fadeS,rowF,P,NBo,NBi};}';
globalThis.location = {search:''};
const {applyCrotchFix} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const {scene} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
  model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),'');
const rig = prepare(scene);
const {S,wid,W0,rows,fadeS,rowF,P,NBo,NBi} = applyCrotchFix({scene,mesh:rig.pants});
if (!wid.every((a,i)=>a === i) || S.length !== 4909) throw Error('Unsupported welded topology');
const flags = new Uint8Array(S.length), rowId = new Uint8Array(S.length);
const rowMix = new Float64Array(S.length), rowDepth = new Float64Array(S.length), rowGain = new Float64Array(S.length);
const point = k => W0.subarray(S[k]*3,S[k]*3+3);
const mean = list => [0,1,2].map(c=>list.reduce((v,k)=>v+point(k)[c]/list.length,0));
const smooth = v => v <= 0 ? 0 : v >= 1 ? 1 : v*v*(3-2*v);
let row = 0;
for (const {L,R,In} of rows.values()) {
  const left = mean(L), right = mean(R), edge = right.map((x,c)=>x-left[c]);
  const edgeLen = Math.hypot(...edge);
  const axis = edge.map(x=>x/edgeLen);
  const mid = left.map((x,c)=>(x+right[c])/2-[0,P.Y0,P.Z0][c]);
  const dot = mid.reduce((v,x,c)=>v+x*axis[c],0);
  const ortho = mid.map((x,c)=>x-dot*axis[c]);
  const length = Math.hypot(...ortho), normal = ortho.map(x=>x/length);
  for (const k of L) { rowId[k]=row; flags[k]|=1; }
  for (const k of R) { rowId[k]=row; flags[k]|=2; }
  for (const k of In) {
    rowId[k]=row; flags[k]|=4;
    const p=point(k), f=(p[0]+P.A)/(2*P.A);
    rowMix[k]=f;
    rowDepth[k]=p.reduce((v,x,c)=>v+(left[c]+edge[c]*f-x)*normal[c],0);
    rowGain[k]=P.kA*rowF[k]*smooth((P.A-Math.abs(p[0]))/(P.A*(1-P.inner)));
  }
  row++;
}
const fields = {indices:Uint16Array.from(S), starts:Uint16Array.from(NBo), edges:Uint16Array.from(NBi),
  flags, rowId, rowMix, rowDepth, rowGain, strip:Float64Array.from(fadeS)};
const blobs = [], directory = {};
let offset=0;
for (const [key,field] of Object.entries(fields)) {
  const pad=(8-offset%8)%8;
  if (pad) { blobs.push(Buffer.alloc(pad)); offset+=pad; }
  directory[key]={offset, count:field.length};
  blobs.push(Buffer.from(field.buffer));offset+=field.byteLength;
}
const raw=Buffer.concat(blobs);
const packed=zstdCompressSync(raw,{params:{[constants.ZSTD_c_compressionLevel]:15}});
const manifest = {format:'posehub.r7-map/1',modelSha256:hash(model),referenceSha256:hash(ref.replaceAll('\r\n','\n')),
  vertices:S.length, rows:row, rawBytes:raw.length, sha256:hash(packed), directory};
fs.writeFileSync(new URL('topology.bin',import.meta.url),packed);
fs.writeFileSync(new URL('topology.json',import.meta.url),JSON.stringify(manifest,null,2)+'\n');
console.log({nodes:S.length,rows:row,edges:NBi.length,bytes:packed.length});
