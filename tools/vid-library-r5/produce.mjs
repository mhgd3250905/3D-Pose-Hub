#!/usr/bin/env node
// Video clip library r5 (2026-12-01, branch codex/vid-library-r5-wgs; copy of tools/vid-library-r4/produce.mjs with r5 paths / batch, an
// r1-r4 file guard instead of r1-r3, and one sha256 + frame-count line per clip in the report): render the r5 clips (world's greatest
// stretch vid-c-worlds-greatest-stretch, q34 + side, 12 s = 360 frames, loop) on the render machine.
//   node tools/vid-library-r5/produce.mjs [--out <run-dir>] [--only render-id,..] [--no-push] [--vite-force]
//   (sandbox dry run only: --sandbox --size 360 skips the git pins and renders small masters; never used on the render machine)
// Steps (resumable; a finished render = masters/<id>/layer-manifest.json, kept; a half one is MOVED to _quarantine, never deleted):
//   1. every render in tools/vid-library-r5/clips.json (all kind "hub"):
//      tools/flare2-moves-r3/v5/render-masters-v5r2.mjs --recipe catalog/production/vid-library-r5/recipes/<id>.json (the same V5 renderer,
//      modules, crotch patch and shadow guards as the Flare 2.0 r3 actions and the r2 library; unchanged file);
//   K. keypoints: tools/vid-library-r2/keypoints-v5r2.mjs (unchanged r2 file; same recipe scene / camera, no image) -> <out>/keypoints/<id>/;
//   2. python tools/vid-library-r2/compose-vid.py --lib tools/vid-library-r5/clips.json (unchanged r2 file) -> <out>/clips/<clip>.mp4
//      (720x1440 top RGB / bottom alpha) + <clip>.keypoints.json + clips/index.json, <out>/preview/<clip>.light.mp4,
//      <out>/_qa/selfcheck.json + clips-overview.jpg;
//   D. deliver: <out>/clips (mp4 + *.keypoints.json + index.json) -> deliver/r5-wgs/clips/, <out>/_qa -> deliver/r5-wgs/qa/ on the orphan branch (only when nothing failed)
//      qa/vid-library-r1, one commit on top of its tip, ADD ONLY: an existing path with other content stops the push (nothing deleted
//      or overwritten); identical files are skipped. Only deliver/r5-wgs/ paths are written (deliver/r5/ = empty leftovers of failed run 1, untouched) (deliver/r1-r4 untouched).
// Preflight: clean tree; every path except the ones the library branches ADD (r1-r5) equals BASE (codex/r2-v40-publish head) byte for byte,
// so no training action, renderer, model or pack file differs; the r1-r4 library files equal R4_HEAD (r5 changes none of them); render
// content == RENDER (only README / SELFCHECK-R5.md / selfcheck-r5.json / cards / this file may differ after it).
// Watchdogs (same as r4): masters = no log output for V5_STALL_MIN (6) min or V5_ACTION_TIMEOUT_MIN (25) min in all; keypoints (no
// per-frame output) = V5_KP_STALL_MIN (default = the 25 min timeout).
// Nothing here uploads media, publishes a pack, moves a pointer, merges or tags. Never run the r1-r4 produce.mjs for this batch.
// Exit: 0 all done; 1 preflight refused (nothing rendered); 3 some render/clip failed (others done); 4 deliver push failed (clips fine).
// Last stdout line = one JSON whose "report" field is the text to post.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {spawn,spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {config} from '../../drill-anim/lib/config.mjs';
const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),ROOT=path.resolve(HERE,'../..');
const LIB=JSON.parse(fs.readFileSync(path.join(HERE,'clips.json'),'utf8'));
const BASE='2168c283f24b476de2c146d8a6d8f252c9d5045a';   // codex/r2-v40-publish head (r2-v40 = the live pack's action set)
const RENDER='8b1f066a71f270e672e78d05f8edbe48293f606b';   // content commit (clips, spec, recipes, tools)
const RENDER_EXCLUDE=['tools/vid-library-r5/produce.mjs','tools/vid-library-r5/README.md','tools/vid-library-r5/SELFCHECK-R5.md','tools/vid-library-r5/selfcheck-r5.json','tools/vid-library-r5/cards'];
// paths this branch adds (all new; preflight checks none of them exists in BASE)
const ADDED=['tools/vid-library-r1','catalog/production/vid-library-r1','drill-anim/specs/vid-f-idle-stand.js','drill-anim/specs/vid-b-squat-knee-valgus.js',
  'tools/vid-library-r2','catalog/production/vid-library-r2','drill-anim/specs/vid-b-sit-upright.js','drill-anim/specs/vid-b-sit-slouch.js',
  'drill-anim/specs/vid-a-desk-standup-backache.js','drill-anim/specs/vid-c-stretch-yawn.js','tools/vid-library-r3',
  'tools/vid-library-r4','catalog/production/vid-library-r4','drill-anim/specs/vid-f-nod.js','drill-anim/specs/vid-f-point-side.js',
  'drill-anim/specs/vid-c-rub-lowback.js','drill-anim/specs/vid-c-proud-handsonhips.js','drill-anim/specs/vid-b-phone-upright.js','drill-anim/specs/vid-b-phone-neck.js',
  'drill-anim/specs/vid-b-sit-fig4-right.js','drill-anim/specs/vid-b-sit-fig4-wrong.js',
  'tools/vid-library-r5','catalog/production/vid-library-r5','drill-anim/specs/vid-c-worlds-greatest-stretch.js'];
const R4_HEAD='6a22e62054d2136842c821b91b5a9bc56aa808fb';   // codex/vid-library-r4 head this branch starts from (r1-r4 library files)
const R1234_PATHS=ADDED.slice(0,ADDED.indexOf('tools/vid-library-r5'));
const QA_BRANCH='qa/vid-library-r1',DELIVER='deliver',DEFAULT_OUT='F:/PoseHub-v3/runs/2026-12-01_vid-library-r5';
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
const now=()=>new Date().toISOString();const stamp=()=>now().replace(/[:.]/g,'-');
const out1=o=>console.log(JSON.stringify(o));
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const SANDBOX=args.includes('--sandbox');
const pre=m=>{try{if(typeof LOCK!=='undefined'&&fs.existsSync(LOCK)&&fs.readFileSync(LOCK,'utf8')===String(process.pid))fs.rmSync(LOCK);}catch{}out1({ok:false,preflight:true,error:m,report:`视频素材库 r5（世界最伟大拉伸）预检未通过，未开始渲染：${m}`});process.exit(1);};
const KNOWN=['--out','--only','--no-push','--vite-force','--sandbox','--size'];
if(args.some(x=>x.startsWith('--')&&!KNOWN.includes(x)))pre('用法: node tools/vid-library-r5/produce.mjs [--out <run-dir>] [--only id,id] [--no-push] [--vite-force]');
if(opt('--size')&&!SANDBOX)pre('--size 只用于沙箱演练');
const SIZE=opt('--size')??'1080';
const out=path.resolve(opt('--out')??DEFAULT_OUT),noPush=args.includes('--no-push')||SANDBOX,viteForce=args.includes('--vite-force');
const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
const head=g(['rev-parse','HEAD']);
if(!SANDBOX){
  if(!/^[0-9a-f]{40}$/.test(RENDER))pre('RENDER 未固定');
  if(g(['status','--porcelain','--untracked-files=no']))pre('仓库有未提交的改动');
  for(const c of [BASE,RENDER,R4_HEAD])if(spawnSync('git',['cat-file','-e',c+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有提交 ${c.slice(0,7)}（先 git fetch origin）`);
  for(const p of ADDED)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status===0)pre('本分支新增路径 '+p+' 在基准已存在');
  if(spawnSync('git',['diff','--quiet',BASE,'HEAD','--','.',...ADDED.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre('当前提交除素材库新增文件外与基准 2168c28（r2-v40）不一致');
  if(spawnSync('git',['diff','--quiet',RENDER,'HEAD','--','.',...RENDER_EXCLUDE.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`渲染内容与 ${RENDER.slice(0,7)} 不一致（只能渲染已报告的提交）`);
  if(spawnSync('git',['diff','--quiet',R4_HEAD,'HEAD','--',...R1234_PATHS],{cwd:ROOT}).status!==0)pre(`r1–r4 素材库文件与 ${R4_HEAD.slice(0,7)} 不一致（r5 不应改动它们）`);
}
const ck=spawnSync(PY,[path.join(HERE,'gen-recipes.py'),'--check'],{cwd:ROOT,encoding:'utf8'});
if(ck.status!==0)pre('配方与 clips.json / spec 不一致（gen-recipes.py --check）：'+(ck.stdout||ck.stderr).slice(-200));
if(spawnSync(PY,['-c','import numpy,PIL;print("ok")'],{encoding:'utf8'}).stdout?.trim()!=='ok')pre('找不到带 numpy+Pillow 的 python（设 $env:PYTHON）');
if(spawnSync('ffmpeg',['-version'],{encoding:'utf8'}).status!==0)pre('PATH 上没有 ffmpeg');
let list=LIB.renders;
if(opt('--only')){const ids=opt('--only').split(',');list=ids.map(i=>LIB.renders.find(r=>r.id===i)??pre('未知 render '+i));}
fs.mkdirSync(path.join(out,'_run'),{recursive:true});
const LOCK=path.join(out,'_run','LOCK');
if(fs.existsSync(LOCK)){const pid=+fs.readFileSync(LOCK,'utf8');let alive=false;try{process.kill(pid,0);alive=true;}catch{}if(alive)pre('另一个素材库渲染正在运行 (PID '+pid+')');}
fs.writeFileSync(LOCK,String(process.pid));
{const fj=path.join(out,'_run','render.json');const prev=fs.existsSync(fj)?JSON.parse(fs.readFileSync(fj,'utf8')):null;
  if(prev&&prev.renderCommit!==RENDER&&!SANDBOX)pre('这个输出目录是别的提交的渲染：'+prev.renderCommit);
  fs.writeFileSync(fj,JSON.stringify({format:'vid-library-r5-render@1',renderCommit:RENDER,sandbox:SANDBOX,size:+SIZE,heads:[...new Set([...(prev?.heads||[]),head])],firstStarted:prev?.firstStarted||now()},null,1));}
const freeGB=()=>{try{const s=fs.statfsSync(out);return +(s.bavail*s.bsize/1e9).toFixed(1);}catch{return null;}};
if(!SANDBOX&&freeGB()!==null&&freeGB()<15)pre(`磁盘剩余 ${freeGB()} GB，至少需要 15 GB`);
const LOG=path.join(out,'_run','progress.log');const log=m=>fs.appendFileSync(LOG,`${now()} ${m}\n`);
const cfg=JSON.parse(fs.readFileSync(path.join(ROOT,'drill-anim/config.json'),'utf8'));
async function reachable(u){try{return (await fetch(u+'/src/viewer.js')).ok;}catch{return false;}}
let server=null;
const OWN_PROBE='/@fs/'+ROOT.replace(/\\/g,'/')+'/drill-anim/models/head-neck-fragment-r3/loader.mjs';
async function ours(u){try{return (await fetch(u+OWN_PROBE)).ok;}catch{return false;}}
async function ensureServer(appUrl){
  // r5 run 1 (2026-12-02 00:40): 8848 was held by another worktree's Vite, reused silently -> @fs 404 on both cameras. Refuse instead.
  if(await reachable(appUrl)){if(!(await ours(appUrl)))pre(`${appUrl} 已被别的 Vite 占用（不是本工作树 ${ROOT} 的服务，不要关它）：把本工作树 drill-anim/config.json 的 app_url 与 app_port 改成空闲端口再跑`);return;}
  const u=new URL(appUrl);if(!['127.0.0.1','localhost'].includes(u.hostname))pre('开发服务器 '+appUrl+' 不可达且不是本机');
  const vite=path.join(ROOT,'node_modules/vite/bin/vite.js');if(!fs.existsSync(vite))pre('缺 node_modules/vite：先 npm install');
  const lf=fs.openSync(path.join(out,'_run','vite.log'),'a');
  server=spawn(process.execPath,[vite,'--host',u.hostname,'--port',u.port||'80','--strictPort',...(viteForce?['--force']:[])],{cwd:ROOT,stdio:['ignore',lf,lf],windowsHide:true});
  const t0=Date.now();while(!(await reachable(appUrl))){if(server.exitCode!==null)pre('Vite 退出（端口被占？）');if(Date.now()-t0>180000)pre('Vite 180 秒内未就绪');await new Promise(r=>setTimeout(r,500));}
  if(!(await ours(appUrl)))pre('新启动的 Vite 读不到本工作树文件（'+OWN_PROBE+'）');
}
function stopServer(){if(server&&server.exitCode===null){try{if(process.platform==='win32')spawnSync('taskkill',['/T','/F','/PID',String(server.pid)]);else process.kill(server.pid);}catch{}}}
const TIMEOUT_MIN=+(process.env.V5_ACTION_TIMEOUT_MIN||25),STALL_MIN=+(process.env.V5_STALL_MIN||6);
// keypoints-v5r2.mjs prints nothing until it is done (masters print every frame), so its stall guard is the timeout, not STALL_MIN:
// (r4: the sandbox run of vr4-pelvis-circle-q34 (heavy solver, ~1.8 s/frame) was killed by the 6 min stall guard while working.)
const KP_STALL_MIN=Math.max(STALL_MIN,+(process.env.V5_KP_STALL_MIN||TIMEOUT_MIN));
const RENDER_LOCK=path.join(config().work_dir,'package-v3-render.lock');
function clearStaleLock(pid){try{if(fs.existsSync(RENDER_LOCK)&&JSON.parse(fs.readFileSync(RENDER_LOCK,'utf8')).pid===pid){fs.unlinkSync(RENDER_LOCK);log(`removed stale render lock of PID ${pid}`);}}catch(e){log('stale lock check failed: '+e);}}
function killTree(pid){try{if(process.platform==='win32')spawnSync('taskkill',['/T','/F','/PID',String(pid)]);else process.kill(pid,'SIGKILL');}catch{}}
function run(cmd,a,lf,stallMin=STALL_MIN){return new Promise(res=>{const fd=fs.openSync(lf,'a');fs.writeSync(fd,`\n# ${now()} ${cmd} ${a.join(' ')}\n`);
  const c=spawn(cmd,a,{cwd:ROOT,stdio:['ignore',fd,fd],windowsHide:true,env:{...process.env,NO_PROXY:['127.0.0.1','localhost',process.env.NO_PROXY].filter(Boolean).join(',')}});
  let killed=false;const kill=why=>{if(killed)return;killed=true;log(`${why}, killing PID ${c.pid}`);killTree(c.pid);};
  const timer=setTimeout(()=>kill(`timeout ${TIMEOUT_MIN} min`),TIMEOUT_MIN*60000);
  let size=-1,since=Date.now();const watch=setInterval(()=>{let n=-1;try{n=fs.statSync(lf).size;}catch{}
    if(n!==size){size=n;since=Date.now();}else if(Date.now()-since>stallMin*60000)kill(`no output for ${stallMin} min`);},15000);
  const end=code=>{clearTimeout(timer);clearInterval(watch);try{fs.closeSync(fd);}catch{}if(killed)clearStaleLock(c.pid);res({code:code??-1,killed});};
  c.on('error',()=>end(-1));c.on('exit',code=>end(code));});}
function quarantine(id,why){const s=path.join(out,'masters',id);if(!fs.existsSync(s))return;const q=path.join(out,'_quarantine',`${id}_${stamp()}`);
  fs.mkdirSync(q,{recursive:true});fs.renameSync(s,path.join(q,'masters'));fs.writeFileSync(path.join(q,'WHY.txt'),why+'\n');log(`${id} quarantined -> ${q}`);}
const mDone=id=>fs.existsSync(path.join(out,'masters',id,'layer-manifest.json'));
const recipeOf=id=>`catalog/production/vid-library-r5/recipes/${id}.json`;
const kDone=(base,id)=>fs.existsSync(path.join(base,'keypoints',id,'keypoints.json'));
function kQuarantine(base,id){const s=path.join(base,'keypoints',id);if(!fs.existsSync(s))return;const q=path.join(out,'_quarantine',`kp-${id}_${stamp()}`);
  fs.mkdirSync(q,{recursive:true});fs.renameSync(s,path.join(q,'keypoints'));log(`${id} keypoints quarantined -> ${q}`);}
const masterSize=(root,id)=>{try{const m=JSON.parse(fs.readFileSync(path.join(root,'masters',id,'layer-manifest.json'),'utf8'));if(Number.isInteger(m.size))return m.size;}catch{}
  const f=path.join(root,'masters',id,'v5-toon','body','m-0000.png');const b=fs.readFileSync(f);return b.readUInt32BE(16);};
// keypoints of one render (hub: recipe scene; move: anim page), size = its masters' size; one retry; never touches masters
async function keypoints(r,recipe,base,mroot){const id=r.id,lf=path.join(out,'_run','logs',id+'.kp.log');
  if(kDone(base,id))return 'skip';kQuarantine(base,id);
  const size=String(masterSize(mroot,id));
  const a=r.kind==='hub'
    ?[path.join(ROOT,'tools/vid-library-r2/keypoints-v5r2.mjs'),'--recipe',recipe,'--root',base,'--profile',path.join(ROOT,'tools/v5/profile-v5.json'),'--size',size]
    :[path.join(HERE,'keypoints-move.mjs'),'--root',base,'--id',id,'--anim',r.anim,'--cam',typeof r.cam==='string'?r.cam:[...r.cam.p,...r.cam.t,r.cam.f].join(','),
      '--step',String(r.step),'--hair',r.hair,'--fx',r.fx,...(r.win?['--win',r.win.join(',')]:[]),'--size',size];
  let x=await run(process.execPath,a,lf,KP_STALL_MIN);if(!kDone(base,id)){kQuarantine(base,id);x=await run(process.execPath,a,lf,KP_STALL_MIN);}
  return kDone(base,id)?'done':'failed:'+x.code;}
const t0=Date.now();const res={ok:false,head,base:BASE,r4Head:R4_HEAD,renderCommit:RENDER,out,renders:list.map(r=>r.id),done:[],skipped:[],failed:[],rerendered:[],started:now()};
try{
  if(list.some(r=>r.kind==='hub'))await ensureServer(cfg.app_url);
  for(const r of list){
    const id=r.id,lf=path.join(out,'_run','logs',id+'.log');fs.mkdirSync(path.dirname(lf),{recursive:true});
    // a hub render whose recipe changed since it was rendered is stale: moved aside and rendered again
    if(r.kind==='hub'&&mDone(id)){let stale=false;try{stale=JSON.parse(fs.readFileSync(path.join(out,'masters',id,'layer-manifest.json'),'utf8')).recipe?.sha256!==sha256(fs.readFileSync(path.join(ROOT,recipeOf(id))));}catch{stale=true;}
      if(stale){quarantine(id,'recipe changed since this render: re-render');res.rerendered.push(id);}}
    if(mDone(id)){res.skipped.push(id);continue;}
    quarantine(id,'incomplete masters before re-render');
    log(id+' masters');const ts=Date.now();
    const margs=r.kind==='hub'
      ?[path.join(ROOT,'tools/flare2-moves-r3/v5/render-masters-v5r2.mjs'),'--recipe',recipeOf(id),'--root',out,'--profile',path.join(ROOT,'tools/v5/profile-v5.json'),...(SANDBOX?['--size',SIZE]:[])]
      :[path.join(ROOT,'tools/vid-library-r1/breaking/render-vid-move.mjs'),'--root',out,'--id',id,'--anim',r.anim,'--cam',typeof r.cam==='string'?r.cam:[...r.cam.p,...r.cam.t,r.cam.f].join(','),
        '--step',String(r.step),'--hair',r.hair,'--fx',r.fx,...(r.win?['--win',r.win.join(',')]:[]),'--size',SIZE];
    let x=await run(process.execPath,margs,lf);
    if(x.killed||(!mDone(id)&&x.code!==0&&r.kind==='move')){log(id+' masters failed/killed, one more try');quarantine(id,'failed masters run before retry');x=await run(process.execPath,margs,lf);}
    if(!mDone(id)){log(`${id} masters FAILED ${x.code}`);res.failed.push(id+':masters');continue;}
    res.done.push(id);log(`${id} done ${Math.round((Date.now()-ts)/1000)} s`);
  }
  // K: keypoints of every r5 render whose masters are done
  res.keypoints={done:[],skipped:[],failed:[]};
  for(const r of list){if(!mDone(r.id))continue;log(r.id+' keypoints');const k=await keypoints(r,recipeOf(r.id),out,out);
    (k==='done'?res.keypoints.done:k==='skip'?res.keypoints.skipped:res.keypoints.failed).push(k.startsWith('failed')?r.id+':'+k:r.id);}
}finally{stopServer();}
// compose every clip whose render is done (all clips of the library, so a resumed run re-writes the full index)
const cc=spawnSync(PY,[path.join(ROOT,'tools/vid-library-r2/compose-vid.py'),'--lib','tools/vid-library-r5/clips.json','--root',out,'--need-kp','--commit',SANDBOX?head:RENDER],{cwd:ROOT,encoding:'utf8'});
fs.writeFileSync(path.join(out,'_run','compose.log'),(cc.stdout||'')+(cc.stderr||''));
let comp=null;try{comp=JSON.parse((cc.stdout||'').trim().split('\n').pop());}catch{}
if(!comp)res.failed.push('compose:'+(cc.stderr||'').slice(-200));else if(comp.failed.length)res.failed.push(...comp.failed.map(i=>'clip:'+i));
const qa=path.join(out,'_qa');fs.mkdirSync(qa,{recursive:true});
if(fs.existsSync(path.join(out,'clips','index.json')))fs.copyFileSync(path.join(out,'clips','index.json'),path.join(qa,'index.json'));
if(res.keypoints.failed.length)res.failed.push(...res.keypoints.failed.map(x=>'keypoints:'+x));
fs.writeFileSync(path.join(qa,'run.json'),JSON.stringify({...res,compose:comp,finished:now()},null,1));
fs.copyFileSync(LOG,path.join(qa,'progress.log'));
// D: deliver to qa/vid-library-r1 (add only)
let pushed=null,pushErr=null,added=0,same=0;
// deliver/r5/ already holds the empty index + qa of failed run 1 (e9ab43a, 0 clips); add only, so this run delivers to deliver/r5-wgs/,
// and only when nothing failed (run 1 pushed an empty batch on exit 3).
const SUB='r5-wgs';
if(!noPush&&res.failed.length){pushErr='有失败项，未交付（不推空批次）';log('deliver skipped: failures');}
else if(!noPush){try{
  const files=[];const walk=(dir,pre,keep)=>{if(!fs.existsSync(dir))return;for(const f of fs.readdirSync(dir).sort()){const fp=path.join(dir,f);
    if(fs.statSync(fp).isFile()&&keep(f))files.push([`${DELIVER}/${pre}/${f}`,fp]);}};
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
    const c=gd(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m',`deliver: vid-library r5 clips (world's greatest stretch q34 + side: mp4 + keypoints + index) of ${RENDER.slice(0,7)} (add only)`]);
    g(['push','origin',`${c}:refs/heads/${QA_BRANCH}`]);pushed=c;}else pushed=remote;
  fs.rmSync(env.GIT_INDEX_FILE,{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);log('deliver FAILED '+pushErr);}}
fs.rmSync(LOCK,{force:true});
const mins=Math.round((Date.now()-t0)/60000);
res.ok=res.failed.length===0;res.finished=now();res.minutes=mins;res.clips=comp?.clips??0;res.freeGB=freeGB();res.qaCommit=pushed;
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/tree/${QA_BRANCH}/${DELIVER}/${SUB}`;
// per clip: sha256 + frame count of the delivered mp4 (from clips/index.json, sha256 re-hashed from the file)
let perClip=[];try{const ix=JSON.parse(fs.readFileSync(path.join(out,'clips','index.json'),'utf8'));
  perClip=ix.clips.map(c=>{const f=path.join(out,'clips',c.file);return {id:c.id,frames:c.frames,sha256:fs.existsSync(f)?sha256(fs.readFileSync(f)):null,keypoints:!!c.keypoints};});}catch{}
res.clipFiles=perClip;
res.report=`视频素材库 r5 世界最伟大拉伸（${(SANDBOX?head:RENDER).slice(0,7)}）：渲染 ${list.length} 个，成功 ${res.done.length}${res.rerendered.length?'（配方已更新重渲 '+res.rerendered.join('、')+'）':''}，跳过（已做过）${res.skipped.length}，失败 ${res.failed.length}${res.failed.length?'（'+res.failed.join('、')+'）':''}；片段 ${res.clips} 段在 ${path.join(out,'clips')}（含 index.json），浅色预览在 ${path.join(out,'preview')}；用时 ${mins} 分钟；磁盘剩余 ${res.freeGB} GB。关键点：${res.keypoints.done.length+res.keypoints.skipped.length}/${list.length}。`+(perClip.length?'各段：'+perClip.map(c=>`${c.id} ${c.frames} 帧 sha256 ${c.sha256}`).join('；')+'。':'')+(noPush?'':(pushErr?`交付推送失败：${pushErr}`:`交付 qa/vid-library-r1 ${DELIVER}/r5/（新增 ${added} 个文件，已存在相同 ${same} 个，提交 ${String(pushed).slice(0,7)}）：${url}`));
out1(res);process.exit(pushErr?4:(res.ok?0:3));
