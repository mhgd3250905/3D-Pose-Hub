import {applySample} from '../rig.mjs';

function stats(values) {
  const sorted = [...values].sort((a,b) => a-b);
  const at = p => sorted[Math.floor((sorted.length-1)*p)];
  return {n: sorted.length, mean: values.reduce((a,b)=>a+b,0)/values.length, p50: at(.5), p95: at(.95)};
}

// Called on a dedicated page. The second pass reads one framebuffer pixel to
// wait for submitted draws; this includes the synchronization/resolve cost.
export function benchmark({actor,renderer,camera,track}) {
  const now = () => performance.now();
  const gl = renderer.getContext(), pixel = new Uint8Array(4);
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  const pose = i => applySample(actor.rig,track.frames[i]);
  const drive = i => actor.driver?.update({discontinuity:i===0});
  const draw = () => renderer.render(actor.scene,camera);
  const sync = () => gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  const total = track.frames.length;
  for (let i=0; i<32; i++) { pose(i); drive(i); draw(); }
  sync();
  // Summing all source ticks gives a usable mean below the resolution of an
  // individual timer read. The two timing reads also run for the baseline.
  const driverSweeps = [];
  for (let pass=0; pass<7; pass++) {
    let milliseconds = 0;
    for (let i=0; i<total; i++) {
      pose(i); const start = now(); drive(i); milliseconds += now()-start;
    }
    driverSweeps.push(milliseconds/total);
  }
  const run = waitForGpu => {
    const times=[], corrections=[];
    for (let frame=0; frame<total; frame+=2) {
      const start=now();
      if (frame>0) { pose(frame-1); drive(frame-1); }
      pose(frame); drive(frame); draw();
      if (waitForGpu) sync();
      times.push(now()-start);
      corrections.push(actor.layers.reduce((ms,layer)=>ms+Number(layer.stats.ms||0),0));
      if (actor.layers.some(layer=>layer.stats.err)) throw Error('Layer update failed');
    }
    return {frameMs:stats(times),crotchLayersMs:stats(corrections)};
  };
  const submit = run(false);
  sync();
  return {gpu,sourceHz:track.fps,displayPassHz:track.fps/2,driverMsPerSourceTick:stats(driverSweeps),
          submit,synchronized:run(true),drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          draws:renderer.info.render.calls,trianglesIncludingInk:renderer.info.render.triangles};
}
