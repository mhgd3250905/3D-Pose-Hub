#!/usr/bin/env node
// 旧动作修复 r1 正式渲染（r2-v23 发布用，2026-11-22，分支 codex/legacy-fix-publish）。
// 开哥 2026-11-22 11:34 同意旧动作修复 r1 正式出片、上传、发新 pack（只切 dev）。本文件只做正式渲染（母帧 → compose 成片包），
// 不导出、不上传、不发 pack、不切指针、不合并、不打 tag；唯一的推送是 QA 总览推孤立分支 qa/legacy-fix-r1-final。
// copy of tools/legacy-fix-r1/produce-b5v.mjs（同一套母帧 → compose、续跑、隔离区、超时/卡死判定、清理残留渲染锁、720p 样片、总览、最后一行 JSON）。与 b5v 的不同：
//   - 名单 = tools/legacy-fix-publish/actions.json 的 renderOrder：64 个 = fixed 20 个（已过样片的修复配方）+ crotchOnly 44 个
//     （REPORT 裆部严重级 52 个中不在 fixed 里的，配方 = tools/v5/v5-actions.json 线上同一配方）。全部 --crotchfix r2。
//   - FINAL = true（正式渲染），不收 --only（同 Flare --final），默认输出 F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-final_<RENDER7>。
//   - 预检额外核对：fixed 每个配方与 spec 与其样片卡 RENDER 提交里的逐字节相同；crotchOnly 每个配方 SHA = actions.json 记录
//     （= 线上 r2-v22 目录里该动作的 recipe.sha256）；crotchfix-v5-r2 权重 SHA 与 actions.json 一致。
//   - RENDER 仍是 b5v 的渲染内容提交 81e8ce3（之后只增 tools/legacy-fix-r1、tools/legacy-fix-publish、legacy-fix-r1/text，渲染不读）。
//   node tools/legacy-fix-publish/produce-final.mjs [--out <run-dir>] [--no-push] [--vite-force] [--dry-run]
// Exit: 0 all done (or dry run ok); 1 preflight refused (nothing rendered); 3 some action failed (others done); 4 QA push failed (renders fine).
// The last stdout line is one JSON whose "report" field is the text to post.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {spawn,spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {config} from '../../drill-anim/lib/config.mjs';
const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),ROOT=path.resolve(HERE,'../..');
// fixed plan: tools/legacy-fix-publish/actions.json
const ACT=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/legacy-fix-publish/actions.json'),'utf8'));
const BYID=Object.fromEntries([...ACT.fixed,...ACT.crotchOnly].map(x=>[x.id,x]));
const RECIPES=Object.fromEntries(ACT.renderOrder.map(id=>[id,BYID[id].recipe]));
const CF_RENDERER='tools/v5/render-masters-v5-cf2.mjs',CF='r2';
const IDS=Object.keys(RECIPES);
const SPECS=Object.fromEntries(IDS.map(id=>[id,JSON.parse(fs.readFileSync(path.join(ROOT,RECIPES[id]),'utf8')).spec]));
const FINAL=true,DRY=process.argv.slice(2).includes('--dry-run');
const PLAN={actions:IDS.map(id=>({id,recipe:RECIPES[id],spec:SPECS[id]}))};
// RENDER = the commit whose render content was reported (samples and --final both render exactly this content)
const RENDER='81e8ce3294187902845136b7794ef5c863c3b821',RS=RENDER.slice(0,7);
// paths that may differ from RENDER (none of them is read by the renderer)
// (tools/legacy-fix-r1 holds this file, the card, CHANGES / false-positive notes)
const RENDER_EXCLUDE=['tools/legacy-fix-r1','tools/legacy-fix-publish','catalog/production/legacy-fix-r1/text'];
const BASE='6ac5b21f711fc066f81691973a9157206bff262c',BS=BASE.slice(0,7),QA_BRANCH='qa/legacy-fix-r1-final';
const TOTAL=PLAN.actions.length;
if(!/^[0-9a-f]{40}$/.test(RENDER))throw Error('RENDER not pinned');
const DEFAULT_OUT=`F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-final_${RS}`;
// files this branch adds on top of BASE; every other path must equal BASE (old actions, V5 runtime, engine, props byte-identical)
const EXCLUDE=['tools/legacy-fix-r1','tools/legacy-fix-publish','catalog/production/legacy-fix-r1','drill-anim/specs/h-short-side-plank-lfx1.js','drill-anim/specs/s-9090-lfx1.js','drill-anim/specs/h-squat-lfx1.js',
  'drill-anim/specs/deltoids-B-lfx1.js','drill-anim/specs/adductors-A-lfx1.js','drill-anim/specs/n-squat-shift-lfx1.js','tools/v5/runtime/crotchfix-v5-r1.js','tools/v5/runtime/model/crotchfix-v5-r1.weights.json','tools/v5/render-masters-v5-cf1.mjs',
  'drill-anim/specs/o-supported-march-lfx1.js','tools/v5/runtime/model/crotchfix-v5-r2.weights.json','tools/v5/render-masters-v5-cf2.mjs',
  'drill-anim/specs/s-butterfly-lfx1.js','drill-anim/specs/h-db-shrug-lfx1.js','drill-anim/specs/h-db-overhead-shrug-lfx1.js','drill-anim/specs/h-sumo-pry-lfx1.js','drill-anim/specs/h-lateral-step-lunge-lfx1.js',
  'drill-anim/specs/serratus-A-lfx1.js','drill-anim/specs/obliques-A-lfx1.js','drill-anim/specs/h-side-leg-raise-lfx1.js','drill-anim/specs/hamstrings-A-lfx1.js','drill-anim/specs/o-stand-quad-lfx1.js','drill-anim/specs/erectors-B-lfx1.js',
  'drill-anim/specs/h-db-shrug-lfx2.js','drill-anim/specs/h-db-overhead-shrug-lfx2.js',
  'drill-anim/specs/s-butterfly-lfx2.js','drill-anim/specs/h-sumo-pry-lfx2.js',
  'drill-anim/specs/erectors-B-lfx2.js','drill-anim/specs/o-seated-twist-lfx1.js',
  'drill-anim/specs/deltoids-C-lfx1.js','drill-anim/specs/deltoids-C-lfx2.js'];
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
const now=()=>new Date().toISOString();const stamp=()=>now().replace(/[:.]/g,'-');
const out1=o=>console.log(JSON.stringify(o));
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const KIND=FINAL?'正式渲染':'样片';
const pre=m=>{try{if(typeof LOCK!=="undefined"&&fs.existsSync(LOCK)&&fs.readFileSync(LOCK,"utf8")===String(process.pid))fs.rmSync(LOCK);}catch{}out1({ok:false,preflight:true,error:m,report:`旧动作修复 r1 正式渲染（r2-v23，64 个） V5 ${KIND}预检未通过，未开始渲染：${m}`});process.exit(1);};
if(args.some((x,i)=>x.startsWith('--')&&!['--out','--no-push','--vite-force','--dry-run'].includes(x)))pre('用法: node tools/legacy-fix-publish/produce-final.mjs [--out <run-dir>] [--no-push] [--vite-force] [--dry-run]（正式渲染，不收 --only）');
const viteForce=args.includes('--vite-force');   // README: after a Vite 504 Outdated Optimize Dep, delete node_modules/.vite and rerun once with this
const out=path.resolve(opt('--out')??DEFAULT_OUT),noPush=args.includes('--no-push'),only=undefined;
const PROFILE=path.join(ROOT,'tools/v5/profile-v5.json');
const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
// ---- preflight
const head=g(['rev-parse','HEAD']);
if(g(['status','--porcelain','--untracked-files=no']))pre('仓库有未提交的改动');
if(spawnSync('git',['cat-file','-e',BASE+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有基准提交 ${BS}（先 git fetch origin）`);
if(spawnSync('git',['diff','--quiet',BASE,'HEAD','--','.',...EXCLUDE.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`当前提交除本分支新增的旧动作修复文件外与基准 ${BS} 不一致`);
for(const a of PLAN.actions){if(!fs.existsSync(path.join(ROOT,a.recipe)))pre('缺少配方 '+a.recipe);
  let r;try{r=JSON.parse(fs.readFileSync(path.join(ROOT,a.recipe),'utf8'));}catch(e){pre('配方不是合法 JSON '+a.recipe);}
  if((r.id??r.action?.id)!==undefined&&(r.id??r.action?.id)!==a.id)pre(`配方 ${a.recipe} 的 id 不是 ${a.id}`);
  if(!JSON.stringify(r).includes(path.basename(a.spec)))pre(`配方 ${a.recipe} 没有指向 ${a.spec}`);
  if(!fs.existsSync(path.join(ROOT,a.spec)))pre('缺少 spec '+a.spec);}
// every excluded path must be NEW on this branch (an excluded path that exists in BASE could hide a change to an existing action)
for(const p of EXCLUDE)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status===0)pre('排除列表里的 '+p+` 在基准 ${BS} 已存在（只允许本分支新增文件不同）`);
if(spawnSync('git',['cat-file','-e',RENDER+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有渲染内容提交 ${RS}（先 git fetch origin）`);
if(spawnSync('git',['diff','--quiet',RENDER,'HEAD','--','.',...RENDER_EXCLUDE.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`渲染内容与 ${RS} 不一致（只能渲染已报告的提交）`);
// final: every fixed recipe + spec equals the one its sample card rendered; crotch-only recipes = the live r2-v22 recipe; r2 weights pinned
if(TOTAL!==ACT.counts.total||TOTAL!==64)pre(`名单 ${TOTAL} 个，应为 64`);
// 2026-11-22 Windows fix: `* text=auto` checks .js specs out as CRLF on Windows, so working-tree bytes never equal the LF blob of the
// sample commit. Every comparison/hash below is on git blobs (HEAD:<f>), never on working-tree bytes: the clean-tree check above
// (git status, which already accounts for line-ending conversion) guarantees the working tree is HEAD. No \r stripping: some recipe
// blobs are CRLF themselves and their recorded SHA is of those raw bytes.
const blobId=(rev,f)=>{const s=spawnSync('git',['rev-parse','--verify','-q',`${rev}:${f}`],{cwd:ROOT,encoding:'utf8'});return s.status===0?s.stdout.trim():null;};
const blobSha=f=>{const s=spawnSync('git',['cat-file','blob','HEAD:'+f],{cwd:ROOT,maxBuffer:256<<20});if(s.status!==0)pre(`${f} 不在当前提交里`);return sha256(s.stdout);};
for(const x of ACT.fixed){for(const f of [x.recipe,x.spec]){
  const sb=blobId(x.sampleRender,f);
  if(!sb)pre(`本地没有样片提交 ${x.sampleRender.slice(0,7)} 里的 ${f}（先 git fetch origin）`);
  if(sb!==blobId('HEAD',f))pre(`${x.id}: ${f} 与样片卡 ${x.sampleCard}（${x.sampleRender.slice(0,7)}）渲染的不一致`);}}
for(const x of ACT.crotchOnly)if(blobSha(x.recipe)!==x.recipeSha256)pre(`${x.id}: 配方 ${x.recipe} 与线上 r2-v22 记录的不一致`);
if(blobSha(ACT.crotchfix.weights)!==ACT.crotchfix.weightsSha256)pre('crotchfix-v5-r2 权重与 actions.json 记录不一致');
for(const f of ['tools/v5/profile-v5.json','tools/action-package-v3/skins/v5-toon.json','tools/v5/runtime/model/coach-v3r3-wristfix.glb','tools/v5/runtime/v5-hub.js'])if(!fs.existsSync(path.join(ROOT,f)))pre('缺少 V5 文件 '+f);
if(spawnSync(PY,['-c','import numpy,PIL;print("ok")'],{encoding:'utf8'}).stdout?.trim()!=='ok')pre('找不到带 numpy+Pillow 的 python（设 $env:PYTHON）');
if(spawnSync('ffmpeg',['-version'],{encoding:'utf8'}).status!==0)pre('PATH 上没有 ffmpeg');
if(DRY){out1({ok:true,dryRun:true,head,base:BASE,renderCommit:RENDER,out,qaBranch:QA_BRANCH,renderer:CF_RENDERER+' --crotchfix '+CF,
  ids:(only?only.split(',').map(i=>PLAN.actions.find(a=>a.id===i)??pre('未知动作（不在本批 64 个里）'+i)):PLAN.actions).map(a=>a.id),plan:PLAN.actions,
  report:`旧动作修复 r1 正式渲染（r2-v23）（${RS}）干跑：预检通过，64 个，计划 ${PLAN.actions.map(a=>a.id).join(' → ')}，未渲染`});process.exit(0);}
fs.mkdirSync(out,{recursive:true});
const LOCK=path.join(out,'_run','LOCK');fs.mkdirSync(path.dirname(LOCK),{recursive:true});
if(fs.existsSync(LOCK)){const pid=+fs.readFileSync(LOCK,'utf8');let alive=false;try{process.kill(pid,0);alive=true;}catch{}if(alive)pre('另一个旧动作修复 r1 渲染正在运行 (PID '+pid+')');}
fs.writeFileSync(LOCK,String(process.pid));
const STATE=path.join(out,'_run','state.json');
const state=fs.existsSync(STATE)?JSON.parse(fs.readFileSync(STATE,'utf8')):{format:'pose-hub-legacy-fix-r1-run@1',base:BASE,render:RENDER,started:now(),actions:{},batches:{}};
const saveState=()=>fs.writeFileSync(STATE,JSON.stringify(state,null,1));
const isDone=id=>fs.existsSync(path.join(out,'packages',id,'package.json'));
let list;
if(only){list=only.split(',').map(i=>PLAN.actions.find(a=>a.id===i)??pre('未知动作（不在本批 64 个里）'+i));}
else list=PLAN.actions;
const freeGB=()=>{try{const s=fs.statfsSync(out);return +(s.bavail*s.bsize/1e9).toFixed(1);}catch{return null;}};
const doneSizes=Object.values(state.actions).filter(x=>x.status==='done'&&x.bytes).map(x=>x.bytes);
const avgGB=doneSizes.length?doneSizes.reduce((s,x)=>s+x,0)/doneSizes.length/1e9:null;
const need=Math.max(15,avgGB?avgGB*list.length*1.5:0);
const f0=freeGB();if(f0!==null&&f0<need)pre(`磁盘剩余 ${f0} GB，本批至少需要 ${need.toFixed(0)} GB`);
const cfg=JSON.parse(fs.readFileSync(path.join(ROOT,'drill-anim/config.json'),'utf8'));
const LOG=path.join(out,'_run','progress.log');const log=m=>fs.appendFileSync(LOG,`${now()} ${m}\n`);
// ---- dev server (started/stopped by PID)
async function reachable(u){try{return (await fetch(u+'/src/viewer.js')).ok;}catch{return false;}}
let server=null;
async function ensureServer(appUrl){
  if(await reachable(appUrl))return;
  const u=new URL(appUrl);if(!['127.0.0.1','localhost'].includes(u.hostname))pre('开发服务器 '+appUrl+' 不可达且不是本机');
  const vite=path.join(ROOT,'node_modules/vite/bin/vite.js');if(!fs.existsSync(vite))pre('缺 node_modules/vite：先 npm install');
  const lf=fs.openSync(path.join(out,'_run','vite.log'),'a');
  server=spawn(process.execPath,[vite,'--host',u.hostname,'--port',u.port||'80','--strictPort',...(viteForce?['--force']:[])],{cwd:ROOT,stdio:['ignore',lf,lf],windowsHide:true});
  const t0=Date.now();while(!(await reachable(appUrl))){if(server.exitCode!==null)pre('Vite 退出（端口被占？）');if(Date.now()-t0>180000)pre('Vite 180 秒内未就绪');await new Promise(r=>setTimeout(r,500));}
}
function stopServer(){if(server&&server.exitCode===null){try{if(process.platform==='win32')spawnSync('taskkill',['/T','/F','/PID',String(server.pid)]);else process.kill(server.pid);}catch{}}}
// 2026-11-17 batches 15/16: a masters run hung after a few frames (no output for 90 min); taskkill /F skips its finally, so its
// package-v3-render.lock stayed and every later action of the batch failed at once ("Active render lock"). Now: the longest good
// action took 700 s, so the hard limit is 25 min; a run whose log stops growing for STALL_MIN is killed too; after any kill the
// lock is removed if (and only if) it names the killed PID; a masters run that was killed is tried once more.
const TIMEOUT_MIN=+(process.env.V5_ACTION_TIMEOUT_MIN||25),STALL_MIN=+(process.env.V5_STALL_MIN||6);
const RENDER_LOCK=path.join(config().work_dir,'package-v3-render.lock');
function clearStaleLock(pid){try{if(fs.existsSync(RENDER_LOCK)&&JSON.parse(fs.readFileSync(RENDER_LOCK,'utf8')).pid===pid){fs.unlinkSync(RENDER_LOCK);log(`removed stale render lock of PID ${pid}`);}}catch(e){log('stale lock check failed: '+e);}}
function killTree(pid){try{if(process.platform==='win32')spawnSync('taskkill',['/T','/F','/PID',String(pid)]);else process.kill(pid,'SIGKILL');}catch{}}
function run(cmd,a,lf){return new Promise(res=>{const fd=fs.openSync(lf,'a');fs.writeSync(fd,`\n# ${now()} ${cmd} ${a.join(' ')}\n`);
  const c=spawn(cmd,a,{cwd:ROOT,stdio:['ignore',fd,fd],windowsHide:true,env:{...process.env,NO_PROXY:['127.0.0.1','localhost',process.env.NO_PROXY].filter(Boolean).join(',')}});
  let killed=false;const kill=why=>{if(killed)return;killed=true;log(`${why}, killing PID ${c.pid}`);killTree(c.pid);};
  const timer=setTimeout(()=>kill(`timeout ${TIMEOUT_MIN} min`),TIMEOUT_MIN*60000);
  let size=-1,since=Date.now();const watch=setInterval(()=>{let n=-1;try{n=fs.statSync(lf).size;}catch{}
    if(n!==size){size=n;since=Date.now();}else if(Date.now()-since>STALL_MIN*60000)kill(`no output for ${STALL_MIN} min`);},15000);
  const end=code=>{clearTimeout(timer);clearInterval(watch);try{fs.closeSync(fd);}catch{}if(killed)clearStaleLock(c.pid);res({code:code??-1,killed});};
  c.on('error',()=>end(-1));c.on('exit',code=>end(code));});}
function quarantine(id,why){const q=path.join(out,'_quarantine',`${id}_${stamp()}`);let moved=false;
  for(const sub of ['masters','packages']){const s=path.join(out,sub,id);if(fs.existsSync(s)){fs.mkdirSync(q,{recursive:true});fs.renameSync(s,path.join(q,sub));moved=true;}}
  if(moved){fs.writeFileSync(path.join(q,'WHY.txt'),why+'\n');log(`${id} quarantined -> ${q}`);}}
function dirBytes(d){let n=0;for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);n+=e.isDirectory()?dirBytes(p):fs.statSync(p).size;}return n;}
// ---- batch
const label=only?'only':'all';
const t0=Date.now();const res={ok:false,head,base:BASE,renderCommit:RENDER,out,batch:label,ids:list.map(a=>a.id),done:[],skipped:[],failed:[],rerendered:[],started:now(),...(FINAL?{final:true}:{})};
{const fj=path.join(out,'_run','render.json');const prev=fs.existsSync(fj)?JSON.parse(fs.readFileSync(fj,'utf8')):null;
  if(prev&&(prev.renderCommit!==RENDER||!!prev.final!==FINAL))pre('这个输出目录是别的提交或别的模式的渲染：'+prev.renderCommit+(prev.final?' (final)':' (样片)'));
  fs.writeFileSync(fj,JSON.stringify({format:'legacy-fix-r1-render@1',renderCommit:RENDER,final:FINAL,heads:[...new Set([...(prev?.heads||[]),head])],firstStarted:prev?.firstStarted||now()},null,1));}
try{
  await ensureServer(cfg.app_url);
  for(const a of list){
    const id=a.id;
    // r1 fix (2026-11-20): an action whose recipe changed after it was rendered (spec edited -> specSha256Lf in the recipe changes)
    // is not "done": its masters/package are moved to _quarantine (never deleted) and it renders again with the same command.
    // (recipe files are *.json -text: working-tree bytes = blob bytes on every checkout, same bytes the renderer hashes into layer-manifest)
    {const mf=path.join(out,'masters',id,'layer-manifest.json');let stale=false;
      try{if(fs.existsSync(mf))stale=JSON.parse(fs.readFileSync(mf,'utf8')).recipe?.sha256!==sha256(fs.readFileSync(path.join(ROOT,a.recipe)));}catch{stale=true;}
      if(stale){quarantine(id,'recipe changed since this render (new commit): re-render');res.rerendered.push(id);}}
    if(isDone(id)){res.skipped.push(id);continue;}
    const lf=path.join(out,'_run','logs',id+'.log');fs.mkdirSync(path.dirname(lf),{recursive:true});
    const ts=Date.now();const mDone=fs.existsSync(path.join(out,'masters',id,'layer-manifest.json'));
    if(!mDone)quarantine(id,'incomplete masters before re-render');
    else if(fs.existsSync(path.join(out,'packages',id))){const q=path.join(out,'_quarantine',`${id}_${stamp()}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(path.join(out,'packages',id),path.join(q,'packages'));log(`${id} partial package quarantined`);}
    let ok=true;
    if(!mDone){log(id+' masters');
      const margs=[path.join(ROOT,CF_RENDERER),'--recipe',a.recipe,'--root',out,'--profile',PROFILE,'--crotchfix',CF];
      let r=await run(process.execPath,margs,lf);
      if(r.killed){log(id+' masters killed, one more try');quarantine(id,'killed masters run before retry');r=await run(process.execPath,margs,lf);}
      const c=r.code;
      if(c!==0||!fs.existsSync(path.join(out,'masters',id,'layer-manifest.json'))){log(`${id} masters FAILED ${c}`);res.failed.push(id+':masters');ok=false;}}
    if(ok){log(id+' compose');
      const c=(await run(PY,[path.join(ROOT,'tools/action-package-v3/compose.py'),'--root',out,'--id',id,'--profile',PROFILE],lf)).code;
      if(c!==0||!isDone(id)){log(`${id} compose FAILED ${c}`);res.failed.push(id+':compose');ok=false;}}
    const bytes=ok?dirBytes(path.join(out,'masters',id))+dirBytes(path.join(out,'packages',id)):null;
    state.actions[id]={status:ok?'done':'failed',seconds:Math.round((Date.now()-ts)/1000),bytes,at:now(),batch:label};saveState();
    if(ok){const mp4=path.join(out,'packages',id,'v5-toon','light','loop.720.mp4');
      if(fs.existsSync(mp4)){fs.mkdirSync(path.join(out,'samples'),{recursive:true});fs.copyFileSync(mp4,path.join(out,'samples',id+'.720.mp4'));}
      else log(id+' WARNING no light/loop.720.mp4 in package');
      res.done.push(id);log(id+' done');}
  }
}finally{stopServer();}
// ---- QA sheet + push
const qa=path.join(out,'_qa');fs.mkdirSync(qa,{recursive:true});
const sheetIds=PLAN.actions.filter(a=>isDone(a.id)).map(a=>a.id);
const sheet=sheetIds.length?spawnSync(PY,[path.join(ROOT,'tools/v5/batch-sheet.py'),'--root',out,'--out',path.join(qa,'overview.jpg'),'--ids',sheetIds.join(',')],{encoding:'utf8'}):{status:1,stderr:'no finished action'};
if(sheet.status!==0)log('sheet FAILED '+sheet.stderr);
const allDone=PLAN.actions.filter(a=>isDone(a.id)).length;
const mins=Math.round((Date.now()-t0)/60000);
const secs=Object.values(state.actions).filter(x=>x.status==='done').map(x=>x.seconds);
state.batches[label]={...res,finished:now(),minutes:mins,freeGB:freeGB()};saveState();
fs.writeFileSync(path.join(qa,`run-${label}.json`),JSON.stringify(state.batches[label],null,1));
fs.copyFileSync(STATE,path.join(qa,'state.json'));fs.copyFileSync(LOG,path.join(qa,'progress.log'));
fs.copyFileSync(path.join(out,'_run','render.json'),path.join(qa,'render.json'));
let pushed=null,pushErr=null;
if(!noPush){try{
  const env={...process.env,GIT_INDEX_FILE:path.join(out,'_run','qa.index')};
  const G=path.resolve(ROOT,g(['rev-parse','--git-common-dir']));
  const gq=x=>execFileSync('git',['--git-dir',G,'--work-tree',qa,...x],{cwd:ROOT,encoding:'utf8',env}).trim();
  gq(['add','-A','.']);const tree=gq(['write-tree']);
  const remote=g(['ls-remote','origin','refs/heads/'+QA_BRANCH]).split(/\s+/)[0];
  if(remote)g(['fetch','-q','origin',`+refs/heads/${QA_BRANCH}:refs/remotes/origin/${QA_BRANCH}`]);
  const c=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m',`qa: legacy-fix-r1 final V5 render of ${RS} (${res.done.length} done, ${res.failed.length} failed; overview only)`]);
  g(['push','origin',`${c}:refs/heads/${QA_BRANCH}`]);pushed=c;
  fs.rmSync(path.join(out,'_run','qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);log('push FAILED '+pushErr);}}
fs.rmSync(LOCK,{force:true});
res.ok=res.failed.length===0;res.finished=now();res.minutes=mins;res.allDone=allDone;res.total=TOTAL;res.freeGB=freeGB();res.qaCommit=pushed;
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/blob/${QA_BRANCH}/overview.jpg`;
res.report=`旧动作修复 r1 正式渲染（r2-v23）（${RS}）V5 ${KIND}完成：本次 ${list.length} 个，成功 ${res.done.length}${res.rerendered.length?'（其中配方已更新重渲 '+res.rerendered.length+' 个：'+res.rerendered.join('、')+'）':''}，跳过（已做过）${res.skipped.length}，失败 ${res.failed.length}${res.failed.length?'（'+res.failed.join('、')+'）':''}；用时 ${mins} 分钟；累计 ${allDone}/${TOTAL}；${FINAL?'成片包在 '+path.join(out,'packages'):'样片在 '+path.join(out,'samples')}；磁盘剩余 ${res.freeGB} GB。`+(pushed?`总览：${url}`:`总览推送失败：${pushErr??'未推送'}`);
out1(res);process.exit(pushErr?4:(res.ok?0:3));
