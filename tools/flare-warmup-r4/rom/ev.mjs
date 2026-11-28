// Flare 练前热身 r4 (2026-11-27; copy of the fingers-out r1 tool) ROM pre-check: one recipe scene per job, the ROM.md r1.1 read-outs measured AFTER a render of each
// frame (the runtime spreads hand twist along the forearm only while drawing). Read-only metrics, unchanged files:
//   tools/elbow-handoff-1109/elbow-fix/metric2.js     elbow min section ratio (ratio), near-body vertex count (near), lowest skin (minY)
//   tools/elbow-handoff-1109/elbow-fix/sh/metric3.js  shoulder section / R5 / flips / cross-shoulder twist (shTw)
//   tools/rom-spec/wrist-metric4.js                   wrist section (wr4)
//   tools/rom-spec/metric5.js                         elbow-segment twist elTw, hand-vs-forearm twist htw5 (foreTot = |elTw + htw5|)
// node tools/flare-warmup-r4/rom/ev.mjs --jobs jobs.json --out X.jsonl   jobs=[{id, recipe, name, dense?:81}]  (Vite on config app_url)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..')+'/';
const {loadRecipe,openScene,stageAt}=await import(R+'tools/action-package-v3/recipe-scene.mjs');
const {loadTheme}=await import(R+'drill-anim/lib/config.mjs');
const rd=p=>fs.readFileSync(R+p,'utf8');
const M={m2:rd('tools/elbow-handoff-1109/elbow-fix/metric2.js'),m3:rd('tools/elbow-handoff-1109/elbow-fix/sh/metric3.js'),
  m4:rd('tools/rom-spec/wrist-metric4.js'),m5:rd('tools/rom-spec/metric5.js')};
const a=process.argv.slice(2),o={};for(let i=0;i<a.length;i+=2)o[a[i].replace(/^--/,'')]=a[i+1];
const jobs=JSON.parse(fs.readFileSync(o.jobs,'utf8'));
for(const j of jobs){let browser;const t0=Date.now();
  try{const loaded=await loadRecipe(path.isAbsolute(j.recipe)?j.recipe:R+j.recipe);const S=loaded.source;const D=S.timeline.duration;const n=j.dense||81;
    const ts=new Set(Array.from({length:n},(_,i)=>+(i*D/n).toFixed(3)));for(const k of S.keyFrames||[])ts.add(+(+k).toFixed(3));
    const times=[...ts].filter(t=>t>=0&&t<=D).sort((x,y)=>x-y);
    const op=await openScene(loaded,{size:96,theme:loadTheme(),report:{pageErrors:[]}});browser=op.browser;const page=op.page;
    await page.evaluate(m=>{for(const [k,x] of Object.entries(m))window['__fo_'+k]=eval('('+x+')');},M);
    const rows=[];let warm=null;
    for(const t of times){const st=await stageAt(page,S,t,warm);warm=st.x;
      const r=await page.evaluate(()=>{const vw=flareInspector.viewer,sc=vw.scene,prev=sc.onAfterRender;let val;
        sc.onAfterRender=function(...q){prev?.apply(this,q);const m2=__fo_m2();delete m2.restInfo;val={m2,m3:__fo_m3(),m4:__fo_m4(),m5:__fo_m5()};};
        try{vw.renderer.render(sc,vw.camera);}finally{sc.onAfterRender=prev;}return val;});
      for(const s of ['left','right'])if(r.m2[s])delete r.m2[s].pos;
      rows.push({t,warn:st.warn?.length||0,warnText:st.warn||[],joints:st.joints,...r});}
    fs.appendFileSync(o.out,JSON.stringify({id:j.id,name:j.name,recipe:j.recipe,rows})+'\n');console.log(j.id,j.name,'ok',rows.length,((Date.now()-t0)/1000).toFixed(0)+'s');
  }catch(e){console.log(j.id,j.name,'ERR',String(e.stack||e).slice(0,600));}
  finally{if(browser){try{browser.process?.()?.kill('SIGKILL');}catch{}await Promise.race([browser.close().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);}}
}
console.log('EV DONE');
