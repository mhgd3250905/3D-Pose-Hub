import {createBakedBlocks} from './block-runtime.mjs';

export {createBakedBlocks};

// Full residency for offline comparison and arbitrary synchronous test seeks.
// The mobile player calls createBakedBlocks, prepare and releaseExcept directly.
export async function decodeBakedTrack(rig, track, manifest, readBytes) {
  const player = await createBakedBlocks(rig, track, manifest, readBytes);
  try {
    for (const chunk of manifest.chunks) await player.prepare(chunk.first);
    return player;
  } catch (error) {
    player.dispose();
    throw error;
  }
}

export async function loadBakedTrack(rig, track, manifestUrl) {
  const url = new URL(manifestUrl, globalThis.location.href);
  async function read(path) {
    const response = await fetch(path);
    if (!response.ok) throw Error('Baked data HTTP ' + response.status + ' ' + path);
    return response;
  }
  const manifest = await (await read(url)).json();
  return decodeBakedTrack(rig, track, manifest, async file => (await read(new URL(file, url))).arrayBuffer());
}
