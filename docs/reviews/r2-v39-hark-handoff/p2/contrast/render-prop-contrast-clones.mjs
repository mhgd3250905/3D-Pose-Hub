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
      rendererInputs:${JSON.stringify(rendererInputs)}, verifiedSourceInputs:${archiveSources.length}, sampledJoints:{}};
`+beforeFrames);
patched=replace(patched,'for(const frame of plan.frames){','for(let frame=0;frame<=plan.frames.at(-1);frame++){');
patched=replace(patched,'stageAt(page,source,time,warm)','stageAt(page,poseSource,time,warm)');
const guard='      const r=await page.evaluate(';
patched=replace(patched,guard,`      if(frame%30===0)console.log(JSON.stringify({event:'stage',id,frame}));
      if(!plan.frames.includes(frame)) {
        await page.evaluate(t=>{window.__v5r2?.setTime(t);window.__v5.pose();},time);
        continue;
      }
      report.visualAudit.sampledJoints[frame]=staged.joints;
`+guard);
const postFrame = "      fail(!r.contextLost,'WebGL context lost');";
if (collisionProbe) patched=replace(patched,postFrame,postFrame+`
      report.visualAudit.collision[frame]=await page.evaluate(()=>{
        const c=window.__visualAuditCollision({probe:true});
        return {pairs:Object.fromEntries(Object.entries(c.pairs).filter(([name])=>name.endsWith('>head'))),
          nVerts:c.nVerts,regionCounts:c.regionCounts,meshes:c.meshes};
      });`);
const targets = {
  'h-chair-kickback': ['chair'],
  'triceps-B': ['parallettes'],
  't-wall-handstand-hold': ['wall','mat'],
  'h-db-supported-calf-raise': ['dumbbell'],
}[baselineManifest.actionId];
assert.ok(targets, 'Unknown contrast target');
patched=replace(patched,postFrame,postFrame+`
      const shot=await page.evaluate(([types,frame])=>{
        const T=window.__toonT,v=flareInspector.viewer;
        const all=window.__props.list;
        const receipts=[], restorations=[], replacements=new Map();
        for(const type of types) {
          const targets=all.filter(o=>o.userData.spec.type===type);
          if(targets.length!==1)throw Error('Prop identity missing or ambiguous: '+type);
          if(type==='dumbbell'&&targets[0].userData.spec.attach!=='rightHand')throw Error('Wrong dumbbell');
          targets[0].traverse(mesh=>{
            if(!mesh.isMesh)return;
            const original=mesh.material;
            for(const other of all) if(other!==targets[0]){
              let reused=false;
              other.traverse(object=>{if(object.material===original)reused=true;});
              if(reused)throw Error('Contrast material unexpectedly shared across props');
            }
            restorations.push(()=>{mesh.material=original;});
            if(replacements.has(original)){
              mesh.material=replacements.get(original);
              return;
            }
            const m=original.clone();
            replacements.set(original,m);
            mesh.material=m;
            const hook=original.onBeforeCompile,key=original.customProgramCacheKey;
            const index=targets[0].children.indexOf(mesh);
            const radius=mesh.geometry.parameters.radiusTop;
            m.onBeforeCompile=function(shader,renderer){
              hook.call(this,shader,renderer);
              if(!shader.uniforms.pBase||!shader.uniforms.pShade)throw Error('Pinned prop toon uniform changed');
              const base=shader.uniforms.pBase.value,shade=shader.uniforms.pShade.value;
              const current='#'+base.getHexString();
              const candidate=type==='chair'?(current==='#2c2f36'?'#51555c':'#62666e'):
                type==='parallettes'?'#575a64':
                type==='wall'?'#474a50':
                type==='mat'?(index===0?'#545861':'#575b64'):
                radius>.025?'#626875':'#575d68';
              const k=shade.r/base.r, next=new T.Color(candidate);
              shader.uniforms.pBase.value=next;
              shader.uniforms.pShade.value=next.clone().multiplyScalar(k);
              receipts.push({type,index,radius,current,candidate,shadeK:k});
            };
            m.customProgramCacheKey=()=>key.call(original)+'-p2-prop-'+frame;
            m.needsUpdate=true;

          });
        }
        try {
          const url=window.__v5.render();
          if(receipts.length!==replacements.size||v.renderer.getContext().isContextLost())throw Error('Material candidate was not exercised');
          return {url,receipts};
        } finally {
          restorations.forEach(restore=>restore());
          replacements.forEach(material=>material.dispose());
        }
      },[${JSON.stringify(targets)},frame]);
      const shadeRoot=path.join(out,'prop-material-candidate');
      fs.mkdirSync(shadeRoot,{recursive:true});
      const name='m-'+String(frame).padStart(4,'0');
      fs.writeFileSync(path.join(shadeRoot,name+'.png'),Buffer.from(shot.url.split(',')[1],'base64'),{flag:'wx'});
      (report.visualAudit.materialCandidate??={})[frame]={receipts:shot.receipts,scope:${JSON.stringify(targets)}};
`);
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
