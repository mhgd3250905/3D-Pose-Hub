#!/usr/bin/env node
// Air Flare 首页永续循环 样片（airflare-loop-sample-r1）：由 tools/airflare-r2-v34/render-airflare-r2v34.mjs（@758cacf7）改出，只给 breaking-airflare 循环样片用。
// 依据：开哥 2026-11-29 18:40–18:45「把起势去掉，用中间的几个循环…永不停止的循环动作」「我要看到真实的效果之后，确定好了才能换」→ 只出样片：不上传 / 不碰 R2 / 不切指针 / 不改目录。
// 与 r2-v34 成片的差别（身体 / 相机 / fx / 合成 / 打包都同 r2-v34）：
//   1) 轨道 = tools/airflare-loop/breaking-airflare-r9f-loop.json（make_loop.py 从 r9f 派生，248 帧 @120，第 248 帧 ≡ 第 0 帧；r9f 原字节不动）；
//      视频帧 k = 轨道帧 (2k) mod 248（0.5x，30 fps）→ 124 帧循环 4.13 s，端点帧 k=124 = 轨道帧 0（同 r2-v34 的端点规则，打包时去掉）；
//   2) 渲染页 = tools/airflare-loop/page/move-airflare-loop.html（= r2-v34 AF 页原样 + 1 段 AF-LOOP fx-duration 块，make_page.py --check 同规则），
//      带 ?fxref=661：拖尾 / 撑地圈时长按 r9f 全长算 = r2-v34 成片；toon-r5 / 裆部两层 / 发型由静态服务映射到 r2-v34 page/ 同一文件；
//   3) 不出静帧；成片打包后另出：每个底色的 3 遍连播（看接缝）、接缝前后 6+6 帧条带图；结果（mp4 + jpg）推孤立 QA 分支 qa/airflare-loop-sample。
// 用法（渲染机，Pose-Hub 工作树在 codex/airflare-loop-sample 上）：
//   node tools/airflare-loop/render-airflare-loop.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only]
// 可续跑：母帧已完成（masters/breaking-airflare/layer-manifest.json）跳过渲染；packages/breaking-airflare/package.json 存在 = 成片完成；_qa/loop-sample.json 存在 = 全部完成。
// 最后一行打印 JSON（含 report）。退出码：0 完成；1 前置 / 探测不过（不渲染）；3 渲染 / 合成 / 打包 / 连播失败；4 只有 QA 推送失败。
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const ID='breaking-airflare',ANIM='tools/airflare-loop/breaking-airflare-r9f-loop.json',FPS=30,STEP=2;
const ANIM_SHA='a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1';   // make_loop.py 输出（LF）
const SRC='tools/v5/breaking/release/breaking-airflare-r9f.json',SRC_SHA='5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351',SRC_COUNT=661;
const ANIM_COUNT=248,ANIM_FPS=120,N=ANIM_COUNT/STEP;                                   // 124
const trackFrame=k=>(k*STEP)%ANIM_COUNT;
const COVER_TRACK=122,COVER=COVER_TRACK/STEP;                                         // 61 = r9f f368（r2-v34 封面帧）
const QA_BRANCH='qa/airflare-loop-sample',PROBE_EVERY=4,MARGIN=30,SEAM_STRIP=6;
const PAGE_DIR='tools/airflare-loop/page',PAGE=PAGE_DIR+'/move-airflare-loop.html',PAGE_JS=PAGE_DIR+'/move-airflare-loop.js';
const BASE_DIR='tools/airflare-r2-v34/page',BASE_JS=BASE_DIR+'/move-airflare.js',BASE_JS_SHA='b37ebf8ffc9d71aa623b5b1e4d79dcaa551130100f6053369ed5044d5925621c';
// 定稿身体（= r2-v34 同一批原字节）
const BODY=[{name:'model',file:BASE_DIR+'/model/coach-v3r3.glb',sha256:'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52',bin:true},
  {name:'toon',file:BASE_DIR+'/toon-r5.js',sha256:'49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c'},
  {name:'hair',file:'tools/v5/runtime/model/hair-v3r5.glb',sha256:'4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b',bin:true},
  {name:'r7',file:BASE_DIR+'/crotchfix.js',sha256:'6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434'},
  {name:'v3.1',file:BASE_DIR+'/crotchfix-v31.js',sha256:'0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c'},
  {name:'fx',file:'tools/v5/runtime/fx.js',sha256:'c08ec4b6d4fe8f6b4289d2a62a6da368efe87fb40d7d9307223d8db73c295f3e'}];
// 循环页按页面相对路径请求的文件 → r2-v34 page/ 的同一文件
const ALIAS={['/'+PAGE_DIR+'/toon-r5.js']:'/'+BASE_DIR+'/toon-r5.js',['/'+PAGE_DIR+'/crotchfix.js']:'/'+BASE_DIR+'/crotchfix.js',
  ['/'+PAGE_DIR+'/crotchfix-v31.js']:'/'+BASE_DIR+'/crotchfix-v31.js',['/'+PAGE_DIR+'/model/hair-v3r5.glb']:'/tools/v5/runtime/model/hair-v3r5.glb'};
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
if(!opt('--out'))done({ok:false,report:'用法: node tools/airflare-loop/render-airflare-loop.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only]'},1);
const out=path.resolve(opt('--out')),size=+(opt('--size')||1080),noPush=args.includes('--no-push'),probeOnly=args.includes('--probe-only');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const lf=f=>fs.readFileSync(path.join(ROOT,f),'utf8').replace(/\r\n/g,'\n');
const shaLF=f=>{const b=fs.readFileSync(path.join(ROOT,f));return [sha(b),sha(Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n')))];};
// ---- 前置核对
if(!shaLF(ANIM).includes(ANIM_SHA))done({ok:false,report:`AF 循环：${ANIM} SHA ${shaLF(ANIM)[1].slice(0,12)} ≠ ${ANIM_SHA.slice(0,12)}（不是 make_loop.py 的输出），停下`},1);
if(!shaLF(SRC).includes(SRC_SHA))done({ok:false,report:`AF 循环：来源 ${SRC} 不是 r9f 原字节，停下`},1);
const animJ=JSON.parse(lf(ANIM));
if(animJ.count!==ANIM_COUNT||animJ.fps!==ANIM_FPS||animJ.frames.length!==ANIM_COUNT||animJ.loop?.srcSha256!==SRC_SHA||animJ.loop?.period!==ANIM_COUNT)
  done({ok:false,report:`AF 循环：轨道 count/fps/loop 元数据不对（${animJ.count}/${animJ.fps}/${animJ.loop?.srcSha256?.slice(0,12)}）`},1);
for(const L of BODY){const p=path.join(ROOT,L.file);if(!fs.existsSync(p))done({ok:false,report:`AF 循环：缺定稿身体文件 ${L.file}，停下`},1);
  if(!(L.bin?[sha(fs.readFileSync(p))]:shaLF(L.file)).includes(L.sha256))done({ok:false,report:`AF 循环：定稿身体 ${L.name} ${L.file} SHA 不对，停下`},1);}
{ // 循环页 = r2-v34 AF 页 + 换头注释 + 1 段 AF-LOOP 块（= make_page.py --check）
  if(sha(Buffer.from(lf(BASE_JS)))!==BASE_JS_SHA)done({ok:false,report:`AF 循环：r2-v34 AF 页 ${BASE_JS} 变了，停下`},1);
  const js=lf(PAGE_JS).split('\n'),s=js.findIndex(l=>l.startsWith('// >>> AF-LOOP fx-duration')),e=js.indexOf('// <<< AF-LOOP');
  const back=[lf(BASE_JS).split('\n')[0],...js.slice(1,s),...js.slice(e+1)].join('\n');
  if(!js[0].startsWith('// AF 循环样片渲染页')||s<0||e!==s+2||back!==lf(BASE_JS)||lf(PAGE)!==lf(BASE_DIR+'/move-airflare.html').replace('src="./move-airflare.js"','src="./move-airflare-loop.js"'))
    done({ok:false,report:`AF 循环：循环页 ${PAGE_JS} 不是「r2-v34 AF 页 + 1 段 AF-LOOP 块」，停下`},1);
}
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
if(C.ld_library_path)process.env.LD_LIBRARY_PATH=C.ld_library_path+(process.env.LD_LIBRARY_PATH?':'+process.env.LD_LIBRARY_PATH:'');
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const pkgJson=path.join(out,'packages',ID,'package.json'),qa=path.join(out,'_qa'),qaDone=path.join(qa,'loop-sample.json');
if(fs.existsSync(qaDone)&&!probeOnly&&noPush)done({ok:true,skipped:true,out,report:`AF 循环样片：已完成（${qa}），未重复渲染。`},0);
const mdir=path.join(out,'masters',ID),work=path.join(out,'_airflare-work');
const t0=Date.now();
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
async function withPage(qs,fn){
  const srv=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(ALIAS[u])u=ALIAS[u];const f=path.join(ROOT,u);
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
    r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  if(C.playwright_browsers_path)process.env.PLAYWRIGHT_BROWSERS_PATH=C.playwright_browsers_path;
  const {chromium}=await import(pathToFileURL(C.playwright_module).href);
  const cargs=Array.isArray(C.chromium_args)?C.chromium_args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'];
  const b=await chromium.launch({args:cargs,...(C.chromium_channel?{channel:C.chromium_channel}:{})});
  const errs=[],got=[];
  try{
    const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
    p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text());});
    p.on('response',r=>{const u=new URL(r.url()).pathname;if(r.status()>=400)errs.push(`HTTP ${r.status()} ${u}`);else if(/\.glb$|toon-r5\.js$|crotchfix|fx\.js$/.test(u))got.push(u);});
    await p.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}?anim=/${ANIM}&hair=spiky&size=${size}&fxref=${SRC_COUNT}&bgL=${encodeURIComponent(TH_L)}&bgD=${encodeURIComponent(TH_D)}&${qs}`);
    await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
    const info=await p.evaluate(()=>({...__T.info,count:__T.count,fps:__T.fps,afloop:window.__AFLOOP,crotchfix:{pants:__AFCF.pants,r7:!!__AFCF.r7,v31:!!__AFCF.v31,v31version:__AFCF.v31version,err:__AFCF.err,
      r7verts:__AFCF.r7?.stats.verts,v31verts:__AFCF.v31?.stats.verts,v31volVerts:__AFCF.v31?.stats.volVerts}}));
    const cf=info.crotchfix;if(!cf.pants||!cf.r7||!cf.v31||cf.v31version!=='v3.1'||cf.err.length)throw Error('crotchfix layers not active '+JSON.stringify(cf));
    const wantGot=['/'+BASE_DIR+'/model/coach-v3r3.glb',...Object.keys(ALIAS),'/tools/v5/runtime/fx.js'];
    const glbs=got.filter(u=>/\.glb$/.test(u));
    if(wantGot.some(u=>!got.includes(u))||glbs.some(u=>u!=='/'+BASE_DIR+'/model/coach-v3r3.glb'&&u!=='/'+PAGE_DIR+'/model/hair-v3r5.glb'))throw Error('body files loaded '+JSON.stringify(got));
    if(info.count!==ANIM_COUNT||info.fps!==ANIM_FPS||info.hair!=='spiky'||info.wrist?.length!==0||!info.shadow||info.afloop?.fxref!==SRC_COUNT)throw Error('unexpected page state '+JSON.stringify(info));
    info.loaded=got;
    return await fn(p,info,errs);
  }finally{await b.close();srv.close();}
}
fs.mkdirSync(work,{recursive:true});
let WIN=null,probe=null;
const winFile=path.join(work,'window.json');
if(!fs.existsSync(pkgJson)){
if(opt('--win')){const v=opt('--win').split(',').map(Number);WIN={x:v[0],y:v[1],w:v[2],source:'--win'};}
else if(fs.existsSync(winFile)&&!probeOnly){WIN=JSON.parse(fs.readFileSync(winFile,'utf8'));}
else{
  try{
    probe=await withPage(`vx=${-size/2}&vy=${-size/2}&vw=${2*size}`,async(p,info,errs)=>{
      const bb=[Infinity,Infinity,-Infinity,-Infinity];let edge=false;const frames=[];
      for(let k=0;k<N;k+=PROBE_EVERY){const f=trackFrame(k);
        for(const pass of ['body','shadow']){
          const r=await p.evaluate(async([f,pass])=>{const url=__T.frame(f,pass);const im=new Image();im.src=url;await im.decode();
            const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
            const d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
            for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
            return {w:c.width,h:c.height,x0,y0,x1,y1};},[f,pass]);
          if(r.x1<0)continue;
          if(r.x0<=0||r.y0<=0||r.x1>=r.w-1||r.y1>=r.h-1)edge=true;
          const s=2*1080/r.w,o=-540;bb[0]=Math.min(bb[0],o+r.x0*s);bb[1]=Math.min(bb[1],o+r.y0*s);bb[2]=Math.max(bb[2],o+(r.x1+1)*s);bb[3]=Math.max(bb[3],o+(r.y1+1)*s);
        }
        frames.push(f);if(errs.length)throw Error('page errors: '+errs.join(' | '));
        console.log(JSON.stringify({event:'probe',id:ID,videoFrame:k,ms:Date.now()-t0}));
      }
      return {bbox:bb.map(v=>Math.round(v)),edge,frames:frames.length};
    });
  }catch(e){done({ok:false,report:'AF 循环：取景探测失败 '+String(e.message||e).slice(0,300)},3);}
  if(probe.edge||!isFinite(probe.bbox[0]))done({ok:false,probe,report:'AF 循环：取景探测时身体/投影碰到 2 倍视野边缘（或画面全空），停下回报，不渲染'},1);
  const [x0,y0,x1,y1]=probe.bbox,w=Math.ceil(Math.max(x1-x0,y1-y0)+2*MARGIN),cx=(x0+x1)/2,cy=(y0+y1)/2;
  WIN={x:Math.round(cx-w/2),y:Math.round(cy-w/2),w,source:'probe',bbox:probe.bbox,probeFrames:probe.frames,margin:MARGIN};
  if(!probeOnly)fs.writeFileSync(winFile,JSON.stringify(WIN));
}
if(probeOnly)done({ok:true,probeOnly:true,window:WIN,report:`AF 循环样片取景探测：窗口 x=${WIN.x} y=${WIN.y} w=${WIN.w}（1080 视图 px）`},0);
if(!fs.existsSync(path.join(mdir,'layer-manifest.json'))){
  if(fs.existsSync(mdir)){const q=path.join(out,'_quarantine',`${ID}_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(mdir,path.join(q,'masters'));}
  const poses=[];
  try{
    await withPage(`vx=${WIN.x*size/1080}&vy=${WIN.y*size/1080}&vw=${WIN.w*size/1080}`,async(p,info,errs)=>{
      fs.writeFileSync(path.join(work,'info.json'),JSON.stringify(info));
      for(let k=0;k<=N;k++){const f=trackFrame(k);   // k = N 是端点（= 轨道帧 0），打包时去掉
        for(const pass of ['bodyL','bodyD','shadow']){const fn=path.join(work,`${pass}-${String(k).padStart(4,'0')}.png`);
          if(fs.existsSync(fn)&&fs.statSync(fn).size>0&&k<N-1)continue;   // 帧级续跑（最后两帧总是重渲）
          const url=await p.evaluate(([f,pass])=>__T.frame(f,pass),[f,pass]);fs.writeFileSync(fn,Buffer.from(url.split(',')[1],'base64'));}
        const cfs=await p.evaluate(()=>({r7:{s:+__AFCF.r7.stats.s.toFixed(4),maxLift:+__AFCF.r7.stats.maxLift.toFixed(5),err:__AFCF.r7.stats.err||null},
          v31:{s:+(+__AFCF.v31.stats.s).toFixed(4),maxOff:+__AFCF.v31.stats.maxOff||0,err:__AFCF.v31.stats.err||null}}));
        if(cfs.r7.err||cfs.v31.err)throw Error('crotchfix error '+JSON.stringify(cfs));
        poses.push({frame:k,anim:f,crotchfix:cfs,...await p.evaluate(f=>__T.pose(f),f)});
        if(errs.length)throw Error('page errors: '+errs.join(' | '));
        console.log(JSON.stringify({event:'frame',id:ID,frame:k,ms:Date.now()-t0}));}
    });
  }catch(e){done({ok:false,report:'AF 循环：渲染失败 '+String(e.message||e).slice(0,300)},3);}
  const mx=Math.max(...poses.map(x=>x.spread));fs.writeFileSync(path.join(work,'spread.json'),JSON.stringify(poses.map(x=>+(x.spread/mx).toFixed(6))));
  fs.writeFileSync(path.join(work,'pose.json'),JSON.stringify({format:'pose-hub-v5-pose@1',actionId:ID,fps:FPS,frames:poses}));
  const m=spawnSync(PY,[path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),'--work',work,'--bg-light',TH_L,'--bg-dark',TH_D,'--root',out,'--id',ID,'--frames',String(N),'--size',String(size)],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(m.status!==0)done({ok:false,report:'AF 循环：合成投影失败 '+(m.stderr||'').slice(-300)},3);
  const lm=path.join(mdir,'layer-manifest.json'),man=JSON.parse(fs.readFileSync(lm,'utf8'));
  man.recipe={path:ANIM,sha256:ANIM_SHA,source:`airflare-loop-sample-r1 = make_loop.py(r9f ${SRC_SHA.slice(0,12)}… 轨道帧 ${animJ.loop.srcRange.join('–')})`};
  man.authoringModel='Air Flare r9f 两圈永续循环样片（248 帧 @120 fps，第 248 帧 ≡ 第 0 帧）';
  if(!man.frames.some(f=>!f.endpoint&&f.frame===COVER))done({ok:false,report:`AF 循环：封面帧 ${COVER} 不在成片帧里`},3);
  for(const f of man.frames)f.pulse=f.frame===COVER?1:Math.min(f.pulse,0.999);
  man.v5={...man.v5,look:'AF approved body = r2-v34 (coach-v3r3 + toon-r5 + spiky hair-v3r5 + crotchfix r7 + v3.1 + fx.js, no wristfix); loop track; video frame k = loop track frame 2k mod 248 (0.5x); fx trail/ring duration = r9f full length (fxref 661)',
    window:WIN,anim:{fps:ANIM_FPS,count:ANIM_COUNT,step:STEP,videoFrames:N,src:{path:SRC,sha256:SRC_SHA,range:animJ.loop.srcRange}},
    cover:{videoFrame:COVER,trackFrame:COVER_TRACK,rule:'= r9f f368（r2-v34 封面帧）'},sample:'only a sample for 开哥 — not for upload'};
  fs.writeFileSync(lm+'.tmp',JSON.stringify(man,null,1)+'\n');fs.renameSync(lm+'.tmp',lm);
  const pdir=path.join(out,'packages',ID);
  if(fs.existsSync(pdir)){const q=path.join(out,'_quarantine',`${ID}_pkg_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(pdir,path.join(q,'packages'));}
}
if(!fs.existsSync(pkgJson)){
  const c=spawnSync(PY,[path.join(ROOT,'tools/action-package-v3/compose.py'),'--root',out,'--id',ID,'--profile',path.join(ROOT,'tools/v5/profile-v5.json')],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(c.status!==0||!fs.existsSync(pkgJson))done({ok:false,report:'AF 循环：打包失败 '+(c.stderr||'').slice(-300)},3);
}
}
// ---- 样片结果：每个底色 loop（原样拷）+ 3 遍连播（无损拷流）+ 接缝条带（末 6 帧 + 首 6 帧）
fs.mkdirSync(qa,{recursive:true});
const PK=JSON.parse(fs.readFileSync(pkgJson,'utf8')),skin=PK.skins['v5-toon']||Object.values(PK.skins)[0];
const res={format:'airflare-loop-sample@1',track:{path:ANIM,sha256:ANIM_SHA,count:ANIM_COUNT,src:SRC,srcSha256:SRC_SHA,srcRange:animJ.loop.srcRange},
  videoFrames:N,fps:FPS,seconds:+(N/FPS).toFixed(3),seamQuality:animJ.loop.seamQuality.loop,files:[]};
const ff=a=>spawnSync('ffmpeg',['-v','error','-nostdin','-y',...a],{encoding:'utf8'});
const rec=(f,extra={})=>{const b=fs.readFileSync(f);res.files.push({name:path.basename(f),bytes:b.length,sha256:sha(b),...extra});};
for(const [theme,t] of Object.entries(skin.themes)){
  const src=path.join(out,t.video.path),one=path.join(qa,`airflare-loop-${theme}.mp4`),x3=path.join(qa,`airflare-loop-${theme}-x3.mp4`),strip=path.join(qa,`airflare-loop-${theme}-seam.jpg`);
  fs.copyFileSync(src,one);rec(one,{theme,frames:N,loops:1});
  let r=ff(['-stream_loop','2','-i',one,'-c','copy','-movflags','+faststart',x3]);
  const cnt=()=>{const p=spawnSync('ffmpeg',['-v','info','-nostdin','-i',x3,'-map','0:v:0','-f','null','-'],{encoding:'utf8'});const m=[...String(p.stderr).matchAll(/frame=\s*(\d+)/g)];return m.length?+m[m.length-1][1]:-1;};   // 解码数帧（不依赖 ffprobe）
  if(r.status!==0||cnt()!==3*N){r=ff(['-stream_loop','2','-i',one,'-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',x3]);
    if(r.status!==0||cnt()!==3*N)done({ok:false,report:`AF 循环：${theme} 3 遍连播失败 `+(r.stderr||'').slice(-200)},3);}
  rec(x3,{theme,frames:3*N,loops:3});
  r=ff(['-i',x3,'-vf',`select='between(n\\,${N-SEAM_STRIP}\\,${N+SEAM_STRIP-1})',scale=240:-1,tile=${SEAM_STRIP}x2`,'-frames:v','1','-q:v','3',strip]);
  if(r.status!==0)done({ok:false,report:`AF 循环：${theme} 接缝条带失败 `+(r.stderr||'').slice(-200)},3);
  rec(strip,{theme,note:`上排 = 循环末 ${SEAM_STRIP} 帧（视频帧 ${N-SEAM_STRIP}…${N-1}），下排 = 循环首 ${SEAM_STRIP} 帧（0…${SEAM_STRIP-1}）`});
}
fs.writeFileSync(qaDone,JSON.stringify(res,null,1)+'\n');
const mins=Math.round((Date.now()-t0)/60000);
let pushed=null,pushErr=null;
if(!noPush){try{
  const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
  const env={...process.env,GIT_INDEX_FILE:path.join(work,'qa.index')};
  const G=path.resolve(ROOT,g(['rev-parse','--git-common-dir']));
  const gq=x=>execFileSync('git',['--git-dir',G,'--work-tree',qa,...x],{cwd:ROOT,encoding:'utf8',env}).trim();
  gq(['add','-A','.']);const tree=gq(['write-tree']);
  const remote=g(['ls-remote','origin','refs/heads/'+QA_BRANCH]).split(/\s+/)[0];
  if(remote)g(['fetch','-q','origin',`+refs/heads/${QA_BRANCH}:refs/remotes/origin/${QA_BRANCH}`]);
  const cm=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m','qa: breaking-airflare endless-loop SAMPLE airflare-loop-sample-r1 (results only; not uploaded)']);
  g(['push','origin',`${cm}:refs/heads/${QA_BRANCH}`]);pushed=cm;fs.rmSync(path.join(work,'qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);}}
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/tree/${QA_BRANCH}`;
done({ok:true,out,id:ID,minutes:mins,window:WIN??(fs.existsSync(winFile)?JSON.parse(fs.readFileSync(winFile,'utf8')):null),files:res.files.map(f=>`${f.name}:${f.bytes}:${f.sha256.slice(0,12)}`),qaCommit:pushed,error:pushErr,
  report:`AF 循环样片完成（定稿身体 = r2-v34；轨道 ${ANIM_SHA.slice(0,12)}，r9f 帧 ${animJ.loop.srcRange.join('–')}）：循环 ${N} 帧（30fps，${(N/FPS).toFixed(2)} s，0.5x），每个底色 1 遍 + 3 遍连播 + 接缝条带，用时 ${mins} 分钟；结果在 ${qa}。`+(noPush?'未推送（--no-push）':pushed?`QA：${url}（${pushed.slice(0,8)}）`:`QA 推送失败：${pushErr}`)},pushErr&&!noPush?4:0);
