// The page stays visible in Android Chrome. No synthetic CPU/GPU throttle.
function distribution(values) {
  const sorted = [...values].sort((a,b)=>a-b);
  const pct = q => sorted[Math.max(0,Math.ceil(sorted.length*q)-1)] ?? null;
  return {n:values.length,p50:pct(.5),p95:pct(.95),max:pct(1)};
}

export async function measure(review) {
  const {actor,track,draw,renderer,pause} = review;
  pause();
  const raf = () => new Promise(resolve=>requestAnimationFrame(resolve));
  const last = track.frames.length-1;
  const gl = renderer.getContext();
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const rounds = 3;
  const duration = last*1000/track.fps;
  const intervals=[], stamps=[], cpu=[], r7=[], v31=[];
  const counts=[];
  for (let loop=-1; loop<rounds; loop++) {
    await draw(0);
    const startStamp = await raf();
    let prevStart = performance.now(), prevStamp=startStamp, lastDrawn=0, samples=0;
    while (lastDrawn<last) {
      const stamp=await raf();
      if (document.visibilityState!=='visible' || gl.isContextLost()) throw Error('Preview lost visibility or GPU context');
      const frame = Math.min(last,Math.floor((stamp-startStamp)*track.fps/1000));
      if (frame<=lastDrawn) continue;
      const start=performance.now();
      await draw(frame);
      const end=performance.now();
      if (loop>=0 && samples>0) {
        intervals.push(start-prevStart);
        stamps.push(stamp-prevStamp);
        cpu.push(end-start);
        if (actor.layers.length) {
          r7.push(actor.layers[0].stats.ms);
          v31.push(actor.layers[1].stats.ms);
        }
      }
      prevStart=start; prevStamp=stamp; lastDrawn=frame; samples++;
    }
    if (loop>=0) counts.push(samples);
  }
  return {
    sourceHz:track.fps, sourceFrames:track.frames.length, nominalLoopMs:duration, measuredLoops:counts,
    frameStartMs:distribution(intervals), rafStampMs:distribution(stamps), submitMs:distribution(cpu),
    over33Ms:intervals.filter(x=>x>33).length,
    firstLayerMs:distribution(r7), secondLayerMs:distribution(v31),
    buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
    gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    streaming:review.player.stats ? {...review.player.stats} : null,
    thermalNote:'Unpaced requestAnimationFrame, real-time AF clock, first loop warmup; excludes loop boundaries',
  };
}
