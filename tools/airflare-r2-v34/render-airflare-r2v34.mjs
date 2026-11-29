#!/usr/bin/env node
// Air Flare（breaking-airflare）r2-v34 重渲：定稿身体 + 5 张阶段透明封面 + 1 张首启透明人物图。由 tools/airflare-r2-v33/render-airflare-r9f.mjs（r2-v33 成片所用，@1d689bdc）改出。
// 依据：hark-mhgd 2026-11-29 16:00（开哥 15:26 把 AF 统筹交给 Hark）：成片 / 封面用开哥看过的定稿身体 =
//   https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f
//   = coach-v3r3.glb（ce9b7f1f…）+ toon-r5（49e49946…）+ 刺猬头 hair-v3r5（4ddb1edf…）+ 裆部两层 r7（6236b03d…）/ v3.1（0eabfa49…）+ fx.js，r9f 轨道；不加载 wristfix。
// 与 r2-v33 的差别（动画 / 帧数 / 封面帧 / 合成 / 打包 / 取景探测都不变）：
//   1) 渲染页 = AF 专用 tools/airflare-r2-v34/page/move-airflare.html（= 共用 tools/v5/breaking/move.html / move.js + 6 段 AF-R2V34 标记块，见 page/af-page-patches.json、
//      page/make_page.py、page/SOURCE.md）：模型 page/model/coach-v3r3.glb、toon page/toon-r5.js、无 wristfix、裆部两层、?fx=0 可关特效。共用渲染页 / runtime / 其他 299 个动作一个字节都不改；
//   2) 开渲前核：轨道 / 两层 / toon-r5 / coach-v3r3 / 仓库 hair-v3r5 的 SHA；AF 页把 6 段标记块换回原行 = 共用 move.js（SHA 常量）；页面加载后核身体 = 定稿（无腕辅助骨、刺猬头、两层都在）；
//   3) 母帧清单 v5.body 记定稿身体各文件 SHA；QA 总览推孤立分支 qa/airflare-r2-v34；
//   4) 成片打包完后出静帧（--stills-only 可单独跑）：5 张阶段封面（webp 900×1000）（轨道帧 122 / 178 / 348 / 368 / 426）+ 1 张首启人物图（轨道帧 368），?fx=0（只有人物，同 Flare 角度封面 / 首启图），
//      相机 = 轨道 cams.v0（与成片同一相机），每帧先 2 倍视野探测外接框、再按外接框 + 边距取景以 2048 px 渲 bodyL / bodyD 两遍 → make_stills.py 双底色抠图、按 Flare 规格排版。
// 用法（渲染机，Pose-Hub 工作树在发布分支上）：
//   node tools/airflare-r2-v34/render-airflare-r2v34.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only] [--stills-only]
// 可续跑：母帧已完成（masters/breaking-airflare/layer-manifest.json）跳过渲染；packages/breaking-airflare/package.json 存在 = 成片完成；
//         stills/breaking-airflare/stills-manifest.json 存在 = 静帧完成。
// 最后一行打印 JSON（含 report）。退出码：0 完成；1 前置 / 探测不过（不渲染）；3 渲染 / 合成 / 打包 / 静帧失败；4 只有 QA 总览推送失败（成片 / 静帧没问题）。
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const ID='breaking-airflare',ANIM='tools/v5/breaking/release/breaking-airflare-r9f.json',FPS=30,STEP=2;
const ANIM_SHA='5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351';   // r9f 原字节（686,997 B，md5 206a21c0…）
const ANIM_COUNT=661,ANIM_FPS=120,N=Math.floor((ANIM_COUNT-1)/STEP);              // 330
const COVER_TRACK=368,COVER=COVER_TRACK/STEP;                                       // 184（开哥 loop2 第 2 圈 coverFrame）
const QA_BRANCH='qa/airflare-r2-v34',PROBE_EVERY=5,MARGIN=30;
const PAGE_DIR='tools/airflare-r2-v34/page',PAGE=PAGE_DIR+'/move-airflare.html',PAGE_JS=PAGE_DIR+'/move-airflare.js',PATCHES=PAGE_DIR+'/af-page-patches.json';
const PREVIEW='https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f';
// 定稿身体各文件（原字节；来源见 page/SOURCE.md）。hair 用仓库已有的 tools/v5/runtime/model/hair-v3r5.glb（= 预览同一 SHA），静态服务把 page/model/hair-v3r5.glb 映射过去
const BODY=[{name:'model',file:PAGE_DIR+'/model/coach-v3r3.glb',sha256:'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52',bytes:1832216,url:'https://af-crotch-preview.294851575.workers.dev/model/coach-v3r3.glb',bin:true},
  {name:'toon',file:PAGE_DIR+'/toon-r5.js',sha256:'49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c',bytes:31909,url:'https://af-crotch-preview.294851575.workers.dev/toon-r5.js'},
  {name:'hair',file:'tools/v5/runtime/model/hair-v3r5.glb',sha256:'4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b',bytes:473200,url:'https://af-crotch-preview.294851575.workers.dev/model/hair-v3r5.glb',bin:true},
  {name:'r7',file:PAGE_DIR+'/crotchfix.js',sha256:'6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434',bytes:15971,url:'https://af-crotch-preview.294851575.workers.dev/crotchfix.js'},
  {name:'v3.1',file:PAGE_DIR+'/crotchfix-v31.js',sha256:'0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c',bytes:21380,url:'https://af-crotch-preview.294851575.workers.dev/crotchfix-v31.js'},
  {name:'fx',file:'tools/v5/runtime/fx.js',sha256:'c08ec4b6d4fe8f6b4289d2a62a6da368efe87fb40d7d9307223d8db73c295f3e',bytes:29839,url:'https://af-crotch-preview.294851575.workers.dev/fx.js'}];
const HAIR_ALIAS='/'+PAGE_DIR+'/model/hair-v3r5.glb',HAIR_REAL='/tools/v5/runtime/model/hair-v3r5.glb';
// 4) 静帧：5 个阶段封面（开哥分段 coverFrame）+ 首启人物图；规格（Flare 角度封面 / 首启图）在 publish/airflare-r2v34-fields.json 与 make_stills.py
const STILLS=[{key:'start1',kind:'phase-cover',trackFrame:122},{key:'start2',kind:'phase-cover',trackFrame:178},{key:'loop1',kind:'phase-cover',trackFrame:348},
  {key:'loop2',kind:'phase-cover',trackFrame:368},{key:'loop3',kind:'phase-cover',trackFrame:426},{key:'onboarding',kind:'onboarding',trackFrame:368}];
const STILL_SIZE=2048,STILL_MARGIN=0.04;
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
if(!opt('--out'))done({ok:false,report:'用法: node tools/airflare-r2-v34/render-airflare-r2v34.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only] [--stills-only]'},1);
const out=path.resolve(opt('--out')),size=+(opt('--size')||1080),noPush=args.includes('--no-push'),probeOnly=args.includes('--probe-only'),stillsOnly=args.includes('--stills-only');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const lf=f=>fs.readFileSync(path.join(ROOT,f),'utf8').replace(/\r\n/g,'\n');
// ---- 2) 前置核对（行尾无关：.gitattributes text=auto / eol=lf；二进制按原字节）
const animBytes=fs.readFileSync(path.join(ROOT,ANIM));
if(sha(animBytes)!==ANIM_SHA&&sha(Buffer.from(animBytes.toString('utf8').replace(/\r\n/g,'\n')))!==ANIM_SHA)
  done({ok:false,report:`Air Flare：${ANIM} 不是 r9f（SHA ${sha(animBytes).slice(0,12)} ≠ ${ANIM_SHA.slice(0,12)}），停下`},1);
const animJ=JSON.parse(animBytes.toString('utf8'));
if(animJ.count!==ANIM_COUNT||animJ.fps!==ANIM_FPS||animJ.frames.length!==ANIM_COUNT)done({ok:false,report:`Air Flare：动画 count/fps ${animJ.count}/${animJ.fps} ≠ ${ANIM_COUNT}/${ANIM_FPS}`},1);
for(const L of BODY){const p=path.join(ROOT,L.file);if(!fs.existsSync(p))done({ok:false,report:`Air Flare：缺定稿身体文件 ${L.file}，停下`},1);
  const b=fs.readFileSync(p),ok=sha(b)===L.sha256||(!L.bin&&sha(Buffer.from(lf(L.file)))===L.sha256);
  if(!ok)done({ok:false,report:`Air Flare：定稿身体 ${L.name} ${L.file} SHA ${sha(b).slice(0,12)} ≠ ${L.sha256.slice(0,12)}（不是预览原字节），停下`},1);}
const PJ=JSON.parse(lf(PATCHES));
if(sha(Buffer.from(lf(PJ.shared.js)))!==PJ.shared.jsSha256||sha(Buffer.from(lf(PJ.shared.html)))!==PJ.shared.htmlSha256)
  done({ok:false,report:`Air Flare：共用渲染页 ${PJ.shared.js} / ${PJ.shared.html} 变了（AF 页是按旧版生成的），停下`},1);
{ // AF 页 = 头注释 + 共用 move.js 里 6 处换成标记块；把标记块换回原行必须 = 共用 move.js（= make_page.py --check 同一规则）
  const js=lf(PAGE_JS),nl=js.indexOf('\n');let body=js.slice(nl+1);const seen=[];
  const re=/\/\/ >>> AF-R2V34 ([a-z0-9-]+) — [^\n]*\n(?:.*\n)*?\/\/ <<< AF-R2V34\n/g;
  body=body.replace(re,(m,tag)=>{seen.push(tag);const p=PJ.patches.find(x=>x.tag===tag);if(!p)return m;return p.mode==='replace'?p.orig.join('\n')+'\n':'';});
  const want=PJ.patches.map(p=>p.tag);
  if(!js.startsWith('// AF 专用渲染页 r2-v34')||seen.join()!==want.join()||sha(Buffer.from(body))!==PJ.shared.jsSha256||lf(PAGE)!==lf(PJ.shared.html).replace('src="./move.js"','src="./move-airflare.js"'))
    done({ok:false,report:`Air Flare：AF 渲染页 ${PAGE_JS} 不是「共用 move.js + 6 段 AF-R2V34 标记块」（标记块 ${seen.join(',')}），停下`},1);
}
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const pkgJson=path.join(out,'packages',ID,'package.json'),sdir=path.join(out,'stills',ID),stillsMan=path.join(sdir,'stills-manifest.json');
if(fs.existsSync(pkgJson)&&fs.existsSync(stillsMan)&&!probeOnly)done({ok:true,skipped:true,out,report:`Air Flare r2-v34：已完成（${path.join(out,'packages',ID)}、${sdir}），未重复渲染。`},0);
const mdir=path.join(out,'masters',ID),work=path.join(out,'_airflare-work');
const t0=Date.now();
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
async function withPage(qs,{fx=true,vp=size}={},fn){
  const srv=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u===HAIR_ALIAS)u=HAIR_REAL;const f=path.join(ROOT,u);
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
    r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  if(C.playwright_browsers_path)process.env.PLAYWRIGHT_BROWSERS_PATH=C.playwright_browsers_path;
  const {chromium}=await import(pathToFileURL(C.playwright_module).href);
  const cargs=Array.isArray(C.chromium_args)?C.chromium_args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'];
  const b=await chromium.launch({args:cargs,...(C.chromium_channel?{channel:C.chromium_channel}:{})});
  const errs=[],got=[];
  try{
    const p=await b.newPage({viewport:{width:vp,height:vp},deviceScaleFactor:1});
    p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text());});
    p.on('response',r=>{const u=new URL(r.url()).pathname;if(r.status()>=400)errs.push(`HTTP ${r.status()} ${u}`);else if(/\.glb$|toon-r5\.js$|crotchfix|fx\.js$/.test(u))got.push(u);});
    await p.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}?anim=/${ANIM}&hair=spiky&size=${vp}&bgL=${encodeURIComponent(TH_L)}&bgD=${encodeURIComponent(TH_D)}${fx?'':'&fx=0'}&${qs}`);
    await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
    const info=await p.evaluate(()=>({...__T.info,count:__T.count,fps:__T.fps,crotchfix:{pants:__AFCF.pants,r7:!!__AFCF.r7,v31:!!__AFCF.v31,v31version:__AFCF.v31version,err:__AFCF.err,
      r7verts:__AFCF.r7?.stats.verts,v31verts:__AFCF.v31?.stats.verts,v31volVerts:__AFCF.v31?.stats.volVerts}}));
    const cf=info.crotchfix;if(!cf.pants||!cf.r7||!cf.v31||cf.v31version!=='v3.1'||cf.err.length)throw Error('crotchfix layers not active '+JSON.stringify(cf));
    // 定稿身体：无腕辅助骨（wf 空壳）、刺猬头、fx 按需；加载到的文件 = page/model/coach-v3r3.glb、page/toon-r5.js、hair（映射）、两层（+ fx.js）
    const wantGot=[`/${PAGE_DIR}/model/coach-v3r3.glb`,`/${PAGE_DIR}/toon-r5.js`,HAIR_ALIAS,`/${PAGE_DIR}/crotchfix.js`,`/${PAGE_DIR}/crotchfix-v31.js`,...(fx?['/tools/v5/runtime/fx.js']:[])];
    const glbs=got.filter(u=>/\.glb$/.test(u));
    if(wantGot.some(u=>!got.includes(u))||glbs.some(u=>u!==`/${PAGE_DIR}/model/coach-v3r3.glb`&&u!==HAIR_ALIAS)||(!fx&&got.some(u=>/fx\.js$/.test(u))))throw Error('body files loaded '+JSON.stringify(got));
    if(info.count!==ANIM_COUNT||info.fps!==ANIM_FPS||info.hair!=='spiky'||info.wrist?.length!==0||info.shadow!==fx)throw Error('unexpected page state '+JSON.stringify(info));
    info.loaded=got;
    return await fn(p,info,errs);
  }finally{await b.close();srv.close();}
}
const bodyRecord=()=>({page:PAGE,source:PREVIEW+'（hark-mhgd 2026-11-29 16:00）',order:'coach-v3r3 → toon-r5（hair spiky = hair-v3r5）→ r7 crotchfix.js → crotchfix-v3.1 → fx.js（= af-crotch-preview app.js L123–160；无 wristfix）',
  patches:{file:PATCHES,sha256:sha(Buffer.from(lf(PATCHES))),pageJsSha256:sha(Buffer.from(lf(PAGE_JS))),sharedJsSha256:PJ.shared.jsSha256},
  files:BODY.map(L=>({name:L.name,file:L.file,sha256:L.sha256,bytes:L.bytes,url:L.url}))});
fs.mkdirSync(work,{recursive:true});
// ================= 成片（同 r2-v33；--stills-only 跳过）
let WIN=null,probe=null;
const winFile=path.join(work,'window.json');
if(!stillsOnly&&!fs.existsSync(pkgJson)){
if(opt('--win')){const v=opt('--win').split(',').map(Number);WIN={x:v[0],y:v[1],w:v[2],source:'--win'};}
else if(fs.existsSync(winFile)&&!probeOnly){WIN=JSON.parse(fs.readFileSync(winFile,'utf8'));}
else{
  try{
    probe=await withPage(`vx=${-size/2}&vy=${-size/2}&vw=${2*size}`,{},async(p,info,errs)=>{
      const bb=[Infinity,Infinity,-Infinity,-Infinity];let edge=false;const frames=[];
      for(let k=0;k<=N;k+=PROBE_EVERY){const f=k*STEP;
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
  }catch(e){done({ok:false,report:'Air Flare：取景探测失败 '+String(e.message||e).slice(0,300)},3);}
  if(probe.edge||!isFinite(probe.bbox[0]))done({ok:false,probe,report:'Air Flare：取景探测时身体/投影碰到 2 倍视野边缘（或画面全空），停下回报，不渲染'},1);
  const [x0,y0,x1,y1]=probe.bbox,w=Math.ceil(Math.max(x1-x0,y1-y0)+2*MARGIN),cx=(x0+x1)/2,cy=(y0+y1)/2;
  WIN={x:Math.round(cx-w/2),y:Math.round(cy-w/2),w,source:'probe',bbox:probe.bbox,probeFrames:probe.frames,margin:MARGIN};
  if(!probeOnly)fs.writeFileSync(winFile,JSON.stringify(WIN));
}
if(probeOnly)done({ok:true,probeOnly:true,window:WIN,report:`Air Flare r2-v34 取景探测（定稿身体）：窗口 x=${WIN.x} y=${WIN.y} w=${WIN.w}（1080 视图 px）`},0);
if(!fs.existsSync(path.join(mdir,'layer-manifest.json'))){
  if(fs.existsSync(mdir)){const q=path.join(out,'_quarantine',`${ID}_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(mdir,path.join(q,'masters'));}
  const poses=[];
  try{
    await withPage(`vx=${WIN.x*size/1080}&vy=${WIN.y*size/1080}&vw=${WIN.w*size/1080}`,{},async(p,info,errs)=>{
      fs.writeFileSync(path.join(work,'info.json'),JSON.stringify(info));
      for(let k=0;k<=N;k++){const f=k*STEP;
        for(const pass of ['bodyL','bodyD','shadow']){const fn=path.join(work,`${pass}-${String(k).padStart(4,'0')}.png`);
          const url=await p.evaluate(([f,pass])=>__T.frame(f,pass),[f,pass]);fs.writeFileSync(fn,Buffer.from(url.split(',')[1],'base64'));}
        const cfs=await p.evaluate(()=>({r7:{theta:+__AFCF.r7.stats.theta.toFixed(2),s:+__AFCF.r7.stats.s.toFixed(4),maxLift:+__AFCF.r7.stats.maxLift.toFixed(5),moved:__AFCF.r7.stats.moved,err:__AFCF.r7.stats.err||null},
          v31:{s:+(+__AFCF.v31.stats.s).toFixed(4),maxOff:+__AFCF.v31.stats.maxOff||0,err:__AFCF.v31.stats.err||null}}));
        if(cfs.r7.err||cfs.v31.err)throw Error('crotchfix error '+JSON.stringify(cfs));
        poses.push({frame:k,anim:f,crotchfix:cfs,...await p.evaluate(f=>__T.pose(f),f)});
        if(errs.length)throw Error('page errors: '+errs.join(' | '));
        console.log(JSON.stringify({event:'frame',id:ID,frame:k,ms:Date.now()-t0}));}
    });
  }catch(e){done({ok:false,report:'Air Flare：渲染失败 '+String(e.message||e).slice(0,300)},3);}
  const mx=Math.max(...poses.map(x=>x.spread));fs.writeFileSync(path.join(work,'spread.json'),JSON.stringify(poses.map(x=>+(x.spread/mx).toFixed(6))));
  fs.writeFileSync(path.join(work,'pose.json'),JSON.stringify({format:'pose-hub-v5-pose@1',actionId:ID,fps:FPS,frames:poses}));
  const info0=JSON.parse(fs.readFileSync(path.join(work,'info.json'),'utf8')),live=poses.filter(x=>x.frame<N);
  const CF={page:PAGE,order:'toon-r5 → r7 crotchfix.js → crotchfix-v3.1 → fx.js（= af-crotch-preview app.js L144–160）',params:'defaults（预览 URL 未带任何 cf 参数）',source:PREVIEW,
    layers:BODY.filter(L=>L.name==='r7'||L.name==='v3.1').map(L=>({name:L.name,file:L.file,sha256:L.sha256,bytes:L.bytes,url:L.url})),
    init:{r7verts:info0.crotchfix.r7verts,v31verts:info0.crotchfix.v31verts,v31volVerts:info0.crotchfix.v31volVerts,v31version:info0.crotchfix.v31version},
    applied:{frames:live.length,r7Frames:live.filter(x=>x.crotchfix.r7.s>0).length,v31Frames:live.filter(x=>x.crotchfix.v31.s>0).length,
      r7MaxLiftM:Math.max(...live.map(x=>x.crotchfix.r7.maxLift)),v31MaxOffM:Math.max(...live.map(x=>x.crotchfix.v31.maxOff))}};
  const m=spawnSync(PY,[path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),'--work',work,'--bg-light',TH_L,'--bg-dark',TH_D,'--root',out,'--id',ID,'--frames',String(N),'--size',String(size)],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(m.status!==0)done({ok:false,report:'Air Flare：合成投影失败 '+(m.stderr||'').slice(-300)},3);
  const lm=path.join(mdir,'layer-manifest.json'),man=JSON.parse(fs.readFileSync(lm,'utf8'));
  man.recipe={path:ANIM,sha256:ANIM_SHA,source:'r9f = af-crotch-preview anim/breaking-airflare-r9f.json 原字节（codex/airflare-r2-v33-publish 首次提交）'};
  man.authoringModel='Air Flare r9f（7 段视频多机位拟合融合，起步 + 三圈 + 收势；661 帧 @120 fps）';
  const loop=man.frames.filter(f=>!f.endpoint),top=Math.max(...loop.map(f=>f.pulse)),plat=loop.filter(f=>f.pulse>=top-1e-6).map(f=>f.frame);
  const autoPeak=plat[Math.floor(plat.length/2)];
  if(!loop.some(f=>f.frame===COVER))done({ok:false,report:`Air Flare：封面帧 ${COVER} 不在成片帧 0…${N-1}`},3);
  for(const f of man.frames)f.pulse=f.frame===COVER?1:Math.min(f.pulse,0.999);
  man.v5={...man.v5,look:'AF approved body (af-crotch-preview ?model=v3r3&skin=toon&hair=spiky): coach-v3r3 + toon-r5 + spiky hair-v3r5 + crotchfix r7 + v3.1 + fx.js, no wristfix; video frame k = anim frame 2k (0.5x)',
    body:bodyRecord(),crotchfix:CF,window:WIN,anim:{fps:ANIM_FPS,count:ANIM_COUNT,step:STEP,videoFrames:N},
    cover:{videoFrame:COVER,trackFrame:COVER_TRACK,rule:'开哥 segments loop2 lap2 coverFrame（推地腾空）',autoPeak:{videoFrame:autoPeak,trackFrame:autoPeak*STEP,rule:'max leg spread (middle of plateau)'}}};
  fs.writeFileSync(lm+'.tmp',JSON.stringify(man,null,1)+'\n');fs.renameSync(lm+'.tmp',lm);
}
const pdir=path.join(out,'packages',ID);
if(fs.existsSync(pdir)){const q=path.join(out,'_quarantine',`${ID}_pkg_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(pdir,path.join(q,'packages'));}
const c=spawnSync(PY,[path.join(ROOT,'tools/action-package-v3/compose.py'),'--root',out,'--id',ID,'--profile',path.join(ROOT,'tools/v5/profile-v5.json')],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
if(c.status!==0||!fs.existsSync(pkgJson))done({ok:false,report:'Air Flare：打包失败 '+(c.stderr||'').slice(-300)},3);
}
if(probeOnly)done({ok:false,report:'Air Flare：成片已完成，不需要 --probe-only'},1);
// ================= 4) 静帧：5 张阶段封面 + 1 张首启人物图（?fx=0，相机 cams.v0；每帧单独取景）
if(!fs.existsSync(stillsMan)){
  const sw=path.join(out,'_airflare-stills-work');
  if(fs.existsSync(sdir)){const q=path.join(out,'_quarantine',`${ID}_stills_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(sdir,path.join(q,'stills'));}
  fs.mkdirSync(sw,{recursive:true});
  const rawList=[];
  try{
    // a) 2 倍视野（1080 视图）探测每帧外接框
    const PS=1080,boxes={};
    await withPage(`vx=${-PS/2}&vy=${-PS/2}&vw=${2*PS}`,{fx:false,vp:PS},async(p,info,errs)=>{
      for(const s of STILLS){if(boxes[s.trackFrame])continue;
        const r=await p.evaluate(async f=>{const url=__T.frame(f,'body');const im=new Image();im.src=url;await im.decode();
          const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
          const d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
          for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
          return {w:c.width,x0,y0,x1,y1};},s.trackFrame);
        if(r.x1<0||r.x0<=0||r.y0<=0||r.x1>=r.w-1||r.y1>=r.w-1)throw Error(`still probe f${s.trackFrame} empty or touches the 2x view edge `+JSON.stringify(r));
        const k=2*1080/r.w,o=-540;boxes[s.trackFrame]=[o+r.x0*k,o+r.y0*k,o+(r.x1+1)*k,o+(r.y1+1)*k].map(v=>+v.toFixed(2));
        if(errs.length)throw Error('page errors: '+errs.join(' | '));}
    });
    // b) 按外接框 + 4% 边距取正方形窗口，STILL_SIZE px 渲 bodyL / bodyD
    for(const s of STILLS){const [x0,y0,x1,y1]=boxes[s.trackFrame],w=Math.max(x1-x0,y1-y0)*(1+2*STILL_MARGIN),cx=(x0+x1)/2,cy=(y0+y1)/2;
      s.window={x:+(cx-w/2).toFixed(2),y:+(cy-w/2).toFixed(2),w:+w.toFixed(2),bbox:boxes[s.trackFrame]};}
    const groups=[...new Set(STILLS.map(s=>s.trackFrame))];
    for(const f of groups){const W=STILLS.find(s=>s.trackFrame===f).window,k=STILL_SIZE/1080;
      await withPage(`vx=${W.x*k}&vy=${W.y*k}&vw=${W.w*k}`,{fx:false,vp:STILL_SIZE},async(p,info,errs)=>{
        const files={};
        for(const pass of ['bodyL','bodyD']){const fn=path.join(sw,`f${f}-${pass}.png`);const url=await p.evaluate(([f,pass])=>__T.frame(f,pass),[f,pass]);fs.writeFileSync(fn,Buffer.from(url.split(',')[1],'base64'));files[pass]=fn;}
        const cfs=await p.evaluate(()=>({r7:{s:+__AFCF.r7.stats.s.toFixed(4),maxLift:+__AFCF.r7.stats.maxLift.toFixed(5),err:__AFCF.r7.stats.err||null},v31:{s:+(+__AFCF.v31.stats.s).toFixed(4),maxOff:+__AFCF.v31.stats.maxOff||0,err:__AFCF.v31.stats.err||null}}));
        if(cfs.r7.err||cfs.v31.err)throw Error('crotchfix error '+JSON.stringify(cfs));
        if(errs.length)throw Error('page errors: '+errs.join(' | '));
        rawList.push({trackFrame:f,window:W,size:STILL_SIZE,bodyL:files.bodyL,bodyD:files.bodyD,crotchfix:cfs,loaded:info.loaded});
        console.log(JSON.stringify({event:'still',id:ID,trackFrame:f,ms:Date.now()-t0}));
      });}
  }catch(e){done({ok:false,report:'Air Flare：静帧渲染失败 '+String(e.message||e).slice(0,300)},3);}
  const job={id:ID,bgLight:TH_L,bgDark:TH_D,stills:STILLS.map(s=>({key:s.key,kind:s.kind,trackFrame:s.trackFrame})),raw:rawList,body:bodyRecord(),camera:'anim.cams.v0（= 成片相机）',fx:false,
    margin:STILL_MARGIN,renderScript:'tools/airflare-r2-v34/render-airflare-r2v34.mjs'};
  fs.writeFileSync(path.join(sw,'job.json'),JSON.stringify(job,null,1));
  const ms=spawnSync(PY,[path.join(ROOT,'tools/airflare-r2-v34/make_stills.py'),'--job',path.join(sw,'job.json'),'--out',sdir],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(ms.status!==0||!fs.existsSync(stillsMan))done({ok:false,report:'Air Flare：静帧排版失败 '+((ms.stderr||'')+(ms.stdout||'')).slice(-300)},3);
}
const mins=Math.round((Date.now()-t0)/60000);
// QA 总览：成片 light start/peak/end + dark cover + 6 张静帧（棋盘底）→ <out>/_qa/breaking-airflare.jpg，推孤立分支 qa/airflare-r2-v34（只推结果图）
const qa=path.join(out,'_qa');fs.mkdirSync(qa,{recursive:true});
const sh=spawnSync(PY,[path.join(ROOT,'tools/airflare-r2-v34/make_stills.py'),'--qa-sheet',path.join(out,'packages',ID,'v5-toon'),sdir,path.join(qa,ID+'.jpg')],{encoding:'utf8'});
let pushed=null,pushErr=sh.status===0?null:'preview sheet failed '+(sh.stderr||'').slice(-200);
if(!noPush&&!pushErr){try{
  const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
  const env={...process.env,GIT_INDEX_FILE:path.join(work,'qa.index')};
  const G=path.resolve(ROOT,g(['rev-parse','--git-common-dir']));
  const gq=x=>execFileSync('git',['--git-dir',G,'--work-tree',qa,...x],{cwd:ROOT,encoding:'utf8',env}).trim();
  gq(['add','-A','.']);const tree=gq(['write-tree']);
  const remote=g(['ls-remote','origin','refs/heads/'+QA_BRANCH]).split(/\s+/)[0];
  if(remote)g(['fetch','-q','origin',`+refs/heads/${QA_BRANCH}:refs/remotes/origin/${QA_BRANCH}`]);
  const cm=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m','qa: V5 '+ID+' approved body + phase covers r2-v34 (results only)']);
  g(['push','origin',`${cm}:refs/heads/${QA_BRANCH}`]);pushed=cm;fs.rmSync(path.join(work,'qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);}}
const SM=JSON.parse(fs.readFileSync(stillsMan,'utf8'));
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/blob/${QA_BRANCH}/${ID}.jpg`;
done({ok:true,out,id:ID,minutes:mins,window:WIN??(fs.existsSync(winFile)?JSON.parse(fs.readFileSync(winFile,'utf8')):null),stills:SM.files.map(f=>`${f.key}:${f.variant}:${f.width}x${f.height}:${f.sha256.slice(0,12)}`),qaCommit:pushed,error:pushErr,
  report:`Air Flare r2-v34 完成（定稿身体 coach-v3r3 ce9b7f1f + toon-r5 49e49946 + hair-v3r5 4ddb1edf + 裆部 r7 6236b03d + v3.1 0eabfa49）：成片 ${N} 帧（30fps，${(N/30).toFixed(2)} s，0.5x），封面帧 ${COVER}；静帧 ${SM.files.length} 个文件（5 阶段封面 + 首启图，webp 900×1000），用时 ${mins} 分钟；成片在 ${path.join(out,'packages',ID)}，静帧在 ${sdir}。`+(pushed?`预览：${url}`:`预览推送：${pushErr??'未推送'}`)},pushErr&&!noPush?4:0);
