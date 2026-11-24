#!/usr/bin/env node
// 旧动作修复 r2 集成样片卡 int（2026-11-23，分支 codex/legacy-fix-r2-int = b4c 头 + merge --no-ff codex/legacy-fix-r2）：合并后的代表动作 8 个，
// 覆盖裆部补丁按动作的变体 / 关补丁（n-seated-squeeze r2s-squeeze、t-seated-straddle-lift-1leg r2s-straddle1、erectors-B off）、
// b4c 的 h-band-pull-apart，加各批代表（abs-C lfx2、h-band-pallof lfx2 都是首次出片；lats-B b4；h-knee-hug b4b）。
// 归类与数值见 tools/legacy-fix-r2/CLOSEOUT-r2.md §6。
//
// 依赖安装（渲染机上一次性；卡本身不读任何沙箱路径、不设 PYTHONPATH）：
//   1) 仓库根目录：npm ci                                   （vite 等 node 依赖；node 22.x）
//   2) Playwright 1.48.x + chromium：npm i --no-save playwright@1.48.2 && npx playwright install chromium
//      （chromium-1140，与历次渲染相同；drill-anim/config.json 里 playwright_module / playwright_browsers_path / app_url / work_dir 按本机填，
//       模板见 drill-anim/config.example.json 与 docs/START-HERE.md）
//   3) Python 3 + numpy + Pillow（compose.py / batch-sheet.py）：python -m pip install numpy pillow
//      （沙箱验证过 numpy 2.5.4、Pillow 13.0.0、Python 3.12；用 $env:PYTHON 指定解释器，否则用 PATH 上的 python / python3）
//   4) ffmpeg 在 PATH 上。
// --dry-run 不跑 python，只在最后一行 JSON 的 pythonDeps 里报告（ok=false 时带 install 命令）；正式样片运行时缺依赖则预检拒绝并给出安装命令。
// Same flow as tools/legacy-fix-r2/produce-r2-b4c.mjs (every batch card b1 ... b4c stays pinned at its own RENDER and is not touched):
// masters -> compose, resume, quarantine, timeouts, stall kill, stale-lock cleanup, 720p samples, QA overview to an orphan branch,
// last-line JSON report. Differences from b4c: PLAN = 8 integration actions (h-knee-hug on V5r2, the rest on V5; the crotch patch is
// NOT passed: each renderer resolves it as in production, so erectors-B renders off and the two seat-edge actions render their r2s-*
// variants); RENDER = the int record commit; ADDED_OK also allows what codex/legacy-fix-r2 added after the batch cards were written
// (tools/v5/crotchfix-variants.json, tools/v5/runtime/model/crotchfix-v5-r2s-*.weights.json); default out
// F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-int_<RENDER7>, QA orphan branch qa/legacy-fix-r2-int. BASE / MODIFIED as b4c.
//   node tools/legacy-fix-r2/produce-r2-int.mjs [--out <run-dir>] [--only id,id] [--no-push] [--vite-force] [--dry-run]
// Nothing here uploads media, publishes a pack, moves a pointer, merges or tags.
// Exit: 0 all done (or dry run ok); 1 preflight refused (nothing rendered); 3 some action failed (others done); 4 QA push failed (renders fine).
// The last stdout line is one JSON whose "report" field is the text to post.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {spawn,spawnSync,execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {config} from '../../drill-anim/lib/config.mjs';
import {resolveCrotchFix} from '../v5/crotchfix-default.mjs';
const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),ROOT=path.resolve(HERE,'../..');
const V5='tools/v5/render-masters-v5.mjs',V5R2='tools/flare2-moves-r3/v5/render-masters-v5r2.mjs';
// fixed plan (r2 batch 4, representative actions). Order = render order. each entry: id, recipe, spec (the recipe must point at exactly this spec), renderer (its production V5 renderer), why (card text)
const MAX_ACTIONS=8;
const PLAN={actions:[
  {id:'abs-C',recipe:'catalog/production/legacy-fix-r2/recipes/abs-C.json',spec:'drill-anim/specs/abs-C-lfx2.js',renderer:V5,why:'集成代表（b1 双杠 hub 拳 + b2 握点）：lfx2 握点沿杆前移 6 cm，腕偏 31 → 24°，手贴杆 0 / 穿入 0；最终 spec 首次出片（b1 样片是 lfx1）'},
  {id:'h-band-pallof',recipe:'catalog/production/legacy-fix-r2/recipes/h-band-pallof.json',spec:'drill-anim/specs/h-band-pallof-lfx2.js',renderer:V5,why:'集成代表（b2 D 把手 hub 拳 + b3 压腕）：lfx2 腕偏 28.8 → 23.6°；最终 spec 首次出片（b2 样片是 lfx1）'},
  {id:'lats-B',recipe:'catalog/production/legacy-fix-r2/recipes/lats-B.json',spec:'drill-anim/specs/lats-B-lfx1.js',renderer:V5,why:'b4 代表：D 把手开掌压把手 → hub 抓握拳，手离把手 0.8 / 1.4 → 0 mm'},
  {id:'h-band-pull-apart',recipe:'catalog/production/legacy-fix-r2/recipes/h-band-pull-apart.json',spec:'drill-anim/specs/h-band-pull-apart-lfx2.js',renderer:V5,why:'b4c：手指顺直臂、掌心朝下包带，腕回中立（折腕 115–150° → 24–25°，腕偏 ≤12.7°），带子不再穿前臂，离手 0–3.9 mm'},
  {id:'n-seated-squeeze',recipe:'catalog/production/legacy-fix-r2/recipes/n-seated-squeeze.json',spec:'drill-anim/specs/n-seated-squeeze-lfx1.js',renderer:V5,why:'裆部补丁变体 r2s-squeeze（crotchfix-variants.json）：鼓包 38.2 → 18.3 mm，臀部接座面收边、不再下沉；手部与 r2 下逐值相同（b4 复量）'},
  {id:'t-seated-straddle-lift-1leg',recipe:'catalog/production/remaining219-r1/recipes/t-seated-straddle-lift-1leg.json',spec:'drill-anim/specs/t-seated-straddle-lift-1leg-r5.js',renderer:V5,why:'裆部补丁变体 r2s-straddle1（crotchfix-variants.json）：鼓包 23.1 → 15.3 mm，臀部入垫 +7.6 → +1.0 mm'},
  {id:'erectors-B',recipe:'catalog/production/legacy-fix-r1/recipes/erectors-B.json',spec:'drill-anim/specs/erectors-B-lfx2.js',renderer:V5,why:'裆部补丁按动作关（crotchfix-off.json）：开 r2 鼓包 10.2 → 14.2 mm 反而变大，关后 10.2 mm（阈值 28 mm）'},
  {id:'h-knee-hug',recipe:'catalog/production/legacy-fix-r2/recipes/h-knee-hug.json',spec:'drill-anim/specs/h-knee-hug-lfx5.js',renderer:V5R2,why:'b4b 代表（渲染器 V5r2）：抱膝帧指尖入胫 24–25 → ≤4.0 mm，放开帧仍贴胫 2–8 mm'},
]};
if(PLAN.actions.length>MAX_ACTIONS)throw Error('PLAN has more than '+MAX_ACTIONS+' actions');
const IDS=PLAN.actions.map(a=>a.id);
const FINAL=false,DRY=process.argv.slice(2).includes('--dry-run');
// RENDER = the commit whose render content was reported (samples render exactly this content)
const RENDER='26ebc79161f295e2fb81c9000247245d24526765',RS=RENDER.slice(0,7);
// paths that may differ from RENDER (none of them is read by a renderer): this file, the card, notes, regression table
const RENDER_EXCLUDE=['tools/legacy-fix-r2','catalog/production/legacy-fix-r2/text'];
const BASE='6914afb9aaead3e5705f6393d1f6d8c46a01ffcd',BS=BASE.slice(0,7),QA_BRANCH='qa/legacy-fix-r2-int';
const TOTAL=PLAN.actions.length;
if(!/^[0-9a-f]{40}$/.test(RENDER))throw Error('RENDER not pinned');
const DEFAULT_OUT=`F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-int_${RS}`;
// files this branch adds on top of BASE: computed from git (every A path of BASE..HEAD), each must be absent in BASE (checked below) and
// inside ADDED_OK; any D / R / C / T path, or an M path outside MODIFIED, refuses the run (the tree diff below).
const ADDED_OK=[/^tools\/legacy-fix-r2\//,/^catalog\/production\/legacy-fix-r2\//,/^drill-anim\/specs\/[A-Za-z0-9-]+-lfx\d+\.js$/,
  /^drill-anim\/lib\/(lfx-offset|dipbar32)-r\d+\.mjs$/,/^tools\/v5\/crotchfix-(default\.mjs|off\.json|variants\.json)$/,
  /^tools\/v5\/runtime\/model\/crotchfix-v5-r2s-[a-z0-9]+\.weights\.json$/];   // int: r2 seat-edge variants (codex/legacy-fix-r2 22cf8d3f)
const EXCLUDE=execFileSync('git',['diff','--name-only','--no-renames','--diff-filter=A',BASE,'HEAD'],{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
{const bad=EXCLUDE.filter(p=>!ADDED_OK.some(r=>r.test(p)));if(bad.length)throw Error('added paths outside the allowed new-file areas: '+bad.slice(0,5).join(', '));}
// files this branch changes that exist in BASE (crotch patch on by default; each must exist in BASE)
const MODIFIED=[V5,V5R2,'tools/v5/runtime/v5-hub.js','drill-anim/page/props-reversehyper.js'];   // props-reversehyper: optional handles.seg (b3b glute-max-C-lfx4; without seg the bars are built exactly as before)
// v5-hub: v5.grip2 opt-in (default off; grip2 regression 11/11 identical, RESULTS-b2.md §0)
const PY=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
// git blob id of a working-tree file (git hash-object applies the repo's text filters, so CRLF/LF checkouts give the same id)
const blob=p=>execFileSync('git',['hash-object','--',p],{cwd:ROOT,encoding:'utf8'}).trim();
const now=()=>new Date().toISOString();const stamp=()=>now().replace(/[:.]/g,'-');
const out1=o=>console.log(JSON.stringify(o));
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined;};
const KIND=FINAL?'正式渲染':'样片';
const pre=m=>{try{if(typeof LOCK!=="undefined"&&fs.existsSync(LOCK)&&fs.readFileSync(LOCK,"utf8")===String(process.pid))fs.rmSync(LOCK);}catch{}out1({ok:false,preflight:true,error:m,report:`旧动作修复 r2 集成 int V5 ${KIND}预检未通过，未开始渲染：${m}`});process.exit(1);};
if(args.some((x,i)=>x.startsWith('--')&&!['--out','--only','--no-push','--vite-force','--dry-run'].includes(x)))pre('用法: node tools/legacy-fix-r2/produce-r2-int.mjs [--out <run-dir>] [--only id,id] [--no-push] [--vite-force] [--dry-run]（本文件只出样片，没有 --final）');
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
  a.crotchFix=resolveCrotchFix({id:a.id,recipe:r,source:null,cli:null});   // spec v5.crotchFix is resolved by the renderer itself
  if(/crotchFix\s*:/.test(src))a.crotchFix.specMayOverride=true;}
for(const p of MODIFIED)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status!==0)pre('改动列表里的 '+p+` 在基准 ${BS} 不存在`);
// every excluded path must be NEW on this branch (an excluded path that exists in BASE could hide a change to an existing action)
for(const p of EXCLUDE)if(spawnSync('git',['cat-file','-e',`${BASE}:${p}`],{cwd:ROOT}).status===0)pre('排除列表里的 '+p+` 在基准 ${BS} 已存在（只允许本分支新增文件不同）`);
if(spawnSync('git',['cat-file','-e',RENDER+'^{commit}'],{cwd:ROOT}).status!==0)pre(`本地没有渲染内容提交 ${RS}（先 git fetch origin）`);
if(spawnSync('git',['diff','--quiet',RENDER,'HEAD','--','.',...RENDER_EXCLUDE.map(p=>':(exclude)'+p)],{cwd:ROOT}).status!==0)pre(`渲染内容与 ${RS} 不一致（只能渲染已报告的提交）`);
for(const f of ['tools/v5/profile-v5.json','tools/action-package-v3/skins/v5-toon.json','tools/v5/runtime/model/coach-v3r3-wristfix.glb','tools/v5/runtime/v5-hub.js'])if(!fs.existsSync(path.join(ROOT,f)))pre('缺少 V5 文件 '+f);
// python deps of compose.py / batch-sheet.py: checked with whatever python is on this machine (no PYTHONPATH is set or needed by the card)
const PYDEP=(()=>{const r=spawnSync(PY,['-c','import sys,numpy,PIL;print("ok",sys.version.split()[0],numpy.__version__,PIL.__version__)'],{encoding:'utf8'});const o=(r.stdout||'').trim();
  return o.startsWith('ok ')?{ok:true,python:PY,versions:o.slice(3)}:{ok:false,python:PY,need:'python 3 + numpy + Pillow',install:`${PY} -m pip install numpy pillow`,error:((r.stderr||'').trim().split('\n').pop()||String(r.error||'')).slice(0,200)};})();
if(!PYDEP.ok&&!DRY)pre(`python 依赖不全（${PYDEP.python}：${PYDEP.error}）：compose.py / batch-sheet.py 需要 python 3 + numpy + Pillow，请运行 ${PYDEP.install}（沙箱验证过 numpy 2.5.4、Pillow 13.0.0），或设 $env:PYTHON 指向装好的 python`);
if(spawnSync('ffmpeg',['-version'],{encoding:'utf8'}).status!==0)pre('PATH 上没有 ffmpeg');
if(DRY){out1({ok:true,dryRun:true,pythonDeps:PYDEP,head,base:BASE,renderCommit:RENDER,out,qaBranch:QA_BRANCH,renderers:Object.fromEntries(PLAN.actions.map(a=>[a.id,a.renderer+'（裆部补丁按渲染器默认：'+(a.crotchFix.version||'off')+'，'+a.crotchFix.by+'）'])),
  ids:(only?only.split(',').map(i=>PLAN.actions.find(a=>a.id===i)??pre(`未知动作（不在本批 ${TOTAL} 个里）`+i)):PLAN.actions).map(a=>a.id),plan:PLAN.actions.map(a=>({id:a.id,recipe:a.recipe,recipeBlob:a.recipeBlob,spec:a.spec,specBlob:a.specBlob,renderer:a.renderer,crotchFix:a.crotchFix,why:a.why})),
  report:`旧动作修复 r2 集成 int（${RS}）样片干跑：预检通过，计划 ${PLAN.actions.map(a=>a.id).join(' → ')}，未渲染${PYDEP.ok?'':'；注意本机 '+PYDEP.python+' 缺 numpy/Pillow，正式运行前先 '+PYDEP.install}`});process.exit(0);}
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
      const margs=[path.join(ROOT,a.renderer),'--recipe',a.recipe,'--root',out,'--profile',PROFILE];   // no --crotchfix: the renderer default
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
  const c=gq(['commit-tree',tree,...(remote?['-p',remote]:[]),'-m',`qa: legacy-fix-r2 int V5 samples of ${RS} (${res.done.length} done, ${res.failed.length} failed; overview only)`]);
  g(['push','origin',`${c}:refs/heads/${QA_BRANCH}`]);pushed=c;
  fs.rmSync(path.join(out,'_run','qa.index'),{force:true});
}catch(e){pushErr=String(e.message||e).slice(0,300);log('push FAILED '+pushErr);}}
fs.rmSync(LOCK,{force:true});
res.ok=res.failed.length===0;res.finished=now();res.minutes=mins;res.allDone=allDone;res.total=TOTAL;res.freeGB=freeGB();res.qaCommit=pushed;
const url=`https://github.com/mhgd3250905/3D-Pose-Hub/blob/${QA_BRANCH}/overview.jpg`;
res.report=`旧动作修复 r2 集成 int（${RS}）V5 ${KIND}完成：本次 ${list.length} 个，成功 ${res.done.length}${res.rerendered.length?'（其中配方已更新重渲 '+res.rerendered.length+' 个：'+res.rerendered.join('、')+'）':''}，跳过（已做过）${res.skipped.length}，失败 ${res.failed.length}${res.failed.length?'（'+res.failed.join('、')+'）':''}；用时 ${mins} 分钟；累计 ${allDone}/${TOTAL}；${FINAL?'成片包在 '+path.join(out,'packages'):'样片在 '+path.join(out,'samples')}；磁盘剩余 ${res.freeGB} GB。`+(pushed?`总览：${url}`:`总览推送失败：${pushErr??'未推送'}`);
out1(res);process.exit(pushErr?4:(res.ok?0:3));
