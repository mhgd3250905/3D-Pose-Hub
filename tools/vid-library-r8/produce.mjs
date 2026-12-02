#!/usr/bin/env node
// Video clip library r8 (2026-12-02, branch codex/vid-library-r8-airflare-loop-kp from main 21272aa; produce skeleton = tools/vid-library-r6/
// produce.mjs (branch codex/vid-library-r6-wgs-p4) with r8 paths, AF renders and no Vite): Air Flare (breaking-airflare) endless loop for the
// Breaking 科普 clips (requester hark-mhgd; 开哥 2026-12-02 15:49: use the existing AF loop animation, no motion change):
//   vid-d-airflare-loop-q34 / vid-d-airflare-loop-side  = r2-v40 motionTrack.loop r9g-loop-r1 (31441f4b…), 124 frames 4.13 s, 0.5x, seamless
//   + vid-d-airflare-loop.keypoints3d.json (per frame: world xyz m + q34 / side 0..1 screen coords of toes, ankles, knees, hips, pelvis,
//     shoulders, wrists) + each clip's 2D <clip>.keypoints.json (library r2 format).
//   node tools/vid-library-r8/produce.mjs [--out <run-dir>] [--no-push]
//   (sandbox dry run only: --sandbox --size 360 skips the git pins and renders small masters; never used on the render machine)
// Steps (resumable; finished masters / keypoints are kept, a half one is MOVED to _quarantine, never deleted):
//   1. masters of both renders in tools/vid-library-r8/clips.json: tools/vid-library-r8/render-af-vid.mjs (AF approved body of the r2-v35 loop
//      video, bald, ground shadow only; own static server — no Vite, port 8848 / 8858 untouched);
//   K. keypoints: the same script with --keypoints (no image; same page, camera, window, frames);
//   2. python tools/vid-library-r2/compose-vid.py --lib tools/vid-library-r8/clips.json --need-kp (r2 compose, unchanged file) -> <out>/clips/
//      <clip>.mp4 (720x1440 top RGB / bottom alpha) + <clip>.keypoints.json + index.json, <out>/preview/, <out>/_qa/;
//   3. python tools/vid-library-r8/kp-export.py -> <out>/clips/vid-d-airflare-loop.keypoints3d.json + <out>/_qa/kp3d-selfcheck.json / kp3d-overlay.jpg
//      (checks: same world coords from both renders, numpy re-projection = page, every keypoint on the clip's own decoded alpha);
//   D. deliver (only when nothing failed): <out>/clips -> deliver/r8-airflare-loop/clips/, <out>/_qa -> deliver/r8-airflare-loop/qa/ on the orphan
//      branch qa/vid-library-r1, one commit on top of its tip, ADD ONLY (an existing path with other content stops the push; nothing deleted or
//      overwritten; identical files skipped). Only deliver/r8-airflare-loop/ paths are written.
// Preflight: clean tree; every path except tools/vid-library-r8/ equals BASE (main 21272aa) byte for byte (no track, body, page, renderer,
// pack file differs); render content == RENDER (only README / SELFCHECK-R8.md / selfcheck/ / cards / this file may differ after it).
// Nothing here uploads media, publishes a pack, moves a pointer, merges or tags.
// Exit: 0 all done; 1 preflight refused (nothing rendered); 3 some render/clip/check failed (others done); 4 deliver push failed (clips fine).
// Last stdout line = one JSON whose "report" field is the text to post.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {spawn,spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),ROOT=path.resolve(HERE,'../..');
const LIB=JSON.parse(fs.readFileSync(path.join(HERE,'clips.json'),'utf8'));
const BASE='21272aaf64d680c490ffbe5252e68e6741cece7d';   // main at the start of this branch (PR #55 merge)
const RENDER='fd7740d3fea9b428f989ac1927de443bb2f884af';// content commit (clips.json, page, renderer, kp-export)
const RENDER_EXCLUDE=['tools/vid-library-r8/produce.mjs','tools/vid-library-r8/README.md','tools/vid-library-r8/SELFCHECK-R8.md','tools/vid-library-r8/selfcheck','tools/vid-library-r8/cards'];
const ADDED=['tools/vid-library-r8'];
const QA_BRANCH='qa/vid-library-r1',DELIVER='deliver',SUB='r8b-airflare-loop-r9f',DEFAULT_OUT='F:/PoseHub-v3/runs/2026-12-02_vid-library-r8b';
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
const now=()=>new Date().toISOString();const stamp=()=>now().replace(/[:.]/g,'-');
const out1=o=>console.log(JSON.stringify(o));
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const SANDBOX=args.includes('--sandbox');
let LOCK;
const pre=m=>{try{if(LOCK&&fs.existsSync(LOCK)&&fs.readFileSync(LOCK,'utf8')===String(process.pid))fs.rmSync(LOCK);}catch{}out1({ok:false,preflight:true,error:m,report:`视频素材库 r8（Air Flare 循环 + 关键点）预检未通过，未开始渲染：${m}`});process.exit(1);};
const KNOWN=['--out','--no-push','--sandbox','--size'];
if(args.some(x=>x.startsWith('--')&&!KNOWN.includes(x)))pre('用法: node tools/vid-library-r8/produce.mjs [--out <run-dir>] [--no-push]');
if(opt('--size')&&!SANDBOX)pre('--size 只用于沙箱演练');
const SIZE=opt('--size')??'1080';
const out=path.resolve(opt('--out')??DEFAULT_OUT),noPush=args.includes('--no-push')||SANDBOX;
const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
const head=g(['rev-parse','HEAD']);
if(!SANDBOX){
  if(!/^[0-9a-f]{40}$/.test(RENDER))pre('RENDER 未固定');
  if(g(['status','--porcelain','--untracked-files=no']))pre('仓库有未提交的改动');
  for(const c of [BASE,RENDER])if(spawnSync('git',['cat-file','-e',c+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有提交 ${c.slice(0,7)}（先 git fetch origin）`);
  for(const p of ADDED)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status===0)pre('本分支新增路径 '+p+' 在基准已存在');
  if(spawnSync('git',['diff','--quiet',BASE,'HEAD','--','.',...ADDED.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre('当前提交除 tools/vid-library-r8/ 外与基准 main 21272aa 不一致');
  if(spawnSync('git',['diff','--quiet',RENDER,'HEAD','--','.',...RENDER_EXCLUDE.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`渲染内容与 ${RENDER.slice(0,7)} 不一致（只能渲染已报告的提交）`);
}
for(const r of LIB.renders)if(r.kind!=='af-loop'||r.track!=='r9f'||r.step!==2||r.hair!=='none'||r.fx!=='shadow'||!r.win)pre('clips.json render 字段不对：'+r.id);
if(spawnSync(PY,['-c','import numpy,PIL;print("ok")'],{encoding:'utf8'}).stdout?.trim()!=='ok')pre('找不到带 numpy+Pillow 的 python（设 $env:PYTHON）');
if(spawnSync('ffmpeg',['-version'],{encoding:'utf8'}).status!==0)pre('PATH 上没有 ffmpeg');
fs.mkdirSync(path.join(out,'_run','logs'),{recursive:true});
LOCK=path.join(out,'_run','LOCK');
if(fs.existsSync(LOCK)){const pid=+fs.readFileSync(LOCK,'utf8');let alive=false;try{process.kill(pid,0);alive=true;}catch{}if(alive)pre('另一个素材库 r8 渲染正在运行 (PID '+pid+')');}
fs.writeFileSync(LOCK,String(process.pid));
{const fj=path.join(out,'_run','render.json');const prev=fs.existsSync(fj)?JSON.parse(fs.readFileSync(fj,'utf8')):null;
  if(prev&&prev.renderCommit!==RENDER&&!SANDBOX)pre('这个输出目录是别的提交的渲染：'+prev.renderCommit);
  fs.writeFileSync(fj,JSON.stringify({format:'vid-library-r8-render@1',renderCommit:RENDER,sandbox:SANDBOX,size:+SIZE,heads:[...new Set([...(prev?.heads||[]),head])],firstStarted:prev?.firstStarted||now()},null,1));}
const freeGB=()=>{try{const s=fs.statfsSync(out);return +(s.bavail*s.bsize/1e9).toFixed(1);}catch{return null;}};
if(!SANDBOX&&freeGB()!==null&&freeGB()<10)pre(`磁盘剩余 ${freeGB()} GB，至少需要 10 GB`);
const LOG=path.join(out,'_run','progress.log');const log=m=>fs.appendFileSync(LOG,`${now()} ${m}\n`);
const TIMEOUT_MIN=+(process.env.V5_ACTION_TIMEOUT_MIN||40),STALL_MIN=+(process.env.V5_STALL_MIN||6);
function killTree(pid){try{if(process.platform==='win32')spawnSync('taskkill',['/T','/F','/PID',String(pid)]);else process.kill(pid,'SIGKILL');}catch{}}
function run(cmd,a,lf){return new Promise(res=>{const fd=fs.openSync(lf,'a');fs.writeSync(fd,`\n# ${now()} ${cmd} ${a.join(' ')}\n`);
  const c=spawn(cmd,a,{cwd:ROOT,stdio:['ignore',fd,fd],windowsHide:true,env:{...process.env,NO_PROXY:['127.0.0.1','localhost',process.env.NO_PROXY].filter(Boolean).join(',')}});
  let killed=false;const kill=why=>{if(killed)return;killed=true;log(`${why}, killing PID ${c.pid}`);killTree(c.pid);};
  const timer=setTimeout(()=>kill(`timeout ${TIMEOUT_MIN} min`),TIMEOUT_MIN*60000);
  let size=-1,since=Date.now();const watch=setInterval(()=>{let n=-1;try{n=fs.statSync(lf).size;}catch{}
    if(n!==size){size=n;since=Date.now();}else if(Date.now()-since>STALL_MIN*60000)kill(`no output for ${STALL_MIN} min`);},15000);
  const end=code=>{clearTimeout(timer);clearInterval(watch);try{fs.closeSync(fd);}catch{}res({code:code??-1,killed});};
  c.on('error',()=>end(-1));c.on('exit',code=>end(code));});}
function quarantine(rel,why){const s=path.join(out,rel);if(!fs.existsSync(s))return;const q=path.join(out,'_quarantine',`${rel.replace(/[\\/]/g,'_')}_${stamp()}`);
  fs.mkdirSync(q,{recursive:true});fs.renameSync(s,path.join(q,'data'));fs.writeFileSync(path.join(q,'WHY.txt'),why+'\n');log(`${rel} quarantined -> ${q}`);}
const mDone=id=>fs.existsSync(path.join(out,'masters',id,'layer-manifest.json'));
const kDone=id=>fs.existsSync(path.join(out,'keypoints',id,'keypoints.json'));
const rargs=r=>[path.join(HERE,'render-af-vid.mjs'),'--root',out,'--id',r.id,'--track',r.track,'--cam',[...r.cam.p,...r.cam.t,r.cam.f].join(','),
  '--hair',r.hair,'--fx',r.fx,'--win',r.win.join(','),'--size',SIZE];
const t0=Date.now();const res={ok:false,head,base:BASE,renderCommit:RENDER,out,renders:LIB.renders.map(r=>r.id),done:[],skipped:[],failed:[],keypoints:{done:[],skipped:[],failed:[]},started:now()};
for(const r of LIB.renders){
  const id=r.id,lf=path.join(out,'_run','logs',id+'.log');
  if(mDone(id)){res.skipped.push(id);}
  else{
    quarantine(path.join('masters',id),'incomplete masters before re-render');quarantine(path.join('_move-work',id),'old work frames');
    log(id+' masters');const ts=Date.now();
    let x=await run(process.execPath,rargs(r),lf);
    if(!mDone(id)){log(id+' masters failed/killed, one more try');quarantine(path.join('masters',id),'failed masters run before retry');x=await run(process.execPath,rargs(r),lf);}
    if(!mDone(id)){log(`${id} masters FAILED ${x.code}`);res.failed.push(id+':masters');continue;}
    res.done.push(id);log(`${id} done ${Math.round((Date.now()-ts)/1000)} s`);
  }
  const kl=path.join(out,'_run','logs',id+'.kp.log');
  if(kDone(id)){res.keypoints.skipped.push(id);continue;}
  quarantine(path.join('keypoints',id),'incomplete keypoints');log(id+' keypoints');
  let x=await run(process.execPath,[...rargs(r),'--keypoints'],kl);
  if(!kDone(id)){quarantine(path.join('keypoints',id),'failed keypoints before retry');x=await run(process.execPath,[...rargs(r),'--keypoints'],kl);}
  if(kDone(id))res.keypoints.done.push(id);else{res.keypoints.failed.push(id+':'+x.code);res.failed.push('keypoints:'+id);}
}
const cc=spawnSync(PY,[path.join(ROOT,'tools/vid-library-r2/compose-vid.py'),'--lib','tools/vid-library-r8/clips.json','--root',out,'--need-kp','--commit',SANDBOX?head:RENDER],{cwd:ROOT,encoding:'utf8'});
fs.writeFileSync(path.join(out,'_run','compose.log'),(cc.stdout||'')+(cc.stderr||''));
let comp=null;try{comp=JSON.parse((cc.stdout||'').trim().split('\n').pop());}catch{}
if(!comp)res.failed.push('compose:'+(cc.stderr||'').slice(-200));else if(comp.failed.length)res.failed.push(...comp.failed.map(i=>'clip:'+i));
let kx=null;
if(comp&&!comp.failed.length&&comp.clips===LIB.clips.length){
  const k=spawnSync(PY,[path.join(HERE,'kp-export.py'),'--root',out],{cwd:ROOT,encoding:'utf8'});
  fs.writeFileSync(path.join(out,'_run','kp-export.log'),(k.stdout||'')+(k.stderr||''));
  try{kx=JSON.parse((k.stdout||'').trim().split('\n').pop());}catch{}
  if(!kx?.ok)res.failed.push('kp-export:'+(kx?.problems?.join('；')||(k.stderr||'').slice(-200)));
}else if(comp)res.failed.push('kp-export:skipped (clips missing)');
const qa=path.join(out,'_qa');fs.mkdirSync(qa,{recursive:true});
if(fs.existsSync(path.join(out,'clips','index.json')))fs.copyFileSync(path.join(out,'clips','index.json'),path.join(qa,'index.json'));
fs.writeFileSync(path.join(qa,'run.json'),JSON.stringify({...res,compose:comp,kpExport:kx,finished:now()},null,1));
fs.copyFileSync(LOG,path.join(qa,'progress.log'));
let pushed=null,pushErr=null,added=0,same=0;
if(!noPush&&res.failed.length){pushErr='有失败项，未交付（不推空批次）';log('deliver skipped: failures');}
else if(!noPush){try{
  const files=[];const walk=(dir,pre_,keep)=>{if(!fs.existsSync(dir))return;for(const f of fs.readdirSync(dir).sort()){const fp=path.join(dir,f);
    if(fs.statSync(fp).isFile()&&keep(f))files.push([`${DELIVER}/${pre_}/${f}`,fp]);}};
  walk(path.join(out,'clips'),SUB+'/clips',f=>/\.(mp4|json)$/.test(f));
  walk(qa,SUB+'/qa',f=>/\.(jpg|json|log)$/.test(f));
  if(files.some(([p])=>!p.startsWith(DELIVER+'/'+SUB+'/')))throw Error('交付路径不在 deliver/'+SUB+'/ 下');
  if(!files.some(([p])=>p.endsWith(SUB+'/clips/index.json')))throw Error('nothing to deliver (no clips/index.json)');
  const env={...process.env,GIT_INDEX_FILE:path.join(out,'_run','deliver.index')};fs.rmSync(env.GIT_INDEX_FILE,{force:true});
  const G=path.resolve(ROOT,g(['rev-parse','--git-common-dir']));
  const gd=(x,o={})=>execFileSync('git',['--git-dir',G,...x],{cwd:ROOT,encoding:'utf8',env,maxBuffer:1<<28,...o}).trim();
  const remote=g(['ls-remote','origin','refs/heads/'+QA_BRANCH]).split(/\s+/)[0];
  if(remote){g(['fetch','-q','origin',`+refs/heads/${QA_BRANCH}:refs/remotes/origin/${QA_BRANCH}`]);gd(['read-tree',remote]);}else gd(['read-tree','--empty']);
  for(const [rp,fp] of files){const blob=gd(['hash-object','-w',fp]);const cur=gd(['ls-files','-s','--',rp]);
    if(cur){if(cur.split(/\s+/)[1]===blob){same++;continue;}throw Error('交付路径已存在且内容不同（只加不删，不覆盖）：'+rp);}
    gd(['update-index','--add','--cacheinfo',`100644,${blob},${rp}`]);added++;}
  if(added){const tree=gd(['write-tree']);
    const c=gd(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m',`deliver: vid-library r8 Air Flare loop (q34 + side: mp4 + 2D keypoints + keypoints3d + index) of ${RENDER.slice(0,7)} (add only)`]);
    g(['push','origin',`${c}:refs/heads/${QA_BRANCH}`]);pushed=c;}else pushed=remote;
  fs.rmSync(env.GIT_INDEX_FILE,{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);log('deliver FAILED '+pushErr);}}
fs.rmSync(LOCK,{force:true});
const mins=Math.round((Date.now()-t0)/60000);
res.ok=res.failed.length===0;res.finished=now();res.minutes=mins;res.clips=comp?.clips??0;res.freeGB=freeGB();res.qaCommit=pushed;
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/tree/${QA_BRANCH}/${DELIVER}/${SUB}`;
let perClip=[];try{const ix=JSON.parse(fs.readFileSync(path.join(out,'clips','index.json'),'utf8'));
  perClip=ix.clips.map(c=>{const f=path.join(out,'clips',c.file);return {id:c.id,frames:c.frames,sha256:fs.existsSync(f)?sha256(fs.readFileSync(f)):null};});}catch{}
res.clipFiles=perClip;
res.report=`视频素材库 r8 Air Flare 循环 + 关键点（${(SANDBOX?head:RENDER).slice(0,7)}）：渲染 2 个，成功 ${res.done.length}，跳过（已做过）${res.skipped.length}，失败 ${res.failed.length}${res.failed.length?'（'+res.failed.join('、')+'）':''}；片段 ${res.clips} 段在 ${path.join(out,'clips')}（含 index.json），浅色预览在 ${path.join(out,'preview')}；用时 ${mins} 分钟；磁盘剩余 ${res.freeGB} GB。`
  +`关键点：${res.keypoints.done.length+res.keypoints.skipped.length}/2；keypoints3d ${kx?.ok?`${kx.frames} 帧 sha256 ${kx.sha256}，离 alpha 最大 ${JSON.stringify(kx.worstOffAlphaPx)} px`:'未生成'}。`
  +(perClip.length?'各段：'+perClip.map(c=>`${c.id} ${c.frames} 帧 sha256 ${c.sha256}`).join('；')+'。':'')
  +(noPush?'':(pushErr?`交付推送失败：${pushErr}`:`交付 qa/vid-library-r1 ${DELIVER}/${SUB}/（新增 ${added} 个文件，已存在相同 ${same} 个，提交 ${String(pushed).slice(0,7)}）：${url}`));
out1(res);process.exit(pushErr&&!res.failed.length?4:(res.ok&&!pushErr?0:3));
