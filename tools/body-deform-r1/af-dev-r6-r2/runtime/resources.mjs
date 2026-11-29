const shared = {
  model: ['af-r5-coach-palm.glb','3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77'],
  hair: ['af-r5-hair-v3r5.glb','4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b'],
  outline: ['af-r5-toon-outline.bin','9b3f85127733548bc5752e4f551bed7fe148884fe20dc92d2ce8dd3521f60958'],
  topologyManifest: ['af-r5-r7-topology.json','ad640acee68572132b228bfb398805aac956a0154f055e36a4a722c47a49a55e'],
  topology: ['af-r5-r7-topology.bin','405026bb7f5d897fb2ad07f77abd5726f06e375577d090969e4b02782af565d2'],
  solver: ['af-r5-r7-solver.wasm','cbc8454dc7c6b96cb069a042cb4ba5bec0826bfce889eb53f6bf7a181893881e'],
  surface: ['af-r6-surface.zst','935e9708892fbf8c4d95328cf41d9a31333649102b009cce9bc235a47f8abdce']
};
export const modelHash = shared.model[1];
export const defaultTrack = 'assets/breaking-airflare-r9g-r5.source.json';
export const defaultHelper = 'assets/breaking-airflare-r9g-r5.helper.json';

export function asBytes(value) {
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer,value.byteOffset,value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  throw TypeError('Expected an ArrayBuffer or typed array');
}
export function asBuffer(bytes) {
  return bytes.byteOffset===0 && bytes.byteLength===bytes.buffer.byteLength
    ? bytes.buffer : bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
export async function sha256(bytes) {
  if (!globalThis.crypto?.subtle) throw Error('SHA-256 requires Web Crypto in the host');
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('');
}
async function httpBytes(url) {
  const response=await fetch(url);
  if (!response.ok) throw Error('HTTP '+response.status+' loading '+url.href);
  return response.arrayBuffer();
}
export function resources({baseURL,packRoot=baseURL ?? new URL('../',import.meta.url),readBytes=httpBytes}={}) {
  const root=new URL(packRoot,import.meta.url);
  if (!root.pathname.endsWith('/')) root.pathname+='/';
  async function read(path) {
    return asBytes(await readBytes(new URL(path,root)));
  }
  async function json(value) {
    if (value && typeof value.path==='string' && Number.isSafeInteger(value.bytes) && typeof value.sha256==='string') {
      const bytes=await read(value.path);
      if(bytes.byteLength!==value.bytes || await sha256(bytes)!==value.sha256) throw Error('Checksum mismatch for '+value.path);
      return JSON.parse(new TextDecoder().decode(bytes));
    }
    if (typeof value==='string' || value instanceof URL) {
      return JSON.parse(new TextDecoder().decode(await read(value)));
    }
    return value;
  }
  async function verified(key) {
    const [file,hash]=shared[key];
    const bytes=await read('assets/'+file);
    if (await sha256(bytes)!==hash) throw Error('Checksum mismatch for '+file);
    return bytes;
  }
  return {root,readBytes,read,json,verified};
}
