// Expand the source's meshopt views without reindexing or changing its attributes.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { MeshoptDecoder } from '../v5/runtime/vendor/meshopt_decoder.module.js';

const [source, output] = process.argv.slice(2);
const input = fs.readFileSync(source);
const fingerprint = createHash('sha256').update(input).digest('hex');
if (fingerprint !== 'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52')
  throw Error('Expected approved coach-v3r3.glb');
const jsonSize = input.readUInt32LE(12);
const doc = JSON.parse(input.toString('utf8', 20, 20 + jsonSize));
const binary = input.subarray(28 + jsonSize);
const chunks = [];
let byteOffset = 0;
await MeshoptDecoder.ready;
for (const view of doc.bufferViews) {
  const compressed = view.extensions?.EXT_meshopt_compression;
  let data;
  if (compressed) {
    data = Buffer.alloc(compressed.count * compressed.byteStride);
    const sourceData = binary.subarray(compressed.byteOffset, compressed.byteOffset + compressed.byteLength);
    MeshoptDecoder.decodeGltfBuffer(data, compressed.count, compressed.byteStride, sourceData, compressed.mode, compressed.filter);
    delete view.extensions;
  } else {
    if (view.buffer !== 0) throw Error('Unexpected buffer');
    data = binary.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
  }
  view.buffer = 0;
  view.byteOffset = byteOffset;
  chunks.push(data);
  const pad = Buffer.alloc((4 - data.length % 4) % 4);
  chunks.push(pad);
  byteOffset += data.length + pad.length;
}
doc.buffers = [{ byteLength: byteOffset }];
doc.extensionsUsed = doc.extensionsUsed.filter(x => x !== 'EXT_meshopt_compression');
doc.extensionsRequired = doc.extensionsRequired.filter(x => x !== 'EXT_meshopt_compression');
doc.asset.extras = { sourceSha256: fingerprint };
const encoded = Buffer.from(JSON.stringify(doc));
const json = Buffer.concat([encoded, Buffer.alloc((4 - encoded.length % 4) % 4, 32)]);
const header = Buffer.alloc(20);
header.write('glTF');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + json.length + byteOffset, 8);
header.writeUInt32LE(json.length, 12);
header.write('JSON', 16);
const binaryHeader = Buffer.alloc(8);
binaryHeader.writeUInt32LE(byteOffset);
binaryHeader.write('BIN\0', 4);
fs.writeFileSync(output, Buffer.concat([header, json, binaryHeader, ...chunks]), { flag: 'wx' });
