#!/usr/bin/env node
// Video clip library r1 (2026-12-01): V5 masters of a Pose Studio breaking anim (托马斯全旋 flare-arm8legs-v3r3 …) for the clip library.
// Copy of the master step of tools/v5/breaking/render-move.mjs (that file, move.js, render-thomas.mjs and merge-shadow.py are untouched),
// with library options instead of the fixed Thomas look:
//   node tools/vid-library-r1/breaking/render-vid-move.mjs --root <run-dir> --id <render-id> --anim <repo-relative anim json>
//        [--cam v0|px,py,pz,tx,ty,tz,fov] [--step 1|2] [--hair none|spiky] [--fx all|shadow] [--win x,y,w] [--size 1080] [--frames 0,40,80]
//   --step: video frame k = anim frame (k*step) mod count; anim 120 fps -> step 1 = 0.25x of the move, step 2 = the app's 0.5x.
//           One loop = count/step video frames (+ the endpoint frame = frame 0 again, for the seam check).
//   --fx shadow: page ?fxgroup=0 (no flame trails / stars / contact rings; the hard ground shadow stays); --fx all = as render-move.mjs.
//   --win: image window in px of the 1080 view (camera.setViewOffset, same camera, a crop of a wider render), as render-move.mjs.
//   --frames: sandbox preview only (subset of video frames, writes <root>/_preview/<id>/k-NNNN.png straight-alpha composites, no masters).
// Per frame (as render-move.mjs): three passes bodyL / bodyD / shadow -> tools/v5/thomas/merge-shadow.py -> masters/<id>/v5-toon/body/
// m-NNNN.png + layer-manifest.json (+ a "vid" block with the real options) + v5-pose.json. Resumable: complete masters are kept.
// Last stdout line = one JSON. Exit 0 ok, 1 usage / preflight, 3 render failed.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../..');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
const ID=opt('--id'),ANIM=opt('--anim'),ROOTOUT=opt('--root');
if(!ID||!ANIM||!ROOTOUT||!/^[a-z0-9][a-z0-9_-]*$/.test(ID))done({ok:false,report:'用法: render-vid-move.mjs --root <run-dir> --id <id> --anim <anim.json> [--cam ..] [--step 1|2] [--hair none] [--fx shadow] [--win x,y,w]'},1);
const STEP=+opt('--step','2'),HAIR=opt('--hair','none'),FX=opt('--fx','shadow'),CAM=opt('--cam','v0'),size=+opt('--size','1080');
if(![1,2].includes(STEP)||!['all','shadow'].includes(FX)||!['none','spiky','mid','beanie'].includes(HAIR))done({ok:false,report:'bad --step/--fx/--hair'},1);
const animJ=JSON.parse(fs.readFileSync(path.join(ROOT,ANIM),'utf8'));
if(animJ.count%STEP)done({ok:false,report:'anim count not divisible by step'},1);
const N=animJ.count/STEP;
const WIN=opt('--win')?Object.fromEntries(opt('--win').split(',').map((v,i)=>[['x','y','w'][i],+v])):{x:0,y:0,w:1080};
const preview=opt('--frames')?opt('--frames').split(',').map(Number):null;
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const out=path.resolve(ROOTOUT),mdir=path.join(out,'masters',ID),work=path.join(out,'_move-work',ID);
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
if(!preview&&fs.existsSync(path.join(mdir,'layer-manifest.json')))done({ok:true,skipped:true,id:ID,report:`${ID}：母帧已完成，跳过`},0);
if(!preview&&fs.existsSync(mdir)){const q=path.join(out,'_quarantine',`${ID}_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(mdir,path.join(q,'masters'));}
fs.mkdirSync(work,{recursive:true});
const t0=Date.now();
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
if(C.playwright_browsers_path)process.env.PLAYWRIGHT_BROWSERS_PATH=C.playwright_browsers_path;
const {chromium}=await import(pathToFileURL(C.playwright_module).href);
const cargs=Array.isArray(C.chromium_args)?C.chromium_args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'];
const b=await chromium.launch({args:cargs,...(C.chromium_channel?{channel:C.chromium_channel}:{})});
const errs=[],poses=[];let info;
try{
  const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text());});
  const qs=new URLSearchParams({anim:'/'+ANIM,hair:HAIR,size:String(size),vx:String(WIN.x*size/1080),vy:String(WIN.y*size/1080),vw:String(WIN.w*size/1080),bgL:TH_L,bgD:TH_D,cam:CAM,...(FX==='shadow'?{fxgroup:'0'}:{})});
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/vid-library-r1/breaking/move-vid.html?${qs}`);
  await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
  info=await p.evaluate(()=>({...__T.info,fx:{casters:__T.info.fx.casters},count:__T.count,fps:__T.fps}));
  if(info.count!==animJ.count||info.fps!==120||info.hair!==HAIR||!info.shadow||info.wrist?.length!==2||info.fxgroup!==(FX==='all'))throw Error('unexpected page state '+JSON.stringify(info));
  fs.writeFileSync(path.join(work,'info.json'),JSON.stringify(info));
  const ks=preview??Array.from({length:N+1},(_,k)=>k);
  for(const k of ks){const f=(k*STEP)%info.count;
    for(const pass of ['bodyL','bodyD','shadow']){const fn=path.join(work,`${pass}-${String(k).padStart(4,'0')}.png`);
      const url=await p.evaluate(([f,pass])=>__T.frame(f,pass),[f,pass]);fs.writeFileSync(fn,Buffer.from(url.split(',')[1],'base64'));}
    poses.push({frame:k,anim:f,...await p.evaluate(f=>__T.pose(f),f)});
    if(errs.length)throw Error('page errors: '+errs.join(' | '));
    console.log(JSON.stringify({event:'frame',id:ID,frame:k,ms:Date.now()-t0}));}
}catch(e){await b.close();srv.close();done({ok:false,id:ID,report:`${ID}：渲染失败 ${String(e.message||e).slice(0,300)}`},3);}
await b.close();srv.close();
const mx=Math.max(...poses.map(x=>x.spread));fs.writeFileSync(path.join(work,'spread.json'),JSON.stringify(poses.map(x=>+(x.spread/mx).toFixed(6))));
fs.writeFileSync(path.join(work,'pose.json'),JSON.stringify({format:'pose-hub-v5-pose@1',actionId:ID,fps:30,frames:poses}));
if(preview){
  // sandbox preview: matte + shadow per previewed frame (same merge as production), written as k-NNNN.png under _preview/<id>
  const pv=path.join(out,'_preview',ID);fs.mkdirSync(pv,{recursive:true});
  const m=spawnSync(PY,['-c',`import sys,importlib.util,numpy as np
from pathlib import Path
from PIL import Image
s=importlib.util.spec_from_file_location('ms',sys.argv[1]);ms=importlib.util.module_from_spec(s);s.loader.exec_module(ms)
w=Path(sys.argv[2]);BL,BD=ms.hexrgb(sys.argv[3]),ms.hexrgb(sys.argv[4])
for k in map(int,sys.argv[6].split(',')):
    A=ms.matte(w,k,BL,BD);B=np.asarray(Image.open(w/f'shadow-{k:04d}.png').convert('RGBA'),np.float32)
    near=np.linalg.norm(B[...,:3]-ms.NEAR,axis=-1)<np.linalg.norm(B[...,:3]-ms.FAR,axis=-1);sa=B[...,3]/255*np.where(near,ms.A_NEAR,ms.A_FAR)
    aa=A[...,3];oa=aa+sa*(1-aa);rgb=(A[...,:3]*aa[...,None]+(ms.INK/255)*(sa*(1-aa))[...,None])/np.maximum(oa,1e-6)[...,None]
    Image.fromarray(np.clip(np.rint(np.dstack([rgb,oa])*255),0,255).astype(np.uint8),'RGBA').save(Path(sys.argv[5])/f'k-{k:04d}.png')`,
    path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),work,TH_L,TH_D,pv,preview.join(',')],{encoding:'utf8'});
  if(m.status!==0)done({ok:false,report:'preview merge failed '+(m.stderr||'').slice(-300)},3);
  done({ok:true,preview:pv,id:ID,frames:preview,info},0);
}
const m=spawnSync(PY,[path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),'--work',work,'--bg-light',TH_L,'--bg-dark',TH_D,'--root',out,'--id',ID,'--frames',String(N),'--size',String(size)],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
if(m.status!==0)done({ok:false,id:ID,report:`${ID}：合成投影失败 `+(m.stderr||'').slice(-300)},3);
// merge-shadow.py writes the Thomas look strings; record what was really rendered (manifest stays the marker of complete masters)
const mf=path.join(mdir,'layer-manifest.json'),man=JSON.parse(fs.readFileSync(mf,'utf8'));
const SRC=['tools/vid-library-r1/breaking/render-vid-move.mjs','tools/vid-library-r1/breaking/move-vid.js','tools/vid-library-r1/breaking/move-vid.html',ANIM,
  'tools/v5/thomas/merge-shadow.py','tools/v5/runtime/toon-r6.js','tools/v5/runtime/fx.js','tools/v5/runtime/wristfix-r2.js','tools/v5/runtime/model/coach-v3r3-wristfix.glb'];
man.recipe={path:ANIM,sha256:sha(fs.readFileSync(path.join(ROOT,ANIM)))};
man.productionModel=`coach-v3r3-wristfix@v5-toon + hair ${HAIR} + fx ${FX==='all'?'all':'ground shadow only'}`;
man.camera=`fixed (${CAM==='v0'?'anim.cams.v0':'cam '+CAM}; window ${WIN.x},${WIN.y},${WIN.w})`;
man.vid={library:'vid-library-r1',render:ID,anim:ANIM,step:STEP,speed:`${0.5*STEP/2}x of the move (app 0.5x = step 2)`,hair:HAIR,fx:FX,cam:info.cam,win:WIN,
  renderSha256:Object.fromEntries(SRC.map(f=>[f,sha(fs.readFileSync(path.join(ROOT,f)))]))};
fs.writeFileSync(mf,JSON.stringify(man,null,1)+'\n');
done({ok:true,id:ID,frames:N+1,seconds:Math.round((Date.now()-t0)/1000),report:`${ID}：母帧 ${N+1} 帧完成`},0);
