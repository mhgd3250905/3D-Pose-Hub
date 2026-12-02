import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const {values: args} = parseArgs({options:{
  host:{type:'string'}, entry:{type:'string'}, recipe:{type:'string'},
  'candidate-recipe':{type:'string'}, archive:{type:'string'},
  root:{type:'string'}, frames:{type:'string'}, port:{type:'string'},
  'toon-commit':{type:'string'}, crotchfix:{type:'string'}, 'validate-only':{type:'boolean'}, collision:{type:'boolean'},
  profiles:{type:'string'}, variant:{type:'string'}, 'variations-at':{type:'string'},
}});
for (const key of ['host','entry','recipe','archive','root','frames','port']) {
  if (!args[key]) throw Error('Missing --'+key);
}

const host = path.resolve(args.host);
const entry = path.resolve(host,args.entry);
const recipe = path.resolve(host,args.recipe);
const candidateRecipe = args['candidate-recipe'] && path.resolve(host,args['candidate-recipe']);
const archive = path.resolve(args.archive);
const root = path.resolve(args.root);
const url = pathToFileURL(entry).href;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const json = file => JSON.parse(fs.readFileSync(file,'utf8'));
const capturedRecipe = path.join(archive,'recipe.snapshot.json');
const baselineManifest = json(path.join(archive,'layer-manifest.json'));
assert.equal(sha(fs.readFileSync(recipe)),sha(fs.readFileSync(capturedRecipe)),'Recipe mismatch');
if (candidateRecipe) {
  const original = json(recipe);
  const candidate = json(candidateRecipe);
  const {spec,specSha256Lf,...unchanged} = candidate;
  assert.equal(sha(fs.readFileSync(path.resolve(host,spec),'utf8').replaceAll('\r\n','\n')),specSha256Lf);
  const {spec:oldSpec,specSha256Lf:oldSpecHash,...baseline} = original;
  assert.deepEqual(unchanged,baseline,'Candidate recipe changed production scene parameters');
}
const toon = args['toon-commit'] && execFileSync('git',['show',args['toon-commit']+':tools/v5/runtime/toon-r6.js'],{cwd:host});
const normalize = bytes => bytes.toString('utf8').replaceAll('\r\n','\n');
const rendererInputs = Object.entries(baselineManifest.rendererSha256).map(([file, expected]) => {
  const bytes = file==='tools/v5/runtime/toon-r6.js'&&toon ? toon : fs.readFileSync(path.resolve(host,file));
  const actual = sha(bytes);
  const match = [bytes,...(/\.(?:mjs|js|json)$/.test(file) ? [normalize(bytes),normalize(bytes).replaceAll('\n','\r\n')] : [])]
    .find(variant=>sha(variant)===expected);
  assert.ok(match, 'Archived renderer input mismatch: '+file+' ('+actual+' vs '+expected+')');
  return {file,expected,actual,exact:actual===expected};
});
const archiveSources = json(path.join(archive,'source-manifest.json')).sources;
for (const {path:file, sha256} of archiveSources) {
  assert.equal(sha(fs.readFileSync(path.resolve(host,file))),sha256,'Archived action source mismatch: '+file);
}

function replace(source, anchor, next) {
  assert.equal(source.split(anchor).length,2,'Historical replay anchor drifted: '+anchor);
  return source.replace(anchor,()=>next);
}
const headSettings = args.profiles ? json(path.resolve(args.profiles)) : null;
if (!headSettings?.profiles?.[args.variant]) throw Error('Requested head profile is missing');
const compareFrames = args['variations-at']?.split(',').map(Number) ?? [];
const original = fs.readFileSync(entry,'utf8');
let patched = original;
const recipeAnchor = '  const {prepared,source,adapter}=loaded,id=prepared.recipe.id;';
patched = replace(patched,recipeAnchor,recipeAnchor+`
  const alternate = opts.candidateRecipe ? await loadRecipe(opts.candidateRecipe,{model:undefined}) : null;
  if (alternate) await checkRecipe(opts.candidateRecipe);
  const poseSource = alternate?.source ?? source;
`);
const moduleAnchor = "    const mods=Object.fromEntries(MODULES.map(m=>[m,fs.readFileSync(path.join(RT,m),'utf8')]));";
const headPatch = patched.includes('v5HeadFlex(source)') ? '' : `
    const headFlex = Number(poseSource.v5?.headFlexDeg ?? 0);
    if (!Number.isFinite(headFlex)||Math.abs(headFlex)>30) throw Error('Bad head flexion');
    if (headFlex) {
      const hubPatch = "  const wf = installWristFix";
      if (!mods['v5-hub.js'].includes(hubPatch)) throw Error('Historical V5 head correction anchor missing');
      const anchor="    for (const n of NAMES) { const p = PARENT[n]; bones[n].quaternion.copy(p ? _q.copy(W[p]).invert().multiply(W[n]) : W[n]); }";
      if(mods['v5-hub.js'].split(anchor).length!==2) throw Error('Historical pose bone anchor changed');
      mods['v5-hub.js']=mods['v5-hub.js'].replace(anchor,anchor+"\\n    bones.head.quaternion.multiply(_q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), "+headFlex+" * Math.PI / 180));");
    }
`;
patched=replace(patched,moduleAnchor,moduleAnchor+`\n    ${toon ? "mods['toon-r6.js']="+JSON.stringify(toon.toString('utf8'))+';' : ''}`+headPatch);
if (patched.includes('v5HeadFlex(source)')) patched=replace(patched,'v5HeadFlex(source)','v5HeadFlex(poseSource)');
const motionAnchor = "    for (const n of NAMES) { const p = PARENT[n]; bones[n].quaternion.copy(p ? _q.copy(W[p]).invert().multiply(W[n]) : W[n]); }";
const applyHeadMotion = `
    const va2 = ${JSON.stringify(headSettings)};
    const profileName = window.__erectorsVariant ?? ${JSON.stringify(args.variant)};
    const profile = va2.profiles[profileName];
    const pitchOf = v => Math.atan2(v.y, Math.hypot(v.x,v.z)) * 180/Math.PI;
    const basis = new THREE.Vector3(0,0,1).applyQuaternion(W.torso);
    const torsoPitch = pitchOf(basis);
    const phase = Math.max(0,Math.min(1,(torsoPitch-va2.transitionPitchDegrees[0])/(va2.transitionPitchDegrees[1]-va2.transitionPitchDegrees[0])));
    const blend = phase*phase*(3-2*phase);
    const interpolate = values => values[0]+blend*(values[1]-values[0]);
    const neckFlex = interpolate(profile.neckDegrees), headFlex = interpolate(profile.headDegrees);
    const extension = interpolate(profile.neckLengthMm)/1000;
    const axisX = new THREE.Vector3(1,0,0);
    bones.neck.quaternion.multiply(_q.setFromAxisAngle(axisX,neckFlex*Math.PI/180));
    bones.head.position.copy(REST.head).addScaledVector(REST.head.clone().normalize(),extension);
    bones.head.quaternion.multiply(_q.setFromAxisAngle(axisX,headFlex*Math.PI/180));
`;
const resultAnchor = '    return { p: bones.pelvis.position';
const alignmentProbe = `
    const wq = n => bones[n].getWorldQuaternion(new THREE.Quaternion());
    const localUp = new THREE.Vector3(0,1,0), localForward = new THREE.Vector3(0,0,1);
    const torsoAxis = localUp.clone().applyQuaternion(wq('torso'));
    const neckAxis = wp('head').sub(wp('neck')).normalize();
    const headAxis = localUp.clone().applyQuaternion(wq('head'));
    const gaze = localForward.clone().applyQuaternion(wq('head'));
    const eyes = bones.head.localToWorld(new THREE.Vector3(0,.069,.106));
    const hands = wp('leftHand').add(wp('rightHand')).multiplyScalar(.5);
    const floorAheadMm = gaze.y < 0 ? (eyes.x + gaze.x*(-eyes.y/gaze.y)-hands.x)*1000 : null;
    const neckHeadCheck = {profileName, phase, neckFlex, headFlex, neckExtensionMm:extension*1000,
      torsoAxis:torsoAxis.toArray(), neckAxis:neckAxis.toArray(), headAxis:headAxis.toArray(), gaze:gaze.toArray(),
      gazePitchDegrees:pitchOf(gaze), torsoPitchDegrees:pitchOf(torsoAxis),
      neckToTorsoDegrees:neckAxis.angleTo(torsoAxis)*180/Math.PI, headToTorsoDegrees:headAxis.angleTo(torsoAxis)*180/Math.PI,
      headToNeckDegrees:headAxis.angleTo(neckAxis)*180/Math.PI, floorAheadMm, eyes:eyes.toArray(), hands:hands.toArray() };
`;
const loadHook = `
    mods['v5-hub.js'] = globalThis.__erectorsHeadVA2(mods['v5-hub.js']);
`;
patched=replace(patched,moduleAnchor,moduleAnchor+loadHook);
globalThis.__erectorsHeadVA2 = hub => {
  const p = replace(hub,motionAnchor,motionAnchor+applyHeadMotion);
  return replace(p,resultAnchor,alignmentProbe+'    return { neckHeadCheck, p: bones.pelvis.position');
};
const keyAnchor="      const map={'three':";
patched = replace(patched,keyAnchor,
  "      const loaderVersion=src.match(/three_addons_loaders_GLTFLoader__js\\.js\\?v=(\\w+)/)?.[1];\n"+
  "      if (!loaderVersion) throw Error('No historical Vite GLTF loader cache key');\n"+keyAnchor);
assert.equal(patched.split("three_addons_loaders_GLTFLoader__js.js?v='+v").length,3);
patched=patched.replaceAll("three_addons_loaders_GLTFLoader__js.js?v='+v","three_addons_loaders_GLTFLoader__js.js?v='+loaderVersion");

const collisionProbe = args.collision
  ? (await import(pathToFileURL(path.join(host,'tools/self-collision-r1/self-collision-audit.mjs')).href))
    .measureSelfInPage.toString().replaceAll('v.coach','window.__v5.root')
  : null;

const beforeFrames = '    const poses=[];let warm=null;';
patched=replace(patched,beforeFrames,`
    const captureState=()=>page.evaluate(()=>{
      const c=flareInspector.viewer.camera, k=__drill.cam0;
      const seen=[];
      flareInspector.viewer.scene.traverse(o=>{
        if(!o.isMesh) return;
        for(let a=o;a;a=a.parent) if(!a.visible) return;
        seen.push(o.name);
      });
      return {pos:k.pos.toArray(),tgt:k.tgt.toArray(), projection:c.projectionMatrix.elements.slice(),
        world:c.matrixWorld.elements.slice(), view:c.view&&c.view.enabled?{...c.view}:null, visibleMeshes:seen};
    });
    const collisionProbe = ${JSON.stringify(collisionProbe)};
    if (collisionProbe) {
      await page.evaluate(probe=>{window.__visualAuditCollision=eval('('+probe+')');},collisionProbe);
    }
    report.visualAudit={originalSourceSha256:loaded.pinned.sha256,
      candidateSourceSha256:alternate?.pinned.sha256 ?? null, candidateRecipe:opts.candidateRecipe??null,
      headFlexDeg:poseSource.v5?.headFlexDeg??0,cameraStart:await captureState(), collision:{},
      rendererInputs:${JSON.stringify(rendererInputs)}, verifiedSourceInputs:${archiveSources.length}, sampledJoints:{},neckCycle:{}};
`+beforeFrames);
patched=replace(patched,'for(const frame of plan.frames){','for(let frame=0;frame<=plan.frames.at(-1);frame++){');
patched=replace(patched,'stageAt(page,source,time,warm)','stageAt(page,poseSource,time,warm)');
const guard='      const mg=SHADOW_MARGIN_PX*size/1080;';
patched=replace(patched,guard,`      if(frame%30===0)console.log(JSON.stringify({event:'stage',id,frame}));
      if(!plan.frames.includes(frame)) {
        report.visualAudit.neckCycle[frame]=await page.evaluate(t=>{window.__v5r2?.setTime(t);const {p,q,neckHeadCheck}=window.__v5.pose();return {p,q,neckHeadCheck};},time);
        continue;
      }
      report.visualAudit.sampledJoints[frame]=staged.joints;
`+guard);
const sampleAnchor = '      const mg=SHADOW_MARGIN_PX*size/1080;';
if (compareFrames.length) {
  patched=replace(patched,sampleAnchor,`
      if (${JSON.stringify(compareFrames)}.includes(frame)) {
        const alternatives = await page.evaluate(profiles=>{
          const tracks={};
          for(const mode of profiles){
            window.__erectorsVariant = mode;
            const measured = window.__v5.pose();
            const url = window.__v5.render();
            tracks[mode] = {url,neckHeadCheck:measured.neckHeadCheck};
          }
          delete window.__erectorsVariant;
          return tracks;
        }, ${JSON.stringify(Object.keys(headSettings.profiles))});
        const variants = path.join(out,'variants');
        fs.mkdirSync(variants,{recursive:true});
        for(const [mode,value] of Object.entries(alternatives)){
          const key=String(frame).padStart(4,'0')+'-'+mode;
          fs.writeFileSync(path.join(variants,key+'.png'),Buffer.from(value.url.split(',')[1],'base64'),{flag:'wx'});
          fs.writeFileSync(path.join(variants,key+'.json'),JSON.stringify(value.neckHeadCheck,null,2),{flag:'wx'});
        }
      }
`+sampleAnchor);
}
const postFrame = "      fail(!r.contextLost,'WebGL context lost');";
const recordFrame='      report.visualAudit.neckCycle[frame]={p:r.d.p,q:r.d.q,neckHeadCheck:r.d.neckHeadCheck};';
patched=replace(patched,postFrame,postFrame+'\n'+recordFrame);

if (collisionProbe) patched=replace(patched,recordFrame,recordFrame+`
      report.visualAudit.collision[frame]=await page.evaluate(()=>{
        const c=window.__visualAuditCollision({probe:true});
        return {pairs:Object.fromEntries(Object.entries(c.pairs).filter(([name])=>name.endsWith('>head'))),
          nVerts:c.nVerts,regionCounts:c.regionCounts,meshes:c.meshes};
      });`);
patched=replace(patched,'    report.finished=new Date().toISOString();',
  '    report.visualAudit.cameraFinal=await captureState();\n    report.finished=new Date().toISOString();');

if(args['validate-only']){
  console.log(JSON.stringify({ok:true, action:baselineManifest.actionId, rendererInputs:rendererInputs.length,
    archiveSources:archiveSources.length, candidateRecipe:args['candidate-recipe']??null}));
  process.exit(0);
}
const hooks=registerHooks({load(request,context,next){
  const item=next(request,context);
  return request===url ? {...item,source:patched} : item;
}});
process.chdir(host);
process.env.APP_URL='http://127.0.0.1:'+args.port;
process.env.WORK_DIR=path.join(root,'lock');
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',args.port,'--strictPort'],
  {stdio:['ignore','pipe','pipe'],windowsHide:true});
vite.stdout.on('data',data=>process.stdout.write(data));
vite.stderr.on('data',data=>process.stderr.write(data));
try {
  const stop=Date.now()+25_000;
  for (;;) {
    if(vite.exitCode!==null||Date.now()>stop) throw Error('Archived Vite did not start');
    try { if((await fetch(process.env.APP_URL,{signal:AbortSignal.timeout(1800)})).ok) break; } catch {}
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  const {run}=await import(url);
  const report=await run({recipe,candidateRecipe,profile:path.join(host,'tools/v5/profile-v5.json'),
    root,frames:args.frames,size:1080,crotchfix:args.crotchfix});
  console.log(JSON.stringify({id:report.actionId,path:root,frames:report.frames.length}));
} finally { vite.kill();hooks.deregister(); }
