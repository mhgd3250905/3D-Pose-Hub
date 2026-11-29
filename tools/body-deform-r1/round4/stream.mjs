// Keep an active block and one look-ahead block. Files may be served by the
// phone's local asset router or by the public static preview.
export function streamBlocks(track, manifest, decoder) {
  const {chunks}=manifest;
  const byFrame=new Int32Array(track.frames.length);
  let nextFrame=0;
  for (const [i,chunk] of chunks.entries()) {
    if (chunk.first!==nextFrame || !Number.isInteger(chunk.count) || chunk.count<1 ||
        nextFrame+chunk.count>byFrame.length) throw Error('Invalid baked block directory');
    byFrame.fill(i,chunk.first,chunk.first+chunk.count);
    nextFrame+=chunk.count;
  }
  if (nextFrame!==byFrame.length) throw Error('Incomplete baked block directory');
  let focus=-1, wanted=new Set(), generation=0, queue=Promise.resolve();
  const ready=new Set(), pending=new Map();
  const stats={blocks:chunks.length,decoder:decoder.decoderKind,loads:0,peakResidentBlocks:0,waits:0};
  function select(i) {
    if (focus===i) return;
    focus=i; generation++;
    wanted=new Set([i,(i+1)%chunks.length]);
    trim();
  }
  function trim() {
    for (const i of ready) if (!wanted.has(i)) ready.delete(i);
    decoder.releaseExcept([...wanted].map(i=>chunks[i].first));
  }
  function load(i) {
    if (ready.has(i)) return Promise.resolve();
    if (pending.has(i)) return pending.get(i);
    const op=queue.then(async()=>{
      if (!wanted.has(i)) return;
      await decoder.prepare(chunks[i].first);
      stats.loads++;
      ready.add(i);
      trim();
      stats.peakResidentBlocks=Math.max(stats.peakResidentBlocks,ready.size);
    }).finally(()=>pending.delete(i));
    pending.set(i,op);
    queue=op.catch(()=>{});
    return op;
  }
  function index(frame) {
    if (!Number.isInteger(frame) || frame<0 || frame>=byFrame.length) throw RangeError('Invalid source frame');
    return byFrame[frame];
  }
  function prefetch() {
    // A failed speculative fetch is retried if playback actually reaches it.
    load((focus+1)%chunks.length).catch(()=>{});
  }
  return {
    manifest,stats,get frame(){return decoder.frame;},
    dispose(){generation++;wanted.clear();ready.clear();decoder.dispose?.();},
    ready(frame){return ready.has(index(frame));},
    async prepare(frame) {
      const i=index(frame);
      select(i);
      const version=generation;
      if (!ready.has(i)) stats.waits++;
      await load(i);
      if (version!==generation) return false;
      prefetch();
      return true;
    },
    advance(frame) {
      const i=index(frame);
      const changed=focus!==i;
      select(i);
      if (!ready.has(i)) throw Error('Baked frame was not prepared');
      decoder.advance(frame);
      if (changed) prefetch();
    },
  };
}

export async function openBakedStream(rig,track,manifestUrl) {
  const {createBakedBlocks}=await import('./bake/runtime.mjs');
  const fetchOk=async url=>{
    const r=await fetch(url);
    if(!r.ok) throw Error('HTTP '+r.status+' '+url);
    return r;
  };
  const manifest=await (await fetchOk(manifestUrl)).json();
  const remote=!['127.0.0.1','localhost','[::1]'].includes(manifestUrl.hostname);
  // A network demo can need much longer than 5.5 s to fetch one whole track.
  // Cache compressed bytes on disk; decoded geometry keeps the two-block limit.
  const cache=remote && globalThis.caches ? await caches.open('posehub-af-review-v2').catch(()=>null) : null;
  const requests=new Map();
  async function source(file) {
    const url=new URL(file,manifestUrl);
    if (cache) {
      const hit=await cache.match(url);
      if (hit) return hit.arrayBuffer();
    }
    const response=await fetchOk(url);
    if (cache) await cache.put(url,response.clone()).catch(()=>{});
    return response.arrayBuffer();
  }
  function read(file) {
    if (!remote) return fetchOk(new URL(file,manifestUrl)).then(r=>r.arrayBuffer());
    if (!requests.has(file)) requests.set(file,source(file).finally(()=>requests.delete(file)));
    return requests.get(file);
  }
  const decoder=await createBakedBlocks(rig,track,manifest,read);
  const player=streamBlocks(track,manifest,decoder);
  await player.prepare(0);
  if (remote) player.bufferNetworkTrack=async progress=>{
    const total=manifest.chunks.length;
    let assigned=0, complete=0;
    async function lane() {
      while (assigned<total) {
        await read(manifest.chunks[assigned++].file);
        progress(++complete,total);
      }
    }
    await Promise.all([lane(),lane()]);
  };
  return player;
}
