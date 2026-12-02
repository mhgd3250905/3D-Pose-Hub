// Injected only by the USB loopback benchmark server into its own preview page.
const step = Number(new URL(location).searchParams.get('qaStep'));
const started = performance.now();
let lock;
try {
  while (!window.afReview) {
    if (performance.now()-started>120000) throw Error('Player did not become ready: '+document.querySelector('#status')?.textContent);
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  const {actor,renderer,track}=window.afReview;
  const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
  const mode=document.querySelector('#variant').value;
  if (Boolean(actor.appearance)!==(mode==='r6')) throw Error('Wrong appearance for '+mode);
  const assets={};
  if (mode==='r6') {
    const resources=new Set(performance.getEntriesByType('resource').map(entry=>entry.name));
    for (const href of resources) {
      const u=new URL(href);
      if (u.origin!==location.origin || !/^\/round6\/(?:runtime|model)\//.test(u.pathname)) continue;
      const res=await fetch(u,{cache:'no-cache'});
      if (!res.ok) throw Error('Candidate fetch failed');
      const bytes=await res.arrayBuffer(), hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      assets[u.pathname]={bytes:bytes.byteLength,sha256:Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')};
    }
  }
  const receipt={step,mode,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,assets,
    gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    frames:track.frames.length,fps:track.fps,visible:document.visibilityState,agent:navigator.userAgent};
  lock=await navigator.wakeLock.request('screen');
  document.querySelector('#loop').checked=true;
  document.querySelector('#play').click();
  const response=await fetch('/_r6/segment',{method:'POST',body:JSON.stringify(receipt)});
  if (!response.ok) throw Error('Phone benchmark stopped');
  const next=await response.json();
  window.afReview.pause();
  await lock.release();
  if (next.url) location.replace(next.url);
} catch (error) {
  window.afReview?.pause();
  if (lock && !lock.released) await lock.release();
  document.querySelector('#status').textContent=String(error);
  await fetch('/_r6/error',{method:'POST',body:JSON.stringify({step,error:String(error)})}).catch(()=>{});
}
