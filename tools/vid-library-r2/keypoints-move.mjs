#!/usr/bin/env node
// Video clip library r2 (2026-12-01): per-frame 2D KEYPOINTS of a breaking-anim render (r1 托马斯 vr-thomas-*), for hark-qua.
// Same page, camera, view window, step and frame list as tools/vid-library-r1/breaking/render-vid-move.mjs (that file and its page are
// untouched; this loads the copy tools/vid-library-r2/breaking/move-vid-kp.html whose only addition is __T.kp). No image is rendered:
// per video frame k (anim frame (k*step) mod count, k = 0..N incl. the endpoint) the V5 bones' world origins are projected to master px.
//   node tools/vid-library-r2/keypoints-move.mjs --root <run-dir> --id <render-id> --anim <anim json> [--cam ..] [--step 1|2] [--hair none]
//        [--fx shadow] [--win x,y,w] [--size 1080]
// Output: <root>/keypoints/<id>/keypoints.json. Last stdout line = one JSON. Exit 0 ok, 1 usage, 3 failed.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
const ID=opt('--id'),ANIM=opt('--anim'),ROOTOUT=opt('--root');
if(!ID||!ANIM||!ROOTOUT||!/^[a-z0-9][a-z0-9_-]*$/.test(ID))done({ok:false,report:'用法: keypoints-move.mjs --root <run-dir> --id <id> --anim <anim.json> [--cam ..] [--step 1|2] [--hair none] [--fx shadow] [--win x,y,w]'},1);
const STEP=+opt('--step','2'),HAIR=opt('--hair','none'),FX=opt('--fx','shadow'),CAM=opt('--cam','v0'),size=+opt('--size','1080');
const animJ=JSON.parse(fs.readFileSync(path.join(ROOT,ANIM),'utf8'));
if(animJ.count%STEP)done({ok:false,report:'anim count not divisible by step'},1);
const N=animJ.count/STEP;
const WIN=opt('--win')?Object.fromEntries(opt('--win').split(',').map((v,i)=>[['x','y','w'][i],+v])):{x:0,y:0,w:1080};
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const KP_BONES={leftHip:'leftThigh',rightHip:'rightThigh',leftKnee:'leftShin',rightKnee:'rightShin',leftAnkle:'leftFoot',rightAnkle:'rightFoot',
  leftShoulder:'leftUpperArm',rightShoulder:'rightUpperArm',leftWrist:'leftHand',rightWrist:'rightHand'};
const kdir=path.join(path.resolve(ROOTOUT),'keypoints',ID),kfile=path.join(kdir,'keypoints.json');
if(fs.existsSync(kfile))done({ok:true,skipped:true,id:ID,report:`${ID}：关键点已完成，跳过`},0);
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
const errs=[],frames=[];let info;
try{
  const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text());});
  const qs=new URLSearchParams({anim:'/'+ANIM,hair:HAIR,size:String(size),vx:String(WIN.x*size/1080),vy:String(WIN.y*size/1080),vw:String(WIN.w*size/1080),bgL:TH_L,bgD:TH_D,cam:CAM,...(FX==='shadow'?{fxgroup:'0'}:{})});
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/vid-library-r2/breaking/move-vid-kp.html?${qs}`);
  await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
  info=await p.evaluate(()=>({cam:__T.info.cam,count:__T.count,fps:__T.fps,hair:__T.info.hair}));
  if(info.count!==animJ.count||info.fps!==120)throw Error('unexpected page state '+JSON.stringify(info));
  for(let k=0;k<=N;k++){const f=(k*STEP)%info.count;
    frames.push({frame:k,anim:f,kp:await p.evaluate(([f,J])=>__T.kp(f,J),[f,KP_BONES])});
    if(errs.length)throw Error('page errors: '+errs.join(' | '));}
}catch(e){await b.close();srv.close();done({ok:false,id:ID,report:`${ID}：关键点失败 ${String(e.message||e).slice(0,300)}`},3);}
await b.close();srv.close();
fs.mkdirSync(kdir,{recursive:true});
const SRC=['tools/vid-library-r2/keypoints-move.mjs','tools/vid-library-r2/breaking/move-vid-kp.js','tools/vid-library-r2/breaking/move-vid-kp.html',ANIM];
fs.writeFileSync(kfile,JSON.stringify({format:'pose-hub-package-masters@1',actionId:ID,size,loopFrames:N,finished:new Date().toISOString(),
  keypoints:{format:'pose-hub-vid-keypoints-master@1',unit:`px of the ${size} master (x right, y down; origin top-left), z = camera depth m`,
    joints:Object.keys(KP_BONES),bones:KP_BONES,frames},
  vid:{render:ID,anim:ANIM,step:STEP,hair:HAIR,fx:FX,cam:info.cam,win:WIN,sourceSha256:Object.fromEntries(SRC.map(f=>[f,sha(fs.readFileSync(path.join(ROOT,f)))]))}})+'\n');
done({ok:true,id:ID,frames:N+1,seconds:Math.round((Date.now()-t0)/1000),report:`${ID}：关键点 ${N+1} 帧完成`},0);
