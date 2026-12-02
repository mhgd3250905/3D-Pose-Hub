#!/usr/bin/env node
// Video clip library r8 (2026-12-02): Air Flare (breaking-airflare) endless loop for the clip library — V5 masters per camera + per-frame
// keypoints (3D world + projected px). Copy of tools/vid-library-r1/breaking/render-vid-move.mjs (untouched) with the AF body of the
// published r2-v35 loop video instead of the V5 Thomas body:
//   page tools/vid-library-r8/page/move-af-vid.html = tools/airflare-loop/page/move-airflare-loop.* + 3 VID-R8 blocks (make_page.py --check);
//   body = r2-v34 AF approved body (coach-v3r3 ce9b7f1f + toon-r5 49e49946 + crotchfix r7 6236b03d + v3.1 0eabfa49 + fx.js c08ec4b6, no
//   wristfix), toon-r5 / crotchfix / hair served from tools/airflare-r2-v34/page/ (same ALIAS as render-airflare-loop.mjs, untouched).
//   track (--track r9g, default) = the current pack's motionTrack.loop r9g-loop-r1 (tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json, sha 31441f4b…),
//   video frame k = loop frame (k*STEP) mod 248, STEP 2 = app 0.5x = 124 frames (+ endpoint k=124 = loop frame 0, for the seam check).
//   node tools/vid-library-r8/render-af-vid.mjs --root <run-dir> --id <render-id> [--cam v0|px,py,pz,tx,ty,tz,fov] [--hair none|spiky]
//        [--fx shadow|all] [--track r9g|r9f] [--win x,y,w] [--size 1080] [--frames 0,62,123]   (sandbox preview)   [--keypoints]   (no image: keypoints.json)
// Masters: <root>/masters/<id>/v5-toon/body/m-NNNN.png + layer-manifest.json (tools/v5/thomas/merge-shadow.py, as r1). Keypoints:
// <root>/keypoints/<id>/keypoints.json (format of tools/vid-library-r2/keypoints-move.mjs + per joint world xyz). Resumable (done = skipped).
// Last stdout line = one JSON. Exit 0 ok, 1 usage / preflight, 3 render failed.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
const ID=opt('--id'),ROOTOUT=opt('--root'),KPMODE=args.includes('--keypoints');
if(!ID||!ROOTOUT||!/^[a-z0-9][a-z0-9_-]*$/.test(ID))done({ok:false,report:'用法: render-af-vid.mjs --root <run-dir> --id <id> [--cam ..] [--hair none] [--fx shadow] [--win x,y,w] [--frames ..] [--keypoints]'},1);
// --track r9g (default) = pack r2-v39…r2-v40 motionTrack.loop (r9g-loop-r1); --track r9f = the r9f-loop-r1 the published r2-v35 loop VIDEO
// (files.video, still current in r2-v40) was rendered from. They differ only at loop frames 24–68 / 148–192 (video frames 12–34 / 74–96).
const TRACKS={r9g:{anim:'tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json',sha:'31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2',
    src:'2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a',rev:'r9g-loop-r1'},
  r9f:{anim:'tools/airflare-loop/breaking-airflare-r9f-loop.json',sha:'a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1',
    src:'5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351',rev:'r9f-loop-r1'}};
const TRACK=opt('--track','r9g');if(!TRACKS[TRACK])done({ok:false,report:'bad --track (r9g|r9f)'},1);
const ANIM=TRACKS[TRACK].anim,ANIM_SHA=TRACKS[TRACK].sha,SRC_SHA=TRACKS[TRACK].src,SRC_COUNT=661,ANIM_COUNT=248;
const STEP=2,HAIR=opt('--hair','none'),FX=opt('--fx','shadow'),CAM=opt('--cam','v0'),size=+opt('--size','1080');
if(!['all','shadow'].includes(FX)||!['none','spiky'].includes(HAIR))done({ok:false,report:'bad --fx/--hair'},1);
const PAGE_DIR='tools/vid-library-r8/page',PAGE=PAGE_DIR+'/move-af-vid.html',BASE_DIR='tools/airflare-r2-v34/page';
const BODY=[{name:'model',file:BASE_DIR+'/model/coach-v3r3.glb',sha256:'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52',bin:true},
  {name:'toon',file:BASE_DIR+'/toon-r5.js',sha256:'49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c'},
  {name:'hair',file:'tools/v5/runtime/model/hair-v3r5.glb',sha256:'4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b',bin:true},
  {name:'r7',file:BASE_DIR+'/crotchfix.js',sha256:'6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434'},
  {name:'v3.1',file:BASE_DIR+'/crotchfix-v31.js',sha256:'0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c'},
  {name:'fx',file:'tools/v5/runtime/fx.js',sha256:'c08ec4b6d4fe8f6b4289d2a62a6da368efe87fb40d7d9307223d8db73c295f3e'}];
const ALIAS={['/'+PAGE_DIR+'/toon-r5.js']:'/'+BASE_DIR+'/toon-r5.js',['/'+PAGE_DIR+'/crotchfix.js']:'/'+BASE_DIR+'/crotchfix.js',
  ['/'+PAGE_DIR+'/crotchfix-v31.js']:'/'+BASE_DIR+'/crotchfix-v31.js',['/'+PAGE_DIR+'/model/hair-v3r5.glb']:'/tools/v5/runtime/model/hair-v3r5.glb'};
// keypoints: V5 bone world origins (hip = thigh, knee = shin, ankle = foot, shoulder = upper arm, wrist = hand, pelvis = pelvis root bone)
// + toe = the foot-skin vertex farthest from the ankle (picked once in the bind pose, skinned per frame; page block VID-R8 kp)
const KP_BONES={leftToe:'toe:left',rightToe:'toe:right',leftAnkle:'leftFoot',rightAnkle:'rightFoot',leftKnee:'leftShin',rightKnee:'rightShin',
  leftHip:'leftThigh',rightHip:'rightThigh',pelvis:'pelvis',leftShoulder:'leftUpperArm',rightShoulder:'rightUpperArm',leftWrist:'leftHand',rightWrist:'rightHand'};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const shaLF=f=>{const b=fs.readFileSync(path.join(ROOT,f));return [sha(b),sha(Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n')))];};
// ---- preflight: pinned track, body, page = make_page.py output
if(!shaLF(ANIM).includes(ANIM_SHA))done({ok:false,report:`${ANIM} SHA ≠ ${ANIM_SHA.slice(0,12)}（不是 ${TRACKS[TRACK].rev} 原字节），停下`},1);
const animJ=JSON.parse(fs.readFileSync(path.join(ROOT,ANIM),'utf8'));
if(animJ.count!==ANIM_COUNT||animJ.fps!==120||animJ.loop?.srcSha256!==SRC_SHA||animJ.loop?.period!==ANIM_COUNT)done({ok:false,report:'AF 循环轨道元数据不对'},1);
for(const L of BODY){const p=path.join(ROOT,L.file);if(!fs.existsSync(p))done({ok:false,report:`缺 AF 定稿身体文件 ${L.file}`},1);
  if(!(L.bin?[sha(fs.readFileSync(p))]:shaLF(L.file)).includes(L.sha256))done({ok:false,report:`AF 定稿身体 ${L.name} SHA 不对`},1);}
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
{const c=spawnSync(PY,[path.join(ROOT,PAGE_DIR,'make_page.py'),'--check'],{encoding:'utf8'});if(c.status!==0)done({ok:false,report:'渲染页不是 make_page.py 的输出（--check 失败）'+(c.stdout||'')+(c.stderr||'').slice(-200)},1);}
const N=ANIM_COUNT/STEP;
const WIN=opt('--win')?Object.fromEntries(opt('--win').split(',').map((v,i)=>[['x','y','w'][i],+v])):{x:0,y:0,w:1080};
const preview=opt('--frames')?opt('--frames').split(',').map(Number):null;
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
if(C.ld_library_path)process.env.LD_LIBRARY_PATH=C.ld_library_path+(process.env.LD_LIBRARY_PATH?':'+process.env.LD_LIBRARY_PATH:'');
const out=path.resolve(ROOTOUT),mdir=path.join(out,'masters',ID),work=path.join(out,'_move-work',ID),kdir=path.join(out,'keypoints',ID),kfile=path.join(kdir,'keypoints.json');
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
if(KPMODE&&fs.existsSync(kfile))done({ok:true,skipped:true,id:ID,report:`${ID}：关键点已完成，跳过`},0);
if(!KPMODE&&!preview&&fs.existsSync(path.join(mdir,'layer-manifest.json')))done({ok:true,skipped:true,id:ID,report:`${ID}：母帧已完成，跳过`},0);
if(!KPMODE&&!preview&&fs.existsSync(mdir)){const q=path.join(out,'_quarantine',`${ID}_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(mdir,path.join(q,'masters'));}
if(!KPMODE)fs.mkdirSync(work,{recursive:true});
const t0=Date.now();
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
const got=[];
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(ALIAS[u])u=ALIAS[u];const f=path.join(ROOT,u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  if(/\.glb$|toon-r5\.js$|crotchfix|fx\.js$/.test(u))got.push(u);
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
if(C.playwright_browsers_path)process.env.PLAYWRIGHT_BROWSERS_PATH=C.playwright_browsers_path;
const {chromium}=await import(pathToFileURL(C.playwright_module).href);
const cargs=Array.isArray(C.chromium_args)?C.chromium_args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'];
const b=await chromium.launch({args:cargs,...(C.chromium_channel?{channel:C.chromium_channel}:{})});
const errs=[],poses=[],kframes=[];let info;
try{
  const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text());});
  p.on('response',r=>{if(r.status()>=400)errs.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`);});
  const qs=new URLSearchParams({anim:'/'+ANIM,hair:HAIR,size:String(size),fxref:String(SRC_COUNT),vx:String(WIN.x*size/1080),vy:String(WIN.y*size/1080),vw:String(WIN.w*size/1080),bgL:TH_L,bgD:TH_D,cam:CAM,...(FX==='shadow'?{fxgroup:'0'}:{})});
  await p.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}?${qs}`);
  await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
  info=await p.evaluate(()=>({...__T.info,fx:{casters:__T.info.fx.casters},count:__T.count,fps:__T.fps,afloop:window.__AFLOOP,
    crotchfix:{pants:__AFCF.pants,r7:!!__AFCF.r7,v31:!!__AFCF.v31,v31version:__AFCF.v31version,err:__AFCF.err}}));
  const cf=info.crotchfix;if(!cf.pants||!cf.r7||!cf.v31||cf.v31version!=='v3.1'||cf.err.length)throw Error('crotchfix layers not active '+JSON.stringify(cf));
  if(info.count!==ANIM_COUNT||info.fps!==120||info.hair!==HAIR||!info.shadow||info.wrist?.length!==0||info.fxgroup!==(FX==='all')||info.afloop?.fxref!==SRC_COUNT)throw Error('unexpected page state '+JSON.stringify(info));
  if(!info.vidr8?.toe?.left||!info.vidr8?.toe?.right)throw Error('toe vertices not found '+JSON.stringify(info.vidr8));
  if(got.some(u=>/\.glb$/.test(u)&&u!=='/'+BASE_DIR+'/model/coach-v3r3.glb'&&u!=='/tools/v5/runtime/model/hair-v3r5.glb'))throw Error('unexpected model '+JSON.stringify(got));
  if(!KPMODE)fs.writeFileSync(path.join(work,'info.json'),JSON.stringify({...info,loaded:got}));
  const ks=preview??Array.from({length:N+1},(_,k)=>k);
  for(const k of ks){const f=(k*STEP)%info.count;
    if(KPMODE){kframes.push({frame:k,anim:f,kp:await p.evaluate(([f,J])=>__T.kp(f,J),[f,KP_BONES])});}
    else{
      for(const pass of ['bodyL','bodyD','shadow']){const fn=path.join(work,`${pass}-${String(k).padStart(4,'0')}.png`);
        const url=await p.evaluate(([f,pass])=>__T.frame(f,pass),[f,pass]);fs.writeFileSync(fn,Buffer.from(url.split(',')[1],'base64'));}
      poses.push({frame:k,anim:f,...await p.evaluate(f=>__T.pose(f),f)});
      if(preview)kframes.push({frame:k,anim:f,kp:await p.evaluate(([f,J])=>__T.kp(f,J),[f,KP_BONES])});
    }
    if(errs.length)throw Error('page errors: '+errs.join(' | '));
    console.log(JSON.stringify({event:KPMODE?'kp':'frame',id:ID,frame:k,ms:Date.now()-t0}));}
}catch(e){await b.close();srv.close();done({ok:false,id:ID,report:`${ID}：${KPMODE?'关键点':'渲染'}失败 ${String(e.message||e).slice(0,300)}`},3);}
await b.close();srv.close();
const SRC=['tools/vid-library-r8/render-af-vid.mjs',PAGE_DIR+'/move-af-vid.js',PAGE,PAGE_DIR+'/make_page.py','tools/airflare-loop/page/move-airflare-loop.js',ANIM,
  'tools/v5/thomas/merge-shadow.py',...BODY.map(L=>L.file)];
const srcSha=()=>Object.fromEntries(SRC.map(f=>[f,sha(fs.readFileSync(path.join(ROOT,f)))]));
const vid={library:'vid-library-r8',render:ID,anim:ANIM,animSha256:ANIM_SHA,animRevision:TRACKS[TRACK].rev,step:STEP,speed:'0.5x of the move (= app / published r2-v35 loop video: video frame k = loop frame 2k)',
  hair:HAIR,fx:FX,cam:info.cam,win:WIN,size,toe:info.vidr8.toe};
if(KPMODE){
  fs.mkdirSync(kdir,{recursive:true});
  fs.writeFileSync(kfile,JSON.stringify({format:'pose-hub-package-masters@1',actionId:ID,size,loopFrames:N,finished:new Date().toISOString(),
    keypoints:{format:'pose-hub-vid-keypoints-master@1',unit:`kp[j] = [x px, y px of the ${size} master (x right, y down; origin top-left), camera depth m, world x m, world y m, world z m]`,
      joints:Object.keys(KP_BONES),bones:KP_BONES,frames:kframes},vid:{...vid,sourceSha256:srcSha()}})+'\n');
  done({ok:true,id:ID,frames:N+1,seconds:Math.round((Date.now()-t0)/1000),report:`${ID}：关键点 ${N+1} 帧完成`},0);
}
if(preview){
  const pv=path.join(out,'_preview',ID);fs.mkdirSync(pv,{recursive:true});
  fs.writeFileSync(path.join(pv,'kp.json'),JSON.stringify({size,win:WIN,cam:info.cam,joints:Object.keys(KP_BONES),frames:kframes}));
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
const mx=Math.max(...poses.map(x=>x.spread));fs.writeFileSync(path.join(work,'spread.json'),JSON.stringify(poses.map(x=>+(x.spread/mx).toFixed(6))));
fs.writeFileSync(path.join(work,'pose.json'),JSON.stringify({format:'pose-hub-v5-pose@1',actionId:ID,fps:30,frames:poses}));
const m=spawnSync(PY,[path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),'--work',work,'--bg-light',TH_L,'--bg-dark',TH_D,'--root',out,'--id',ID,'--frames',String(N),'--size',String(size)],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
if(m.status!==0)done({ok:false,id:ID,report:`${ID}：合成投影失败 `+(m.stderr||'').slice(-300)},3);
const mf=path.join(mdir,'layer-manifest.json'),man=JSON.parse(fs.readFileSync(mf,'utf8'));
man.recipe={path:ANIM,sha256:ANIM_SHA};
man.productionModel=`AF approved body r2-v34 (coach-v3r3 + toon-r5 + crotchfix r7 + v3.1, no wristfix) + hair ${HAIR} + fx ${FX==='all'?'all':'ground shadow only'}`;
man.camera=`fixed (${CAM==='v0'?'anim.cams.v0':'cam '+CAM}; window ${WIN.x},${WIN.y},${WIN.w})`;
man.vid={...vid,renderSha256:srcSha()};
fs.writeFileSync(mf,JSON.stringify(man,null,1)+'\n');
done({ok:true,id:ID,frames:N+1,seconds:Math.round((Date.now()-t0)/1000),report:`${ID}：母帧 ${N+1} 帧完成`},0);
