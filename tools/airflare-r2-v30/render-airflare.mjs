#!/usr/bin/env node
// Air Flare（breaking-airflare）进包用的 V5 成片渲染（r2-v30）。由 tools/v5/breaking/render-move.mjs（PR #45 codex/breaking-moves-pr @ 091e9057，逐字带入本分支）
// 改出，只改 4 处，动作 / 模型 / 页面 / 合成 / 打包一律不变：
//   1) 动画固定 = tools/v5/breaking/release/breaking-airflare.json（PR #45 定稿 r7，621 帧 @120 fps，三圈；本分支是 091e9057 的原 blob，SHA 写死在下面核对）；
//   2) 帧数：render-move 按「循环」写死 N = count/STEP（621 是奇数 → 310.5，merge-shadow 会 int() 报错）。Air Flare 不是循环（起势 → 三圈 → 落地），
//      改为 N = floor((count-1)/STEP) = 310：视频帧 k = 动画帧 2k（k = 0…310，即 0…620，覆盖全程；与托马斯 / 2000 相同的 0.5x 播放约定），
//      merge-shadow 把第 N 帧记为 endpoint，成片 = 视频帧 0…309（10.33 s @30 fps）；
//   3) 取景窗口：render-move 要手量 --win；这里先做一次「探测」—— 同一页面、同一相机，视窗放大到 2 倍（四周各多半屏）每 5 个视频帧渲一次
//      body 与 shadow，扫透明度包围盒 → 取外接正方形 + 30 px 边距作为窗口（compose.py 之后还会按 union-of-all-frames 再裁一次，窗口只需不裁掉身体）。
//      包围盒碰到探测画面边缘 → 退出 1（动作跑出 2 倍视野，停下回报）。也可 --win x,y,w 手动指定（跳过探测）；
//   4) 母帧清单补记：merge-shadow.py 把 recipe 写死成托马斯动画（flare-arm8legs），母帧完成后这里把 layer-manifest.json 的 recipe / authoringModel /
//      v5.window 改成 Air Flare 的真实来源（只改这几个键，再写 complete 标记前不动帧文件）。
// 用法（渲染机，Pose-Hub 工作树在发布分支上）：
//   node tools/airflare-r2-v30/render-airflare.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only]
// 可续跑：母帧已完成（masters/breaking-airflare/layer-manifest.json）跳过渲染；packages/breaking-airflare/package.json 存在 = 完成。
// 最后一行打印 JSON（含 report）。退出码：0 完成；1 前置 / 探测不过（不渲染）；3 渲染 / 合成 / 打包失败；4 只有 QA 总览推送失败（成片没问题）。
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const ID='breaking-airflare',ANIM='tools/v5/breaking/release/breaking-airflare.json',FPS=30,STEP=2;
const ANIM_SHA='648c6b10c7c1266a07868195eb0a83574c7fe9fac21b6afed7a825ea767bf505';   // = 091e9057:tools/v5/breaking/release/breaking-airflare.json（md5 5f92dca9…）
const ANIM_COUNT=621,ANIM_FPS=120,N=Math.floor((ANIM_COUNT-1)/STEP);              // 310
const QA_BRANCH='qa/airflare-r2-v30',PROBE_EVERY=5,MARGIN=30;
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const done=(o,code)=>{console.log(JSON.stringify(o));process.exit(code);};
if(!opt('--out'))done({ok:false,report:'用法: node tools/airflare-r2-v30/render-airflare.mjs --out <run-dir> [--size 1080] [--win x,y,w] [--no-push] [--probe-only]'},1);
const out=path.resolve(opt('--out')),size=+(opt('--size')||1080),noPush=args.includes('--no-push'),probeOnly=args.includes('--probe-only');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// 动画：工作区文件按行尾无关比对（.gitattributes text=auto，Windows 检出可能是 CRLF；JSON 本身单行）
const animBytes=fs.readFileSync(path.join(ROOT,ANIM));
if(sha(animBytes)!==ANIM_SHA&&sha(Buffer.from(animBytes.toString('utf8').replace(/\r\n/g,'\n')))!==ANIM_SHA)
  done({ok:false,report:`Air Flare：${ANIM} 不是 PR #45 定稿 r7（SHA ${sha(animBytes).slice(0,12)} ≠ ${ANIM_SHA.slice(0,12)}），停下`},1);
const animJ=JSON.parse(animBytes.toString('utf8'));
if(animJ.count!==ANIM_COUNT||animJ.fps!==ANIM_FPS||animJ.frames.length!==ANIM_COUNT)done({ok:false,report:`Air Flare：动画 count/fps ${animJ.count}/${animJ.fps} ≠ ${ANIM_COUNT}/${ANIM_FPS}`},1);
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const pkgJson=path.join(out,'packages',ID,'package.json');
if(fs.existsSync(pkgJson)&&!probeOnly)done({ok:true,skipped:true,out,report:`Air Flare：已完成（${path.join(out,'packages',ID)}），未重复渲染。`},0);
const mdir=path.join(out,'masters',ID),work=path.join(out,'_airflare-work');
const t0=Date.now();
const {light:TH_L,dark:TH_D}=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/v5/profile-v5.json'),'utf8')).derivatives.themes;
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
async function withPage(qs,fn){
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname).replace('/tools/v5/breaking/model/','/tools/v5/runtime/model/');const f=path.join(ROOT,u);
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
    await p.goto(`http://127.0.0.1:${srv.address().port}/tools/v5/breaking/move.html?anim=/${ANIM}&hair=spiky&size=${size}&bgL=${encodeURIComponent(TH_L)}&bgD=${encodeURIComponent(TH_D)}&${qs}`);
    await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
    const info=await p.evaluate(()=>({...__T.info,count:__T.count,fps:__T.fps}));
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
        poses.push({frame:k,anim:f,...await p.evaluate(f=>__T.pose(f),f)});
        if(errs.length)throw Error('page errors: '+errs.join(' | '));
        console.log(JSON.stringify({event:'frame',id:ID,frame:k,ms:Date.now()-t0}));}
    });
  }catch(e){done({ok:false,report:'Air Flare：渲染失败 '+String(e.message||e).slice(0,300)},3);}
  const mx=Math.max(...poses.map(x=>x.spread));fs.writeFileSync(path.join(work,'spread.json'),JSON.stringify(poses.map(x=>+(x.spread/mx).toFixed(6))));
  fs.writeFileSync(path.join(work,'pose.json'),JSON.stringify({format:'pose-hub-v5-pose@1',actionId:ID,fps:FPS,frames:poses}));
  const m=spawnSync(PY,[path.join(ROOT,'tools/v5/thomas/merge-shadow.py'),'--work',work,'--bg-light',TH_L,'--bg-dark',TH_D,'--root',out,'--id',ID,'--frames',String(N),'--size',String(size)],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(m.status!==0)done({ok:false,report:'Air Flare：合成投影失败 '+(m.stderr||'').slice(-300)},3);
  // ---- 4) 母帧清单补记真实来源（merge-shadow 写死的是托马斯动画）
  const lm=path.join(mdir,'layer-manifest.json'),man=JSON.parse(fs.readFileSync(lm,'utf8'));
  man.recipe={path:ANIM,sha256:ANIM_SHA,source:'codex/breaking-moves-pr@091e9057a3dcfd987badba6949941128aa736fea (PR #45, r7)'};
  man.authoringModel='Air Flare r7（视频 2D 关键点重投影拟合，三圈；621 帧 @120 fps）';
  man.v5={...man.v5,look:'Pose Studio v3r7 default entry (spiky hair, fx on) + v3r8b wristfix; video frame k = anim frame 2k (0.5x)',
    window:WIN,anim:{fps:ANIM_FPS,count:ANIM_COUNT,step:STEP,videoFrames:N}};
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
  const cm=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m','qa: V5 '+ID+' r2-v30 (results only)']);
  g(['push','origin',`${cm}:refs/heads/${QA_BRANCH}`]);pushed=cm;fs.rmSync(path.join(work,'qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);}}
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/blob/${QA_BRANCH}/${ID}.jpg`;
done({ok:true,out,id:ID,minutes:mins,window:WIN,qaCommit:pushed,error:pushErr,report:`Air Flare 成片完成：${N} 帧（30fps，${(N/30).toFixed(2)} s，0.5x），窗口 ${WIN.x},${WIN.y},${WIN.w}，用时 ${mins} 分钟；成片在 ${pdir}。`+(pushed?`预览：${url}`:`预览推送失败：${pushErr??'未推送'}`)},pushErr&&!noPush?4:0);
