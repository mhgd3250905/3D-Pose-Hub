// vid-ep06-serratus (2026-12-07): copy of tools/vid-library-r2/keypoints-v5r2.mjs (unchanged file) + (1) spec v5.segmentedSpine passed to
// installV5 and the solved frame staged before every pose(), exactly as tools/neck-relief-r1/v5/render-masters-v5r2.mjs (the masters renderer of
// this batch), so the keypoints are read off the same V5 pose as the pixels; (2) three more keypoints: upperBack (V5 torso bone = chest pivot
// between the shoulder blades), neck, head.
// Video clip library r2 (2026-12-01, tools/vid-library-r2): per-frame 2D KEYPOINTS of a hub render, for hark-qua (video editing).
// Copy of tools/flare2-moves-r3/v5/render-masters-v5r2.mjs (that file is untouched) with the per-frame render replaced by a projection:
// the same recipe scene, the same stageAt (warm-started frame after frame in the same order, so the same solve), the same V5 install
// (crotch patch, v5r2 head / hands) and the same recipe camera (+ view window) as the masters; each frame the V5 bones' world origins
// (thigh = hip, shin = knee, foot = ankle, upper arm = shoulder, hand = wrist) are projected through that camera to master pixels.
// No image is rendered. Output: <root>/keypoints/<id>/keypoints.json (+ recipe.snapshot.json, source-manifest.json).
//   node tools/vid-library-r2/keypoints-v5r2.mjs --recipe <recipe.json> --root <run-dir> [--size N] [--profile ..]
// compose-vid.py maps master px -> clip px with the clip's crop window (same transform as the pixels).
// ---- original header of render-masters-v5r2.mjs:
// [legacy-fix-r2 b1, 2026-11-23] crotch patch ON BY DEFAULT: after installV5 this renderer applies crotchfix-v5-r2 (weights only) unless
// switched off for the action (CLI --crotchfix off|r1|r2|default, recipe v5CrotchFix, spec v5.crotchFix, tools/v5/crotchfix-off.json) or
// globally (CROTCHFIX_DEFAULT = false in tools/v5/crotchfix-default.mjs = renders exactly as before). Manifest: v5.crotchFix.
// Flare 2.0 moves r3 batch 2a (2026-11-21): copy of tools/flare2-moves-r2/v5/render-masters-v5r2.mjs with r3 paths only (same renderer).
// Flare 2.0 moves r2 (2026-11-21): copy of tools/v5/render-masters-v5.mjs (that file and tools/v5/runtime are untouched) for the r2
// actions only (tools/flare2-moves-r3/produce.mjs). Differences: after installV5 it installs the opt-in V5 extension
// tools/flare2-moves-r3/v5/v5r2-ext.js when the spec has `v5r2` (per-frame head rotation + finger poses) and sets its time before
// every pose(); the extension and this file are listed in rendererSha256. A spec without v5r2 renders exactly as render-masters-v5.mjs.
// Original header:
// V5 master frames for one action (2026-11-17). Same CLI shape, master layout and layer-manifest as
// tools/joint-opt-r1/render-masters-joint.mjs, so tools/action-package-v3/compose.py packs it unchanged:
//   node tools/v5/render-masters-v5.mjs --recipe <recipe.json> --root <run-dir> [--profile tools/v5/profile-v5.json] [--frames all|0,30,60] [--size N]
// Per frame: the hub recipe scene solves the pose (stageAt: applyAt + props + fixed recipe camera, exactly as V4), then
// tools/v5/runtime/v5-hub.js copies the solved pose onto the V5 model (coach-v3r3-wristfix + toon r6, bald, hard ground shadow)
// and renders it with the hub body hidden. Output: masters/<id>/v5-toon/body/m-NNNN.png (straight alpha), layer-manifest.json,
// v5-pose.json (per-frame V5 local pose + diagnostics for checks). No body-highlight/mask layers: V5 has no muscle highlight,
// so compose.py's highlight-on and highlight-off images are the same picture.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {parseArgs,framePlan} from '../action-package-v3/render-masters.mjs';
import {loadRecipe,openScene,stageAt,fail,freeGiB} from '../action-package-v3/recipe-scene.mjs';
import {key} from '../action-package-v3/model-adapters.mjs';
import {checkRecipe} from '../preview-current-model.mjs';
import {config,loadTheme} from '../../drill-anim/lib/config.mjs';
import {resolveCrotchFix,loadCrotchFix,CROTCHFIX_SOURCES,CROTCHFIX_MODULE} from '../v5/crotchfix-default.mjs';

const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),REPO=path.resolve(HERE,'../..');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const relative=file=>path.relative(REPO,file).replaceAll('\\','/');
const RT=path.join(REPO,'tools/v5/runtime');
const EXT=path.join(REPO,'tools/neck-relief-r1/v5/v5r2-ext.js');   // ep06: the masters renderer's extension (only used by specs with v5r2; none here)
// browser modules injected into the hub page (blob URLs; bare 'three' imports are bound to the page's own Vite three)
const MODULES=['vendor/meshopt_decoder.module.js','wristfix-r2.js','toon-r6.js','v5-hub.js'];
const MODEL='model/coach-v3r3-wristfix.glb';
const SOURCES=['tools/vid-ep06-serratus/keypoints-v5r2.mjs','tools/neck-relief-r1/v5/render-masters-v5r2.mjs','tools/neck-relief-r1/v5/v5r2-ext.js','tools/v5/render-masters-v5.mjs','tools/v5/profile-v5.json','tools/action-package-v3/skins/v5-toon.json',
  ...MODULES.map(m=>'tools/v5/runtime/'+m),'tools/v5/runtime/'+MODEL,
  'tools/action-package-v3/render-masters.mjs','tools/action-package-v3/recipe-scene.mjs',...CROTCHFIX_SOURCES];
const SHADOW_MARGIN_PX=4,SHADOW_FRUSTUM_MARGIN_M=0.1;   // guard margins (px of a 1080 master; metres in light space)
// Per-action view window (px of the recipe camera's own 1080 view): same camera position, fov and perspective; only the image
// window moves/widens (camera.setViewOffset), i.e. a crop of a wider render, as the Thomas fix (d983e9d). Every action not listed
// renders the recipe camera's own view, unchanged.
//  h-open-book (2026-11-17): the floor-side hand's finger shadows reach y=1078.5 of 1080 on frames ~80-160 (open hold; body+shadow
//  union x 98..948, y 225..1078.5) -> window moved 20 px down: shadow bottom ~1058.5 (21.5 px headroom), body top ~205.
// Scapula translation (spec v5.scapulaShift === true, opt-in per action; Thomas supplement r2 2026-11-19): see tools/v5/runtime/v5-hub.js
// header. Every action without that spec field installs V5 exactly as before (same call, same report).
// Head flexion (spec v5.headFlexDeg, opt-in per action, default 0 = off; Thomas supplement r2 batch 2 2026-11-19): see tools/v5/runtime/v5-hub.js
const v5HeadFlex=s=>{const d=s.v5?.headFlexDeg;if(d===undefined||d===0)return 0;if(!(Number.isFinite(d)&&Math.abs(d)<=30))throw Error('bad v5.headFlexDeg (|deg| <= 30)');return d;};
// Grip (spec v5.grip = { side, dumbbell, ... }, opt-in per action; Thomas supplement r2 add-on 2026-11-19): fingers wrapped around a
// handle + one-ended dumbbell on the V5 hand, see tools/v5/runtime/v5-hub.js header. Every action without that spec field installs V5 exactly as before.
const v5Grip=s=>{const g=s.v5?.grip;if(g===undefined||g===null)return null;if(typeof g!=='object'||!['left','right'].includes(g.side))throw Error('bad v5.grip ({side:left|right,...})');return g;};
// Grip2 (spec v5.grip2 = { side, ... } for the other hand, opt-in per action, default off; legacy-fix r2 b2 2026-11-23, only hip-abductors-C /
// glute-max-C): the same wrap on the second hand, see tools/v5/runtime/v5-hub.js header. Every action without that spec field installs V5 exactly as before.
const v5Grip2=s=>{const g=s.v5?.grip2;if(g===undefined||g===null)return null;if(typeof g!=='object'||!['left','right'].includes(g.side))throw Error('bad v5.grip2 ({side:left|right,...})');return g;};
// Hub grasp hands (spec v5.hubGraspHands = ['left'|'right',...], opt-in per action; Thomas supplement r3 2026-11-19): the hub's accepted fixed
// grasp fist (recipe hands bar-grasp / dumbbell-grasp / fixed-grasp) drawn in the V5 look instead of the V5 open hand on those sides,
// see tools/v5/runtime/v5-hub.js header. Every action without that spec field installs V5 exactly as before.
const v5HubGrasp=s=>{const h=s.v5?.hubGraspHands;if(h===undefined||h===null)return null;if(!Array.isArray(h)||!h.length||h.some(x=>!['left','right'].includes(x))||new Set(h).size!==h.length)throw Error('bad v5.hubGraspHands ([left|right,...])');return h;};
// Ground shadow off (spec v5.groundShadow === false, opt-in per action; Thomas supplement r2 batch 3 2026-11-19): close-up shots
// (6a/6b/7 forearm + hand). see tools/v5/runtime/v5-hub.js header. Every action without that spec field installs V5 exactly as before.
const v5r2=s=>{const x=s.v5r2;if(x===undefined||x===null)return null;if(typeof x!=='object'||(x.fps??30)!==30)throw Error('bad v5r2 (fps 30)');return {head:x.head??null,hands:x.hands??null,fps:30};};
const KP_BONES={upperBack:'torso',neck:'neck',head:'head',leftHip:'leftThigh',rightHip:'rightThigh',leftKnee:'leftShin',rightKnee:'rightShin',leftAnkle:'leftFoot',rightAnkle:'rightFoot',
  leftShoulder:'leftUpperArm',rightShoulder:'rightUpperArm',leftWrist:'leftHand',rightWrist:'rightHand'};
const VIEW_WINDOW={'h-open-book':{x:0,y:20,w:1080},'triceps-C':{x:0,y:40,w:1080}};
const sourceHashes=()=>Object.fromEntries(SOURCES.map(f=>[f,sha(fs.readFileSync(path.join(REPO,f)))]));
export function loadV5Profile(p){
  const file=path.resolve(p??path.join(REPO,'tools/v5/profile-v5.json')),bytes=fs.readFileSync(file),data=JSON.parse(bytes);
  fail(data.format==='pose-hub-package-profile@1'&&data.id==='v5','Not the V5 profile: '+file);
  fail(data.masters?.fps===30&&Number.isInteger(data.masters.size)&&JSON.stringify(data.masters.layers)==='["body"]','V5 profile masters must be fps 30, body layer only');
  fail(data.skins.length===1&&data.skins[0]==='v5-toon','V5 profile has exactly one skin: v5-toon');
  const sf=path.join(REPO,'tools/action-package-v3/skins/v5-toon.json'),sb=fs.readFileSync(sf),skin=JSON.parse(sb);
  fail(skin.format==='pose-hub-package-skin@1'&&skin.id==='v5-toon'&&skin.look?.mode==='toon-v5','Bad v5-toon skin');
  return {profile:{...data,sha256:sha(bytes),file},skin:{...skin,sha256:sha(sb)}};
}

export async function run(opts){
  const recipeFile=path.resolve(opts.recipe),approved=await checkRecipe(recipeFile);
  const {profile,skin}=loadV5Profile(opts.profile);
  const loaded=await loadRecipe(recipeFile,{model:undefined});
  const {prepared,source,adapter}=loaded,id=prepared.recipe.id;
  fail(key(adapter)===key(approved.approved.baseModel),'Recipe model differs from the approved base');
  fail(/^[a-z0-9][a-z0-9_-]*$/i.test(id),'Unsafe action id');
  const cfr=resolveCrotchFix({id,recipe:prepared.recipe,source,cli:opts.crotchfix}),cf=loadCrotchFix(cfr.version);
  const fps=profile.masters.fps,size=Number(opts.size??profile.masters.size);
  fail(Number.isInteger(size)&&size>=128&&size<=2160,'Bad size');
  const plan=framePlan(source.timeline.duration,fps,opts.frames??'all');
  const root=path.resolve(opts.root),out=path.join(root,'keypoints',id);
  fail(!fs.existsSync(out),'Output exists for '+id+'; use a new --root (outputs are immutable)');
  fail(freeGiB()>=1.25,'Low free memory at start');
  const hashes=sourceHashes();
  const report={format:'pose-hub-package-masters@1',actionId:id,started:new Date().toISOString(),
    recipe:{path:relative(recipeFile),sha256:prepared.recipeSha256},
    authoringModel:key(prepared.recipe.model),productionModel:'coach-v3r3-wristfix@v5-toon (pose solved on '+key(adapter)+')',
    profile:{id:profile.id,sha256:profile.sha256},sourceSha256:loaded.pinned.sha256,rendererSha256:hashes,
    v5:{entry:relative(SELF),look:skin.look,model:'tools/v5/runtime/'+MODEL,wristTwistShareOnV5:0,crotchFix:cf?{version:cf.version,by:cfr.by,module:'tools/v5/runtime/'+CROTCHFIX_MODULE,patch:cf.patchFile,patchSha256:hashes[cf.patchFile]}:{version:false,by:cfr.by}},
    modelVersion:approved.version,handSelection:prepared.handSetup,
    size,fps,durationSeconds:source.timeline.duration,loopFrames:plan.loopFrames,complete:plan.complete,qaEndpointFrame:plan.endpoint,
    skins:[{id:skin.id,sha256:skin.sha256,status:skin.status}],layers:['body'],alphaMode:'straight',camera:'fixed (recipe camera, fitTimeline)',
    pageErrors:[],frames:[],flags:{sampledOnly:!plan.complete,fullCycleValidated:false,userAccepted:false,releaseEligible:false}};
  const work=config().work_dir,lock=path.join(work,'package-v3-render.lock');
  for(const name of ['completion-render.lock','completion-render-lane2.lock','remote-keyframes-r1.lock','package-v3-render.lock'])
    fail(!fs.existsSync(path.join(work,name)),'Active render lock: '+name);
  fs.mkdirSync(work,{recursive:true});
  const lockContent=JSON.stringify({pid:process.pid,out,entry:relative(SELF),started:report.started});
  fs.writeFileSync(lock,lockContent,{flag:'wx'});
  let browser;
  try{
    fs.mkdirSync(out,{recursive:true});
    fs.copyFileSync(recipeFile,path.join(out,'recipe.snapshot.json'));
    fs.writeFileSync(path.join(out,'source-manifest.json'),JSON.stringify(loaded.pinned,null,2)+'\n',{flag:'wx'});
    const scene=await openScene(loaded,{size,theme:loadTheme(),report});browser=scene.browser;
    const page=scene.page;
    const mods=Object.fromEntries(MODULES.map(m=>[m,fs.readFileSync(path.join(RT,m),'utf8')]));
    const r2opt=v5r2(source);if(r2opt)mods['v5r2-ext.js']=fs.readFileSync(EXT,'utf8');
    const glb=fs.readFileSync(path.join(RT,MODEL)).toString('base64');
    if(cf)mods[CROTCHFIX_MODULE]=cf.module;const cfPatch=cf?cf.patch:null;
    const spine = source.v5?.segmentedSpine === true ? {
      segmentedSpine: true,
      segmentedSpineAnchor: source.v5.segmentedSpineAnchor ?? 'chest',
      segmentedSpineTimeline: source.timeline.tracks?.segmentedSpine ? {
        duration: source.timeline.duration,
        tracks: { segmentedSpine: source.timeline.tracks.segmentedSpine },
      } : null,
    } : {};
    report.v5.setup=await page.evaluate(async ({mods,glb,scapulaShift,headFlexDeg,noShadow,grip,grip2,hubGrasp,spine,r2opt,cfPatch,CF_MODULE})=>{
      const src=await (await fetch('/src/viewer.js')).text(),v=src.match(/three\.js\?v=(\w+)/)[1],O=location.origin;
      const map={'three':O+'/node_modules/.vite/deps/three.js?v='+v,'three/addons/loaders/GLTFLoader.js':O+'/node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js?v='+v,
        'three/addons/GLTFLoader.js':O+'/node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js?v='+v};
      const T=await import(map.three);if(T.REVISION!==__toonT.REVISION||T.Quaternion!==__toonT.Quaternion)throw Error('page three instance mismatch');
      const url={};
      for(const [name,code] of Object.entries(mods)){
        const fixed=code.replace(/(from\s*|import\s*\(\s*)(['"])([^'"]+)\2/g,(m,pre,q,spec)=>{
          if(map[spec])return pre+q+map[spec]+q;
          const rel=spec.replace(/^\.\//,'');if(url[rel])return pre+q+url[rel]+q;
          throw Error('V5 module '+name+' imports unknown '+spec);});
        url[name]=URL.createObjectURL(new Blob([fixed],{type:'text/javascript'}));
      }
      const bin=Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer;
      const m=await import(url['v5-hub.js']);const setup=await m.installV5(scapulaShift||headFlexDeg||noShadow||grip||grip2||hubGrasp||spine.segmentedSpine?{glb:bin,...spine,...(scapulaShift?{scapulaShift}:{}),...(headFlexDeg?{headFlexDeg}:{}),...(noShadow?{groundShadow:false}:{}),...(grip?{grip}:{}),...(grip2?{grip2}:{}),...(hubGrasp?{hubGraspHands:hubGrasp}:{})}:{glb:bin});
      if(r2opt){const x=await import(url['v5r2-ext.js']);setup.v5r2=x.installR2(r2opt);}
      if(cfPatch){const c=await import(url[CF_MODULE]);setup.crotchFix=c.applyCrotchFixV5({root:window.__v5.root,patch:cfPatch});}
      return setup;
    },{mods,glb,scapulaShift:source.v5?.scapulaShift===true,headFlexDeg:v5HeadFlex(source),noShadow:source.v5?.groundShadow===false,grip:v5Grip(source),grip2:v5Grip2(source),hubGrasp:v5HubGrasp(source),spine,r2opt,cfPatch,CF_MODULE:CROTCHFIX_MODULE});
    fail(!cf||report.v5.setup.crotchFix?.vertices>0,'crotchfix not applied');
    fail(report.v5.setup.hair==='none'&&report.v5.setup.wristSides.length===2,'V5 setup incomplete');
    const win=VIEW_WINDOW[id];
    if(win){
      fail(win.w>=1080&&Number.isFinite(win.x)&&Number.isFinite(win.y),'Bad view window for '+id);
      report.v5.viewWindow={...win,unit:'px of the recipe camera 1080 view',view:await page.evaluate(([s,w])=>{const c=flareInspector.viewer.camera,k=s/1080;
        c.setViewOffset(s,s,w.x*k,w.y*k,w.w*k,w.w*k);c.updateProjectionMatrix();return {...c.view};},[size,win])};
      report.camera+=`; view window x${win.x} y${win.y} w${win.w}`;
    }
    // ---- keypoints instead of pixels: same stageAt / V5 pose as the master render, then the V5 bones projected through the same camera
    const frames=[];let warm=null;const started=Date.now();
    for(const frame of plan.frames){
      fail(freeGiB()>=.5,'Low free memory at frame '+frame);
      const time=frame/fps,staged=await stageAt(page,source,time,warm);warm=staged.x;
      const r=await page.evaluate(([size,t,J,solved])=>{if(window.__v5r2)window.__v5r2.setTime(t);if(solved)window.__v5.stageSpineFrame(solved);window.__v5.pose();
        const c=flareInspector.viewer.camera;c.updateMatrixWorld();const B=window.__v5.bones,o={};
        for(const [k,b] of Object.entries(J)){const v=B[b].getWorldPosition(new B[b].position.constructor());const d=v.clone().applyMatrix4(c.matrixWorldInverse);
          const n=v.clone().project(c);o[k]=[+((n.x+1)/2*size).toFixed(2),+((1-n.y)/2*size).toFixed(2),+(-d.z).toFixed(4)];}
        return {o,contextLost:flareInspector.viewer.renderer.getContext().isContextLost()};},[size,time,KP_BONES,spine.segmentedSpine?{x:staged.x,time}:null]);
      fail(!r.contextLost,'WebGL context lost');
      fail(!report.pageErrors.length,'Browser/shader errors: '+report.pageErrors.join(';'));
      frames.push({frame,time:+time.toFixed(4),warn:staged.warn??null,kp:r.o});
    }
    report.keypointSeconds=(Date.now()-started)/1000;
    fail(sha(fs.readFileSync(recipeFile))===prepared.recipeSha256,'Recipe changed during render');
    fail(JSON.stringify(sourceHashes())===JSON.stringify(hashes),'Renderer source changed during render');
    report.finished=new Date().toISOString();
    report.keypoints={format:'pose-hub-vid-keypoints-master@1',unit:'px of the '+size+' master (x right, y down; origin top-left), z = camera depth m',
      joints:Object.keys(KP_BONES),bones:KP_BONES,frames};
    fs.writeFileSync(path.join(out,'keypoints.json'),JSON.stringify(report)+'\n',{flag:'wx'});
    return report;
  }catch(error){
    report.error=String(error?.stack??error);fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});throw error;
  }finally{
    try{await browser?.close();}finally{if(fs.existsSync(lock)&&fs.readFileSync(lock,'utf8')===lockContent)fs.unlinkSync(lock);}
  }
}
if(process.argv[1]&&path.resolve(process.argv[1])===SELF){
  const a=process.argv.slice(2),i=a.indexOf('--profile');let prof;if(i>=0){prof=a[i+1];a.splice(i,2);}
  const j=a.indexOf('--crotchfix');let cfCli;if(j>=0){cfCli=a[j+1];if(!['off','r1','r2','default'].includes(cfCli))throw Error('--crotchfix off|r1|r2|default');a.splice(j,2);}
  run({...parseArgs(a),profile:prof,crotchfix:cfCli}).then(r=>console.log(JSON.stringify({event:'done',id:r.actionId,frames:r.keypoints.frames.length,seconds:r.keypointSeconds})))
    .catch(error=>{console.error(error);process.exitCode=1;});
}
