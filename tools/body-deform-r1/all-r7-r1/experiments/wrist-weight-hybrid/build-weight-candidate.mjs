// Build a V5-aligned non-AF candidate while preserving R6 wrist-strip assignments.
// All inputs are local repository artifacts. Output must be a new directory.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const MODEL_PATHS = {
  af: 'tools/body-deform-r1/model/coach-v3r3.glb',
  r6: 'tools/body-deform-r1/af-dev-r6-r2/assets/af-r5-coach-palm.glb',
  v5: 'tools/v5/runtime/model/coach-v3r3-wristfix.glb',
};
const MODEL_HASHES = {
  af: 'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52',
  r6: '3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77',
  v5: '06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899',
};
const PATCH_HASHES = {
  'crotchfix-v5-r2':'d9cba3010f778c5c499d9ed84242f107198e07ef6e3c4cafe5c4155a71016d5e',
  'crotchfix-v5-r2s-squeeze':'80a0201278baac4fcfd016b5dcc1056cfc717af5056ace68e5a0c72f95c5091e',
  'crotchfix-v5-r2s-straddle1':'7524efcc492c479e1e15d5c0bbbefcf0d5c01d70bf819df186888369b34a40d2',
};
const PRIMARY = 22;
const [workspace, destination] = process.argv.slice(2);
if (!workspace || !destination || process.argv.length !== 4)
  throw Error('Usage: node build-weight-candidate.mjs <checkout> <new-output-directory>');
const repo = path.resolve(workspace);
const {MeshoptDecoder} = await import(pathToFileURL(path.join(repo, 'tools/v5/runtime/vendor/meshopt_decoder.module.js')));
await MeshoptDecoder.ready;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const COMPONENT_WIDTH = {5121:1, 5122:2, 5123:2, 5125:4, 5126:4};
const TYPE_WIDTH = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4, MAT4:16};

class Model {
  constructor(relative, expected) {
    const bytes = fs.readFileSync(path.join(repo, relative));
    assert.equal(sha(bytes), expected, relative);
    assert.equal(bytes.readUInt32LE(0), 0x46546c67);
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const size = bytes.readUInt32LE(12);
    assert.equal(bytes.readUInt32LE(16), 0x4e4f534a);
    this.doc = JSON.parse(bytes.subarray(20, 20 + size));
    assert.equal(bytes.readUInt32LE(24 + size), 0x004e4942);
    this.data = Buffer.from(bytes.subarray(28 + size));
    assert.equal(this.data.length, bytes.readUInt32LE(20 + size));
    const {skins, meshes, nodes} = this.doc;
    assert.equal(skins.length, 1);
    assert.equal(meshes.length, 1);
    this.skin = skins[0];
    this.primitives = meshes[0].primitives;
    this.names = this.skin.joints.map(i => nodes[i].name);
    this.inverse = this.read(this.skin.inverseBindMatrices);
  }

  read(index) {
    const layout = this.doc.accessors[index];
    assert(!layout.sparse, 'Sparse layout not supported');
    const view = this.doc.bufferViews[layout.bufferView];
    const n = COMPONENT_WIDTH[layout.componentType] * TYPE_WIDTH[layout.type];
    const stride = view.byteStride ?? n;
    assert(stride>=n);
    const spec = view.extensions?.EXT_meshopt_compression;
    const start = layout.byteOffset ?? 0;
    const end = start + (layout.count - 1) * stride + n;
    assert(end <= view.byteLength);
    let decoded;
    if (!spec) {
      assert.equal(view.buffer, 0);
      const offset = view.byteOffset ?? 0;
      decoded = this.data.subarray(offset, offset + view.byteLength);
    } else {
      assert.equal(spec.buffer, 0);
      assert.equal(spec.byteStride,stride);
      const source = this.data.subarray(spec.byteOffset ?? 0, (spec.byteOffset ?? 0) + spec.byteLength);
      decoded = Buffer.alloc(spec.count * spec.byteStride);
      MeshoptDecoder.decodeGltfBuffer(decoded, spec.count, spec.byteStride, source, spec.mode, spec.filter);
    }
    if (stride===n) return decoded.subarray(start, end);
    const packed=Buffer.alloc(layout.count*n);
    for (let i=0;i<layout.count;i++) decoded.copy(packed,i*n,start+i*stride,start+i*stride+n);
    return packed;
  }

  attr(primitive, key) {
    return this.read(primitive.attributes[key]);
  }

  slots(primitive) {
    const {JOINTS_0, WEIGHTS_0} = primitive.attributes;
    for (const idx of [JOINTS_0, WEIGHTS_0]) {
      const {type, componentType} = this.doc.accessors[idx];
      assert.equal(type, 'VEC4');
      assert.equal(componentType, 5121);
    }
    assert.equal(this.doc.accessors[WEIGHTS_0].normalized, true);
    return [this.read(JOINTS_0), this.read(WEIGHTS_0)];
  }

  replaceRow(index, row, source, width) {
    const layout=this.doc.accessors[index];
    const view=this.doc.bufferViews[layout.bufferView];
    assert.equal(view.buffer,0);
    assert(!view.extensions);
    const at=(view.byteOffset??0)+(layout.byteOffset??0)+(view.byteStride??width)*row;
    source.copy(this.data,at,row*width,(row+1)*width);
  }

  append(data, layout) {
    assert.equal(this.data.length % 4, 0);
    const index = this.doc.bufferViews.length;
    this.doc.bufferViews.push({buffer:0, byteOffset:this.data.length, byteLength:data.length});
    this.data = Buffer.concat([this.data, data, Buffer.alloc((4 - data.length % 4) % 4)]);
    this.doc.buffers[0].byteLength = this.data.length;
    return this.doc.accessors.push({bufferView:index, ...layout}) - 1;
  }

  write(file) {
    const meta = Buffer.from(JSON.stringify(this.doc));
    const json = Buffer.concat([meta, Buffer.alloc((4 - meta.length % 4) % 4, 0x20)]);
    const header = Buffer.alloc(20);
    header.write('glTF');
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(28 + json.length + this.data.length, 8);
    header.writeUInt32LE(json.length, 12);
    header.write('JSON', 16);
    const bin = Buffer.alloc(8);
    bin.writeUInt32LE(this.data.length);
    bin.write('BIN\0', 4);
    fs.writeFileSync(file, Buffer.concat([header, json, bin, this.data]), {flag:'wx'});
  }
}

function collapsed(model, joints, weights, offset, collapse) {
  const terms = {};
  for (let k=offset; k<offset+4; k++) {
    if (!weights[k]) continue;
    const name = collapse?.get(model.names[joints[k]]) ?? model.names[joints[k]];
    assert(name, 'Invalid nonzero joint');
    terms[name] = (terms[name] ?? 0) + weights[k];
  }
  return terms;
}

function difference(x,y) {
  return [...new Set([...Object.keys(x),...Object.keys(y)])].reduce((sum,key)=>sum+Math.abs((x[key]??0)-(y[key]??0)),0);
}

function sameBody(af,r6,v5) {
  for (const [i, primitive] of r6.primitives.entries()) {
    const a = af.primitives[i], b = v5.primitives[i];
    for (const key of ['POSITION','NORMAL']) {
      assert(r6.attr(primitive,key).equals(af.attr(a,key)),`${i}: AF ${key} changed in R6`);
      for (const flag of ['type','componentType','normalized','count']) {
        assert.equal(v5.doc.accessors[b.attributes[key]][flag],r6.doc.accessors[primitive.attributes[key]][flag],
          `${i}: incompatible ${key} ${flag}`);
      }
    }
    assert(r6.read(primitive.indices).equals(af.read(a.indices)),`${i}: R6 topology differs from AF`);
    assert(v5.read(b.indices).equals(af.read(a.indices)),`${i}: V5 topology differs from AF`);
  }
  assert.deepEqual(r6.names.slice(0,PRIMARY), v5.names.slice(0,PRIMARY));
  assert.deepEqual(af.names, v5.names.slice(0,PRIMARY));
  assert(r6.inverse.subarray(0,PRIMARY*64).equals(v5.inverse.subarray(0,PRIMARY*64)), 'V5/R6 core bind matrices differ');
  assert(af.inverse.equals(v5.inverse.subarray(0,PRIMARY*64)), 'V5/AF core bind matrices differ');
}

function alignment(af,r6,v5) {
  const c = r6.doc.asset.extras.r7WeightSources = {v5:MODEL_HASHES.v5, r6:MODEL_HASHES.r6, af:MODEL_HASHES.af};
  assert.equal(r6.names.length,86);
  assert.equal(v5.names.length,38);
  const names = [...r6.names,...v5.names.slice(PRIMARY)];
  const id = new Map(names.map((name,i)=>[name,i]));
  assert.equal(id.size,names.length);
  const rows = [];
  for (const [i, primitive] of r6.primitives.entries()) {
    const [oldJ,oldW] = af.slots(af.primitives[i]);
    const [newJ,newW] = r6.slots(primitive);
    const [v5J,v5W] = v5.slots(v5.primitives[i]);
    const geometry=['POSITION','NORMAL'].map(key=>{
      const input=r6.attr(primitive,key), baseline=v5.attr(v5.primitives[i],key);
      return {key, input, baseline, width:input.length/(newW.length/4)};
    });
    const row = {primitive:i,material:r6.doc.materials[primitive.material].name,vertices:newW.length/4,
      directAFToR6Changes:0, directAFToV5Changes:0, v5PrimaryOnlyChanges:0,
      retainedR6WristRows:0, retainedNonR6V5HelperRows:0, alignedRowsDifferentFromR6:0,
      maximumAFToV5WeightL1:0, v5RestDiff:{POSITION:0,NORMAL:0},
      alignedRestRows:{POSITION:0,NORMAL:0}};
    for (let k=0;k<newW.length;k+=4) {
      const a = collapsed(af,oldJ,oldW,k), r = collapsed(r6,newJ,newW,k), v = collapsed(v5,v5J,v5W,k);
      const diff = difference(a,v);
      const wrist = Object.keys(r).some(name=>name.includes('WristR3_'));
      const v5Helper = Object.keys(v).some(name=>id.get(name)>=86);
      row.directAFToR6Changes += Number(difference(a,r)>0);
      row.directAFToV5Changes += Number(diff>0);
      row.v5PrimaryOnlyChanges += Number(!v5Helper && diff>0);
      row.maximumAFToV5WeightL1 = Math.max(row.maximumAFToV5WeightL1,diff/255);
      for (const {key,input,baseline,width} of geometry) {
        const j=k/4*width;
        if (input.subarray(j,j+width).equals(baseline.subarray(j,j+width))) continue;
        row.v5RestDiff[key]++;
        if (wrist) continue;
        r6.replaceRow(primitive.attributes[key],k/4,baseline,width);
        row.alignedRestRows[key]++;
      }
      if (wrist) {row.retainedR6WristRows++; continue;}
      row.retainedNonR6V5HelperRows += Number(v5Helper);
      if (!difference(r,v)) continue;
      row.alignedRowsDifferentFromR6++;
      for (let t=k;t<k+4;t++) {
        newJ[t] = v5W[t] ? id.get(v5.names[v5J[t]]) : 0;
        newW[t] = v5W[t];
      }
    }
    const position = r6.doc.accessors[primitive.attributes.POSITION];
    if (row.alignedRestRows.POSITION && (position.min || position.max)) {
      const bounds=[[],[]], data=r6.attr(primitive,'POSITION');
      for (let j=0;j<data.length;j+=6) for (let axis=0;axis<3;axis++) {
        const value=data.readInt16LE(j+axis*2);
        bounds[0][axis]=Math.min(bounds[0][axis]??Infinity,value);
        bounds[1][axis]=Math.max(bounds[1][axis]??-Infinity,value);
      }
      [position.min,position.max]=bounds;
    }
    rows.push(row);
  }
  const skeleton = r6.doc.nodes[r6.skin.skeleton];
  for (const nodeIndex of v5.skin.joints.slice(PRIMARY)) {
    const source = v5.doc.nodes[nodeIndex];
    assert(!source.children && !source.mesh && !source.skin, 'Unexpected V5 helper node');
    const mapped = r6.doc.nodes.push(source) - 1;
    skeleton.children.push(mapped);
    r6.skin.joints.push(mapped);
  }
  r6.skin.inverseBindMatrices = r6.append(Buffer.concat([r6.inverse,v5.inverse.subarray(PRIMARY*64)]),
    {componentType:5126,count:names.length,type:'MAT4'});
  return {names, rows, sources:c};
}

function patches(v5, out, aligned) {
  const primitive = v5.primitives.find(p=>v5.doc.materials[p.material].name==='pants');
  const [joints,weights] = v5.slots(primitive);
  const fingerprints = [];
  for (const [name,expected] of Object.entries(PATCH_HASHES)) {
    const target = path.join(repo, 'tools/v5/runtime/model',name+'.weights.json');
    const data = fs.readFileSync(target);
    assert.equal(sha(data),expected,`${name}: unexpected archived V5 patch`);
    const patch = JSON.parse(data);
    assert.equal(patch.format, 'v5-crotchfix-weights@1');
    assert.deepEqual(patch.bones,v5.names);
    assert.equal(patch.vertexCount,weights.length/4);
    assert.equal(patch.v.length%9,0);
    let check = 0;
    const rows=[];
    for (let k=0;k<patch.v.length;k+=9) {
      const [i,...fields] = patch.v.slice(k,k+9);
      assert(Number.isInteger(i) && i>=0 && i<patch.vertexCount);
      for (let c=0;c<4;c++) check += (i%97+1)*(c+1)*Math.round(weights[4*i+c]*1000/255)*(joints[4*i+c]+1);
      const mapped = fields.slice(0,4).map((bone,c)=>{
        if (!fields[4+c]) return 0;
        const at = aligned.names.indexOf(v5.names[bone]);
        assert(at>=0 && at<PRIMARY, `${name}: unexpected nonprimary weight in pants`);
        return at;
      });
      assert.equal(fields.slice(4).reduce((a,b)=>a+b,0),255,`${name} f${i}: weight sum`);
      rows.push(i,...mapped,...fields.slice(4));
    }
    assert.equal(check,patch.origChecksum,`${name}: original V5 checksum`);
    const file=path.join(out,name+'.r7-weights.json');
    const value={format:'posehub.r7-v5-pants-weights/1',sourceSha256:sha(data),vertexCount:patch.vertexCount,
      boneNames:aligned.names,baseOriginalChecksum:patch.origChecksum,v:rows};
    fs.writeFileSync(file,JSON.stringify(value)+'\n',{flag:'wx'});
    fingerprints.push({name,sha256:sha(fs.readFileSync(file)),sourceSha256:sha(data),vertices:rows.length/9});
  }
  return fingerprints;
}

const out=path.resolve(destination);
const [af,r6,v5]=['af','r6','v5'].map(k=>new Model(MODEL_PATHS[k],MODEL_HASHES[k]));
sameBody(af,r6,v5);
const aligned=alignment(af,r6,v5);
fs.mkdirSync(out,{recursive:false});
const output=path.join(out,'coach-r7-v5-hybrid.glb');
r6.write(output);
const report={format:'posehub.r7-v5-weight-build/1',sources:aligned.sources,
  candidate:{file:path.basename(output),sha256:sha(fs.readFileSync(output)),bones:aligned.names.length,
    v5RetainedDriverBones:aligned.names.slice(86),r6RetainedDriverBones:64},
  shared:{primitives:r6.primitives.length,triangleIndexOrder:true,primaryInverseBind:true},
  primitives:aligned.rows,patches:patches(v5,out,aligned)};
fs.writeFileSync(path.join(out,'weight-build.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(report));
