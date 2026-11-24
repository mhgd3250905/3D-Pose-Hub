#!/usr/bin/env node
// 旧动作修复 r2 第 1 批 hk 样片（2026-11-23，分支 codex/legacy-fix-r2-hk）：h-half-kneeling-quad-stretch 左侧 lfx1
// （后脚跖屈、左手 v5.grip 握脚背、前膝对第二趾），V5 + 裆部补丁 crotchfix-v5-r2。
// Built from tools/legacy-fix-r2/produce-r2-b1.mjs (codex/legacy-fix-r2, 76feb27c): same masters -> compose flow, resume, quarantine,
// timeouts, stall kill, stale-lock cleanup, 720p samples, QA overview to an orphan branch, last-line JSON report. Differences from b1:
//   - this branch is cut from BASE 6914afb9, NOT from codex/legacy-fix-r2: the crotch-default renderers and tools/v5/crotchfix-default.mjs
//     do not exist here and are not copied. The action's production renderer is tools/v5/render-masters-v5.mjs (tools/v5/v5-actions.json,
//     tools/v5/produce-v5.mjs); its crotch-switch copy tools/v5/render-masters-v5-cf2.mjs (already in BASE, = render-masters-v5.mjs + the
//     switch) is run with an explicit --crotchfix r2, as tools/legacy-fix-r1/produce-b5v.mjs did. No renderer is modified (MODIFIED empty).
//   - every text SHA / comparison is a git blob id (git hash-object), as in b1.
//   - RENDER = b66d6316 (the lfx1 commit). HEAD may differ from RENDER only in tools/legacy-fix-r2 (this card) and in the recipe's
//     top-level "specId" field (stale r6-sc1 value corrected to lfx1 after RENDER; no renderer / validator reads it): the recipe at RENDER
//     and at HEAD must be the same JSON once "specId" is removed from both, every other path must equal RENDER.
//   - samples only: default out F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-b1hk_<RENDER7>, QA orphan branch qa/legacy-fix-r2-b1hk.
//   node tools/legacy-fix-r2/produce-r2-b1hk.mjs [--out <run-dir>] [--only id,id] [--no-push] [--vite-force] [--dry-run]
// Nothing here uploads media, publishes a pack, moves a pointer, merges or tags.
// Exit: 0 all done (or dry run ok); 1 preflight refused (nothing rendered); 3 some action failed (others done); 4 QA push failed (renders fine).
// The last stdout line is one JSON whose "report" field is the text to post.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {spawn,spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {config} from '../../drill-anim/lib/config.mjs';
const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),ROOT=path.resolve(HERE,'../..');
// production V5 renderer of this action = tools/v5/render-masters-v5.mjs; V5CF = its crotch-switch copy (in BASE), run with --crotchfix CF
const V5CF='tools/v5/render-masters-v5-cf2.mjs',CF='r2';
// fixed plan (r2 batch 1 hk). Order = render order.
// each entry: id, recipe, spec (the recipe must point at exactly this spec), renderer (its production V5 renderer, crotch switch copy), why (card text)
const PLAN={actions:[
  {id:'h-half-kneeling-quad-stretch',recipe:'catalog/production/legacy-fix-r2/recipes/h-half-kneeling-quad-stretch.json',spec:'drill-anim/specs/h-half-kneeling-quad-stretch-lfx1.js',renderer:V5CF,why:'左侧 lfx1：后脚跖屈（脚跟朝臀、鞋离开小腿），左手 v5.grip 握住脚背，躯干转向被握脚 ≤10°、左肩胛后收，前膝对第二趾；裆部补丁 r2'},
]};
const IDS=PLAN.actions.map(a=>a.id);
const FINAL=false,DRY=process.argv.slice(2).includes('--dry-run');
// RENDER = the commit whose render content was reported (samples render exactly this content)
const RENDER='b66d631633802efe831179faa96bbc628715d5e9',RS=RENDER.slice(0,7);
// paths that may differ from RENDER (none of them is read by a renderer): this card. The recipe may differ ONLY in its top-level
// "specId" (checked field by field below; RECIPE_FIELD_EXCLUDE), so it is excluded from the tree diff here.
const RENDER_EXCLUDE=['tools/legacy-fix-r2'],RECIPE_FIELD_EXCLUDE=['specId'];
const BASE='6914afb9aaead3e5705f6393d1f6d8c46a01ffcd',BS=BASE.slice(0,7),QA_BRANCH='qa/legacy-fix-r2-b1hk';
const TOTAL=PLAN.actions.length;
if(!/^[0-9a-f]{40}$/.test(RENDER))throw Error('RENDER not pinned');
const DEFAULT_OUT=`F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-b1hk_${RS}`;
// files this branch adds on top of BASE (each must be absent in BASE)
const EXCLUDE=['tools/legacy-fix-r2','catalog/production/legacy-fix-r2','drill-anim/specs/h-half-kneeling-quad-stretch-lfx1.js'];
// files this branch changes that exist in BASE: none (the crotch patch comes from the BASE renderer copy V5CF + --crotchfix CF)
const MODIFIED=[];
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
// git blob id of a working-tree file (git hash-object applies the repo's text filters, so CRLF/LF checkouts give the same id)
const blob=p=>execFileSync('git',['hash-object','--',p],{cwd:ROOT,encoding:'utf8'}).trim();
const now=()=>new Date().toISOString();const stamp=()=>now().replace(/[:.]/g,'-');
const out1=o=>console.log(JSON.stringify(o));
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const KIND=FINAL?'正式渲染':'样片';
const pre=m=>{try{if(typeof LOCK!=="undefined"&&fs.existsSync(LOCK)&&fs.readFileSync(LOCK,"utf8")===String(process.pid))fs.rmSync(LOCK);}catch{}out1({ok:false,preflight:true,error:m,report:`旧动作修复 r2 第 1 批 hk（半跪股四头肌拉伸 lfx1，裆部 r2） V5 ${KIND}预检未通过，未开始渲染：${m}`});process.exit(1);};
if(args.some((x,i)=>x.startsWith('--')&&!['--out','--only','--no-push','--vite-force','--dry-run'].includes(x)))pre('用法: node tools/legacy-fix-r2/produce-r2-b1hk.mjs [--out <run-dir>] [--only id,id] [--no-push] [--vite-force] [--dry-run]（本文件只出样片，没有 --final）');
const viteForce=args.includes('--vite-force');   // README: after a Vite 504 Outdated Optimize Dep, delete node_modules/.vite and rerun once with this
const out=path.resolve(opt('--out')??DEFAULT_OUT),noPush=args.includes('--no-push'),only=opt('--only');
const PROFILE=path.join(ROOT,'tools/v5/profile-v5.json');
const g=(x,o={})=>execFileSync('git',x,{cwd:ROOT,encoding:'utf8',...o}).trim();
// ---- preflight
const head=g(['rev-parse','HEAD']);
if(g(['status','--porcelain','--untracked-files=no']))pre('仓库有未提交的改动');
if(spawnSync('git',['cat-file','-e',BASE+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有基准提交 ${BS}（先 git fetch origin）`);
if(spawnSync('git',['diff','--quiet',BASE,'HEAD','--','.',...[...EXCLUDE,...MODIFIED].map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`当前提交除本分支新增/改动的旧动作修复文件外与基准 ${BS} 不一致`);
for(const a of PLAN.actions){if(!fs.existsSync(path.join(ROOT,a.recipe)))pre('缺少配方 '+a.recipe);
  let r;try{r=JSON.parse(fs.readFileSync(path.join(ROOT,a.recipe),'utf8'));}catch(e){pre('配方不是合法 JSON '+a.recipe);}
  if((r.id??r.action?.id)!==undefined&&(r.id??r.action?.id)!==a.id)pre(`配方 ${a.recipe} 的 id 不是 ${a.id}`);
  if(r.spec!==a.spec)pre(`配方 ${a.recipe} 指向 ${r.spec}，不是 ${a.spec}`);
  if(!fs.existsSync(path.join(ROOT,a.spec)))pre('缺少 spec '+a.spec);
  if(!fs.existsSync(path.join(ROOT,a.renderer)))pre('缺少渲染器 '+a.renderer);
  a.recipeBlob=blob(a.recipe);a.specBlob=blob(a.spec);
  // committed = working tree (tracked files must be clean, checked above): the blob ids are the ones in HEAD
  if(g(['rev-parse',`HEAD:${a.recipe}`])!==a.recipeBlob)pre('配方未提交或与 HEAD 不同 '+a.recipe);
  let src='';try{src=fs.readFileSync(path.join(ROOT,a.spec),'utf8');}catch{}
  a.crotchFix={version:CF,by:'cli --crotchfix '+CF};   // V5CF reads only its CLI switch (no recipe / spec crotch field)
  if(r.v5CrotchFix!==undefined||/crotchFix\s*:/.test(src))pre(`${a.id} 的配方或 spec 带裆部开关字段，${V5CF} 不读它（只认 --crotchfix）`);}
if(!fs.existsSync(path.join(ROOT,'tools/v5/runtime/crotchfix-v5-r1.js'))||!fs.existsSync(path.join(ROOT,'tools/v5/runtime/model/crotchfix-v5-'+CF+'.weights.json')))pre('缺少裆部补丁 '+CF+' 文件');
for(const p of MODIFIED)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status!==0)pre('改动列表里的 '+p+` 在基准 ${BS} 不存在`);
// every excluded path must be NEW on this branch (an excluded path that exists in BASE could hide a change to an existing action)
for(const p of EXCLUDE)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status===0)pre('排除列表里的 '+p+` 在基准 ${BS} 已存在（只允许本分支新增文件不同）`);
if(spawnSync('git',['cat-file','-e',RENDER+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有渲染内容提交 ${RS}（先 git fetch origin）`);
if(spawnSync('git',['diff','--quiet',RENDER,'HEAD','--','.',...[...RENDER_EXCLUDE,...PLAN.actions.map(a=>a.recipe)].map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`渲染内容与 ${RS} 不一致（只能渲染已报告的提交）`);
// recipe: same git blob as RENDER, or the same JSON once RECIPE_FIELD_EXCLUDE (fields no renderer reads) is dropped from both sides
for(const a of PLAN.actions){let rb;try{rb=g(['rev-parse',`${RENDER}:${a.recipe}`]);}catch{pre(`配方 ${a.recipe} 在 ${RS} 不存在`);}
  a.renderRecipeBlob=rb;if(rb===a.recipeBlob)continue;
  const strip=t=>{const o=JSON.parse(t);for(const k of RECIPE_FIELD_EXCLUDE)delete o[k];return JSON.stringify(o);};
  let same=false;try{same=strip(g(['cat-file','blob',rb]))===strip(g(['cat-file','blob',a.recipeBlob]));}catch{}
  if(!same)pre(`配方 ${a.recipe} 与 ${RS} 相比除 ${RECIPE_FIELD_EXCLUDE.join('/')} 外还有改动（只能渲染已报告的提交）`);}
for(const f of ['tools/v5/profile-v5.json','tools/action-package-v3/skins/v5-toon.json','tools/v5/runtime/model/coach-v3r3-wristfix.glb','tools/v5/runtime/v5-hub.js'])if(!fs.existsSync(path.join(ROOT,f)))pre('缺少 V5 文件 '+f);
if(spawnSync(PY,['-c','import numpy,PIL;print("ok")'],{encoding:'utf8'}).stdout?.trim()!=='ok')pre('找不到带 numpy+Pillow 的 python（设 $env:PYTHON）');
if(spawnSync('ffmpeg',['-version'],{encoding:'utf8'}).status!==0)pre('PATH 上没有 ffmpeg');
if(DRY){out1({ok:true,dryRun:true,head,base:BASE,renderCommit:RENDER,out,qaBranch:QA_BRANCH,renderers:Object.fromEntries(PLAN.actions.map(a=>[a.id,a.renderer+' --crotchfix '+CF])),
  ids:(only?only.split(',').map(i=>PLAN.actions.find(a=>a.id===i)??pre(`未知动作（不在本批 ${TOTAL} 个里）`+i)):PLAN.actions).map(a=>a.id),plan:PLAN.actions.map(a=>({id:a.id,recipe:a.recipe,recipeBlob:a.recipeBlob,renderRecipeBlob:a.renderRecipeBlob,spec:a.spec,specBlob:a.specBlob,renderer:a.renderer,crotchFix:a.crotchFix,why:a.why})),
  report:`旧动作修复 r2 第 1 批 hk（半跪股四头肌拉伸 lfx1，裆部 r2）（${RS}）样片干跑：预检通过，计划 ${PLAN.actions.map(a=>a.id).join(' → ')}，未渲染`});process.exit(0);}
fs.mkdirSync(out,{recursive:true});
const LOCK=path.join(out,'_run','LOCK');fs.mkdirSync(path.dirname(LOCK),{recursive:true});
if(fs.existsSync(LOCK)){const pid=+fs.readFileSync(LOCK,'utf8');let alive=false;try{process.kill(pid,0);alive=true;}catch{}if(alive)pre('另一个旧动作修复 r2 渲染正在运行 (PID '+pid+')');}
fs.writeFileSync(LOCK,String(process.pid));
const STATE=path.join(out,'_run','state.json');
const state=fs.existsSync(STATE)?JSON.parse(fs.readFileSync(STATE,'utf8')):{format:'pose-hub-legacy-fix-r2-run@1',base:BASE,render:RENDER,started:now(),actions:{},batches:{}};
const saveState=()=>fs.writeFileSync(STATE,JSON.stringify(state,null,1));
const isDone=id=>fs.existsSync(path.join(out,'packages',id,'package.json'));
let list;
if(only){list=only.split(',').map(i=>PLAN.actions.find(a=>a.id===i)??pre(`未知动作（不在本批 ${TOTAL} 个里）`+i));}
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
  fs.writeFileSync(fj,JSON.stringify({format:'legacy-fix-r2-render@1',renderCommit:RENDER,final:FINAL,heads:[...new Set([...(prev?.heads||[]),head])],firstStarted:prev?.firstStarted||now()},null,1));}
try{
  await ensureServer(cfg.app_url);
  for(const a of list){
    const id=a.id;
    // r1 fix (2026-11-20): an action whose recipe changed after it was rendered (spec edited -> specSha256Lf in the recipe changes)
    // is not "done": its masters/package are moved to _quarantine (never deleted) and it renders again with the same command.
    // r2: compared as git blob ids (state.actions[id].recipeBlob recorded at render time vs the recipe blob now); masters without a record are stale too
    {const mf=path.join(out,'masters',id,'layer-manifest.json');let stale=false;
      if(fs.existsSync(mf))stale=state.actions[id]?.recipeBlob!==a.recipeBlob;
      if(stale){quarantine(id,'recipe changed since this render (new commit): re-render');res.rerendered.push(id);}}
    if(isDone(id)){res.skipped.push(id);continue;}
    const lf=path.join(out,'_run','logs',id+'.log');fs.mkdirSync(path.dirname(lf),{recursive:true});
    const ts=Date.now();const mDone=fs.existsSync(path.join(out,'masters',id,'layer-manifest.json'));
    if(!mDone)quarantine(id,'incomplete masters before re-render');
    else if(fs.existsSync(path.join(out,'packages',id))){const q=path.join(out,'_quarantine',`${id}_${stamp()}`);fs.mkdirSync(q,{recursive:true});fs.renameSync(path.join(out,'packages',id),path.join(q,'packages'));log(`${id} partial package quarantined`);}
    let ok=true;
    if(!mDone){log(id+' masters');
      const margs=[path.join(ROOT,a.renderer),'--recipe',a.recipe,'--root',out,'--profile',PROFILE,'--crotchfix',CF];
      let r=await run(process.execPath,margs,lf);
      if(r.killed){log(id+' masters killed, one more try');quarantine(id,'killed masters run before retry');r=await run(process.execPath,margs,lf);}
      const c=r.code;
      if(c!==0||!fs.existsSync(path.join(out,'masters',id,'layer-manifest.json'))){log(`${id} masters FAILED ${c}`);res.failed.push(id+':masters');ok=false;}}
    if(ok){log(id+' compose');
      const c=(await run(PY,[path.join(ROOT,'tools/action-package-v3/compose.py'),'--root',out,'--id',id,'--profile',PROFILE],lf)).code;
      if(c!==0||!isDone(id)){log(`${id} compose FAILED ${c}`);res.failed.push(id+':compose');ok=false;}}
    const bytes=ok?dirBytes(path.join(out,'masters',id))+dirBytes(path.join(out,'packages',id)):null;
    state.actions[id]={status:ok?'done':'failed',seconds:Math.round((Date.now()-ts)/1000),bytes,at:now(),batch:label,recipeBlob:a.recipeBlob,specBlob:a.specBlob,renderer:a.renderer,head};saveState();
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
  const c=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m',`qa: legacy-fix-r2 b1hk V5 samples of ${RS} (${res.done.length} done, ${res.failed.length} failed; overview only)`]);
  g(['push','origin',`${c}:refs/heads/${QA_BRANCH}`]);pushed=c;
  fs.rmSync(path.join(out,'_run','qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);log('push FAILED '+pushErr);}}
fs.rmSync(LOCK,{force:true});
res.ok=res.failed.length===0;res.finished=now();res.minutes=mins;res.allDone=allDone;res.total=TOTAL;res.freeGB=freeGB();res.qaCommit=pushed;
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/blob/${QA_BRANCH}/overview.jpg`;
res.report=`旧动作修复 r2 第 1 批 hk（半跪股四头肌拉伸 lfx1，裆部 r2）（${RS}）V5 ${KIND}完成：本次 ${list.length} 个，成功 ${res.done.length}${res.rerendered.length?'（其中配方已更新重渲 '+res.rerendered.length+' 个：'+res.rerendered.join('、')+'）':''}，跳过（已做过）${res.skipped.length}，失败 ${res.failed.length}${res.failed.length?'（'+res.failed.join('、')+'）':''}；用时 ${mins} 分钟；累计 ${allDone}/${TOTAL}；${FINAL?'成片包在 '+path.join(out,'packages'):'样片在 '+path.join(out,'samples')}；磁盘剩余 ${res.freeGB} GB。`+(pushed?`总览：${url}`:`总览推送失败：${pushErr??'未推送'}`);
out1(res);process.exit(pushErr?4:(res.ok?0:3));
