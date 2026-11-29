#!/usr/bin/env node
// Air Flare（breaking-airflare）r9f 换轨重渲（r2-v33）。由 tools/airflare-r2-v30/render-airflare.mjs（r2-v30 成片所用，@16b148a3）改出；
// 模型 / 合成 / 打包 / 取景探测 / QA 推送不变（V5 日漫画风：coach-v3r3-wristfix + wristfix-r2 + toon-r6 + 刺猬头 + fx.js，同 r2-v30），改 5 处：
//   1) 动画固定 = tools/v5/breaking/release/breaking-airflare-r9f.json（r9f，686,997 B，SHA 5cdead11…，661 帧 @120 fps；= 预览 af-crotch-preview
//      anim/breaking-airflare-r9f.json 原字节，本分支首次提交，**不改姿势**）。r9f 每帧多一个 `lock` 键，渲染页 move.js 只读 q / p，不受影响；
//   2) 帧数：0.5x 规则同 r2-v30（N = floor((count-1)/STEP)，视频帧 k = 轨道帧 2k）：661 帧 → N = 330，渲 k = 0…330（= 轨道帧 0…660，覆盖全程），
//      merge-shadow 把第 330 帧记为 endpoint，成片 = 视频帧 0…329（330 帧 = 11.00 s @30 fps；r2-v30 是 310 帧 10.33 s）；
//   3) 封面帧固定 = 视频帧 184（= 轨道帧 368 = 开哥 loop2「推地腾空」第 2 圈的 coverFrame，腾空展开）。compose.py 的封面 / 缩略图 / 关键帧 peak
//      取「pulse 最大」那帧（pulse 只用于选 peak，不影响画面），r2-v30 让 pulse = 两脚张开度 → 自动选中了视频帧 224。这里母帧清单补记时把第 184 帧的
//      pulse 设为 1、其余封顶 0.999（真实张开度另存 _airflare-work/spread.json 与清单 v5.cover.autoPeak），compose 于是选 184；
//   4) QA 总览推孤立分支 qa/airflare-r2-v33；母帧清单 recipe / authoringModel / v5.anim 记 r9f；
//   5) 裆部两层（hark-mhgd 2026-11-29 13:04：成片要与开哥看过的预览一致）：渲染页换成 AF 专用 tools/airflare-r2-v33/page/move-airflare.html
//      = 共用渲染页 tools/v5/breaking/move.html / move.js 原样 + 两段标记块（AF-CROTCHFIX），按预览 app.js 的顺序 toon → r7 crotchfix.js → crotchfix-v3.1 → fx 叠上
//      两层（两个文件从预览 Worker 原字节拷来，见 page/SOURCE.md；参数全用默认 = 预览 URL 没带任何 cf 参数）。共用渲染页 / runtime / 其他 299 个动作一个字节都不改；
//      开渲前核：两层 SHA = 下面常量、AF 页去掉标记块后 = 共用 move.js / move.html（SHA 常量），页面加载后两层都在、逐帧无报错；母帧清单 v5.crotchfix 记两层 SHA 与逐帧生效统计。
// 用法（渲染机，Pose-Hub 工作树在发布分支上）：
//   node tools/airflare-r2-v33/render-airflare-r9f.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only]
// 可续跑：母帧已完成（masters/breaking-airflare/layer-manifest.json）跳过渲染；packages/breaking-airflare/package.json 存在 = 完成。
// 最后一行打印 JSON（含 report）。退出码：0 完成；1 前置 / 探测不过（不渲染）；3 渲染 / 合成 / 打包失败；4 只有 QA 总览推送失败（成片没问题）。
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const ID='breaking-airflare',ANIM='tools/v5/breaking/release/breaking-airflare-r9f.json',FPS=30,STEP=2;
const ANIM_SHA='5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351';   // r9f 原字节（686,997 B，md5 206a21c0…）
const ANIM_COUNT=661,ANIM_FPS=120,N=Math.floor((ANIM_COUNT-1)/STEP);              // 330
const COVER_TRACK=368,COVER=COVER_TRACK/STEP;                                       // 184（开哥 loop2 第 2 圈 coverFrame）
const QA_BRANCH='qa/airflare-r2-v33',PROBE_EVERY=5,MARGIN=30;
// 5) AF 专用渲染页 + 两层裆部修正（预览 https://af-crotch-preview.294851575.workers.dev/ 默认开启的两层，原字节）
const PAGE='tools/airflare-r2-v33/page/move-airflare.html',PAGE_JS='tools/airflare-r2-v33/page/move-airflare.js';
const CF_LAYERS=[{name:'r7',file:'tools/airflare-r2-v33/page/crotchfix.js',sha256:'6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434',bytes:15971,url:'https://af-crotch-preview.294851575.workers.dev/crotchfix.js'},
  {name:'v3.1',file:'tools/airflare-r2-v33/page/crotchfix-v31.js',sha256:'0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c',bytes:21380,url:'https://af-crotch-preview.294851575.workers.dev/crotchfix-v31.js'}];
const SHARED_JS='tools/v5/breaking/move.js',SHARED_JS_SHA='96b0002689ecefcebc835e8ce0ba54df23cb805cc34f181fe5f44ea60401b43c';   // 共用渲染页（r2-v30 所用 @091e9057，LF）
const SHARED_HTML='tools/v5/breaking/move.html',SHARED_HTML_SHA='9967108bc9d69419e2984509f067596f11520ddd1327ffede403f52694f06f2a';
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
if(!opt('--out'))done({ok:false,report:'用法: node tools/airflare-r2-v33/render-airflare-r9f.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only]'},1);
const out=path.resolve(opt('--out')),size=+(opt('--size')||1080),noPush=args.includes('--no-push'),probeOnly=args.includes('--probe-only');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// 动画：工作区文件按行尾无关比对（.gitattributes text=auto，Windows 检出可能是 CRLF；JSON 本身单行）
const animBytes=fs.readFileSync(path.join(ROOT,ANIM));
if(sha(animBytes)!==ANIM_SHA&&sha(Buffer.from(animBytes.toString('utf8').replace(/\r\n/g,'\n')))!==ANIM_SHA)
  done({ok:false,report:`Air Flare：${ANIM} 不是 r9f（SHA ${sha(animBytes).slice(0,12)} ≠ ${ANIM_SHA.slice(0,12)}），停下`},1);
const animJ=JSON.parse(animBytes.toString('utf8'));
// 5) 两层原字节 + AF 页 = 共用页 + 标记块（行尾无关：.gitattributes text=auto，Windows 检出可能是 CRLF）
const lf=f=>fs.readFileSync(path.join(ROOT,f),'utf8').replace(/\r\n/g,'\n');
for(const L of CF_LAYERS){const b=fs.readFileSync(path.join(ROOT,L.file));
  if(sha(b)!==L.sha256&&sha(Buffer.from(lf(L.file)))!==L.sha256)done({ok:false,report:`Air Flare：裆部层 ${L.file} SHA ${sha(b).slice(0,12)} ≠ ${L.sha256.slice(0,12)}（不是预览原字节），停下`},1);}
if(sha(Buffer.from(lf(SHARED_JS)))!==SHARED_JS_SHA||sha(Buffer.from(lf(SHARED_HTML)))!==SHARED_HTML_SHA)done({ok:false,report:`Air Flare：共用渲染页 ${SHARED_JS} / ${SHARED_HTML} 变了（AF 页是按旧版拷的），停下`},1);
{const js=lf(PAGE_JS),blocks=js.match(/\/\/ >>> AF-CROTCHFIX[\s\S]*?\/\/ <<< AF-CROTCHFIX\n/g)||[];
  if(blocks.length!==2||sha(Buffer.from(js.replace(/\/\/ >>> AF-CROTCHFIX[\s\S]*?\/\/ <<< AF-CROTCHFIX\n/g,'')))!==SHARED_JS_SHA||sha(Buffer.from(lf(PAGE).replace('src="./move-airflare.js"','src="./move.js"')))!==SHARED_HTML_SHA)
    done({ok:false,report:`Air Flare：AF 渲染页 ${PAGE_JS} 不是「共用 move.js + 2 段 AF-CROTCHFIX 标记块」（标记块 ${blocks.length} 段），停下`},1);}
if(animJ.count!==ANIM_COUNT||animJ.fps!==ANIM_FPS||animJ.frames.length!==ANIM_COUNT)done({ok:false,report:`Air Flare：动画 count/fps ${animJ.count}/${animJ.fps} ≠ ${ANIM_COUNT}/${ANIM_FPS}`},1);
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const pkgJson=path.join(out,'packages',ID,'package.json');
if(fs.existsSync(pkgJson)&&!probeOnly)done({ok:true,skipped:true,out,report:`Air Flare：已完成（${path.join(out,'packages',ID)}），未重复渲染。`},0);
const mdir=path.join(out,'masters',ID),work=path.join(out,'_airflare-work');
const t0=Date.now();
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
async function withPage(qs,fn){   // 静态服务：toon-r6 按页面相对路径读 model/hair-v3r5.glb，AF 页在 page/ 下 → 也改写到 runtime/model
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname).replace('/tools/v5/breaking/model/','/tools/v5/runtime/model/').replace('/tools/airflare-r2-v33/page/model/','/tools/v5/runtime/model/');const f=path.join(ROOT,u);
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
    r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  if(C.playwright_browsers_path)process.env.PLAYWRIGHT_BROWSERS_PATH=C.playwright_browsers_path;
  const {chromium}=await import(pathToFileURL(C.playwright_module).href);
  const cargs=Array.isArray(C.chromium_args)?C.chromium_args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'];
  const b=await chromium.launch({args:cargs,...(C.chromium_channel?{channel:C.chromium_channel}:{})});
  const errs=[];
  try{
    const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
    p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text());});
    await p.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}?anim=/${ANIM}&hair=spiky&size=${size}&bgL=${encodeURIComponent(TH_L)}&bgD=${encodeURIComponent(TH_D)}&${qs}`);
    await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
    const info=await p.evaluate(()=>({...__T.info,count:__T.count,fps:__T.fps,crotchfix:{pants:__AFCF.pants,r7:!!__AFCF.r7,v31:!!__AFCF.v31,v31version:__AFCF.v31version,err:__AFCF.err,
      r7verts:__AFCF.r7?.stats.verts,v31verts:__AFCF.v31?.stats.verts,v31volVerts:__AFCF.v31?.stats.volVerts}}));
    const cf=info.crotchfix;if(!cf.pants||!cf.r7||!cf.v31||cf.v31version!=='v3.1'||cf.err.length)throw Error('crotchfix layers not active '+JSON.stringify(cf));
    if(info.count!==ANIM_COUNT||info.fps!==ANIM_FPS||info.hair!=='spiky'||!info.shadow||info.wrist?.length!==2)throw Error('unexpected page state '+JSON.stringify(info));
    return await fn(p,info,errs);
  }finally{await b.close();srv.close();}
}
// ---- 3) 探测取景窗口（px，按 1080 视图计）
let WIN=null,probe=null;
fs.mkdirSync(work,{recursive:true});
const winFile=path.join(work,'window.json');
if(opt('--win')){const v=opt('--win').split(',').map(Number);WIN={x:v[0],y:v[1],w:v[2],source:'--win'};}
else if(fs.existsSync(winFile)&&!probeOnly){WIN=JSON.parse(fs.readFileSync(winFile,'utf8'));}
else{
  try{
    probe=await withPage(`vx=${-size/2}&vy=${-size/2}&vw=${2*size}`,async(p,info,errs)=>{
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
          // 探测画面 size px = 视图 2*size px，起点 (-size/2,-size/2) → 换算成 1080 视图坐标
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
if(probeOnly)done({ok:true,probeOnly:true,window:WIN,report:`Air Flare 取景探测：窗口 x=${WIN.x} y=${WIN.y} w=${WIN.w}（1080 视图 px）`},0);
// ---- 渲染母帧（同 render-move：bodyL / bodyD / shadow 三遍 → merge-shadow → compose）
if(!fs.existsSync(path.join(mdir,'layer-manifest.json'))){
  if(fs.existsSync(mdir)){const q=path.join(out,'_quarantine',`${ID}_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(mdir,path.join(q,'masters'));}
  const poses=[];
  try{
    await withPage(`vx=${WIN.x*size/1080}&vy=${WIN.y*size/1080}&vw=${WIN.w*size/1080}`,async(p,info,errs)=>{
      fs.writeFileSync(path.join(work,'info.json'),JSON.stringify(info));
      for(let k=0;k<=N;k++){const f=k*STEP;
        for(const pass of ['bodyL','bodyD','shadow']){const fn=path.join(work,`${pass}-${String(k).padStart(4,'0')}.png`);
          const url=await p.evaluate(([f,pass])=>__T.frame(f,pass),[f,pass]);fs.writeFileSync(fn,Buffer.from(url.split(',')[1],'base64'));}
        // 5) 本帧（三遍同一姿势）两层的生效统计：s = 姿态门强度，maxLift / maxOff = 最大位移（米）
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
  const CF={page:PAGE,order:'toon-r6 → r7 crotchfix.js → crotchfix-v3.1 → fx.js（= af-crotch-preview app.js L144–160）',params:'defaults（预览 URL 未带任何 cf 参数）',
    source:'https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f（hark-mhgd 2026-11-29 13:04）',
    layers:CF_LAYERS.map(L=>({name:L.name,file:L.file,sha256:L.sha256,bytes:L.bytes,url:L.url})),
    init:{r7verts:info0.crotchfix.r7verts,v31verts:info0.crotchfix.v31verts,v31volVerts:info0.crotchfix.v31volVerts,v31version:info0.crotchfix.v31version},
    applied:{frames:live.length,r7Frames:live.filter(x=>x.crotchfix.r7.s>0).length,v31Frames:live.filter(x=>x.crotchfix.v31.s>0).length,
      r7MaxLiftM:Math.max(...live.map(x=>x.crotchfix.r7.maxLift)),v31MaxOffM:Math.max(...live.map(x=>x.crotchfix.v31.maxOff))}};
  const m=spawnSync(PY,[path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),'--work',work,'--bg-light',TH_L,'--bg-dark',TH_D,'--root',out,'--id',ID,'--frames',String(N),'--size',String(size)],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(m.status!==0)done({ok:false,report:'Air Flare：合成投影失败 '+(m.stderr||'').slice(-300)},3);
  // ---- 4) 母帧清单补记真实来源（merge-shadow 写死的是托马斯动画）
  const lm=path.join(mdir,'layer-manifest.json'),man=JSON.parse(fs.readFileSync(lm,'utf8'));
  man.recipe={path:ANIM,sha256:ANIM_SHA,source:'r9f = af-crotch-preview anim/breaking-airflare-r9f.json 原字节（本分支 codex/airflare-r2-v33-publish 首次提交）'};
  man.authoringModel='Air Flare r9f（7 段视频多机位拟合融合，起步 + 三圈 + 收势；661 帧 @120 fps）';
  // 3) 封面帧：pulse 只给 compose.py 选 peak（封面 / 缩略图 / peak 关键帧）用；真实张开度留档
  const loop=man.frames.filter(f=>!f.endpoint),top=Math.max(...loop.map(f=>f.pulse)),plat=loop.filter(f=>f.pulse>=top-1e-6).map(f=>f.frame);
  const autoPeak=plat[Math.floor(plat.length/2)];
  if(!loop.some(f=>f.frame===COVER))done({ok:false,report:`Air Flare：封面帧 ${COVER} 不在成片帧 0…${N-1}`},3);
  for(const f of man.frames)f.pulse=f.frame===COVER?1:Math.min(f.pulse,0.999);
  man.v5={...man.v5,look:'Pose Studio v3r7 default entry (spiky hair, fx on) + v3r8b wristfix + AF crotchfix r7 + v3.1 (af-crotch-preview); video frame k = anim frame 2k (0.5x)',crotchfix:CF,
    window:WIN,anim:{fps:ANIM_FPS,count:ANIM_COUNT,step:STEP,videoFrames:N},
    cover:{videoFrame:COVER,trackFrame:COVER_TRACK,rule:'开哥 segments loop2 lap2 coverFrame（推地腾空）',autoPeak:{videoFrame:autoPeak,trackFrame:autoPeak*STEP,rule:'max leg spread (middle of plateau)'}}};
  fs.writeFileSync(lm+'.tmp',JSON.stringify(man,null,1)+'\n');fs.renameSync(lm+'.tmp',lm);
}
const pdir=path.join(out,'packages',ID);
if(fs.existsSync(pdir)){const q=path.join(out,'_quarantine',`${ID}_pkg_${new Date().toISOString().replace(/[:.]/g,'-')}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(pdir,path.join(q,'packages'));}
const c=spawnSync(PY,[path.join(ROOT,'tools/action-package-v3/compose.py'),'--root',out,'--id',ID,'--profile',path.join(ROOT,'tools/v5/profile-v5.json')],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
if(c.status!==0||!fs.existsSync(pkgJson))done({ok:false,report:'Air Flare：打包失败 '+(c.stderr||'').slice(-300)},3);
const mins=Math.round((Date.now()-t0)/60000);
// QA 总览：light start/peak/end + dark cover → <out>/_qa/breaking-airflare.jpg，推孤立分支 qa/airflare-r2-v30（只推结果图）
const qa=path.join(out,'_qa');fs.mkdirSync(qa,{recursive:true});
const sh=spawnSync(PY,['-c',`import sys;from PIL import Image
r=sys.argv[1];o=sys.argv[2];fs=['light/start.720.png','light/peak.720.png','light/end.720.png','dark/cover.720.jpg']
im=Image.new('RGB',(4*360,360));[im.paste(Image.open(r+'/'+f).convert('RGB').resize((360,360)),(i*360,0)) for i,f in enumerate(fs)];im.save(o,quality=85)`,path.join(out,'packages',ID,'v5-toon'),path.join(qa,ID+'.jpg')],{encoding:'utf8'});
let pushed=null,pushErr=sh.status===0?null:'preview sheet failed';
if(!noPush&&!pushErr){try{
  const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
  const env={...process.env,GIT_INDEX_FILE:path.join(work,'qa.index')};
  const G=path.resolve(ROOT,g(['rev-parse','--git-common-dir']));
  const gq=x=>execFileSync('git',['--git-dir',G,'--work-tree',qa,...x],{cwd:ROOT,encoding:'utf8',env}).trim();
  gq(['add','-A','.']);const tree=gq(['write-tree']);
  const remote=g(['ls-remote','origin','refs/heads/'+QA_BRANCH]).split(/\s+/)[0];
  if(remote)g(['fetch','-q','origin',`+refs/heads/${QA_BRANCH}:refs/remotes/origin/${QA_BRANCH}`]);
  const cm=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m','qa: V5 '+ID+' r9f r2-v33 (results only)']);
  g(['push','origin',`${cm}:refs/heads/${QA_BRANCH}`]);pushed=cm;fs.rmSync(path.join(work,'qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);}}
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/blob/${QA_BRANCH}/${ID}.jpg`;
done({ok:true,out,id:ID,minutes:mins,window:WIN,qaCommit:pushed,error:pushErr,report:`Air Flare r9f 成片完成：${N} 帧（30fps，${(N/30).toFixed(2)} s，0.5x），封面帧 ${COVER}，裆部 r7 ${CF_LAYERS[0].sha256.slice(0,8)} + v3.1 ${CF_LAYERS[1].sha256.slice(0,8)}，窗口 ${WIN.x},${WIN.y},${WIN.w}，用时 ${mins} 分钟；成片在 ${pdir}。`+(pushed?`预览：${url}`:`预览推送失败：${pushErr??'未推送'}`)},pushErr&&!noPush?4:0);
