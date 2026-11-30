// Replay the archived V5 host in an isolated checkout, emitting only the selected still.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync, spawn} from 'node:child_process';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {pathToFileURL} from 'node:url';

const {values: args} = parseArgs({options:{
  'candidate-root':{type:'string'},host:{type:'string'},pilots:{type:'string'},'archive-root':{type:'string'},
  id:{type:'string'},out:{type:'string'},'surface-bytes':{type:'string'},'start-server':{type:'boolean'},
  'validate-only':{type:'boolean'},
}});
const abs = key => path.resolve(args[key]);
for (const key of ['host','pilots','id','out']) if (!args[key]) throw Error(`Missing argument --${key}`);
const config = JSON.parse(fs.readFileSync(abs('pilots'),'utf8'));
const pilot = config.pilots.find(item => item.id === args.id);
if (!pilot) throw Error(`No pilot ${args.id}`);
assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:abs('host'),encoding:'utf8'}).trim(),pilot.sourceRenderCommit);
const runnerPath = path.join(abs('host'),pilot.renderEntry);
const runnerURL = pathToFileURL(runnerPath).href;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const recipe = path.join(abs('host'),pilot.sourceRecipe.path);
assert.equal(sha(fs.readFileSync(recipe)),pilot.sourceRecipe.sha256);
const peak = pilot.keyframesInArchive.peak;
const resultRoot = abs('out');
const completed = path.join(resultRoot,'masters',pilot.id,'layer-manifest.json');
if (args['candidate-root'] && !args['validate-only'] && fs.existsSync(completed)) {
  const saved = JSON.parse(fs.readFileSync(completed,'utf8'));
  assert.equal(saved.actionId,pilot.id);
  assert.equal(saved.r7Probe?.scene?.appearance?.surfaces,8);
  const ref = saved.frames.find(row=>row.frame===peak)?.files['v5-toon/body'];
  assert.ok(ref && sha(fs.readFileSync(path.join(resultRoot,ref.path)))===ref.sha256);
  console.log(JSON.stringify({action:pilot.id,peak,skippedVerifiedOutput:true}));
  process.exit(0);
}
const toon = execFileSync('git',['show', `${pilot.toon.commit}:${pilot.toon.path}`],{cwd:abs('host')});
assert.equal(sha(toon),pilot.toon.gitBlobSha256);
const archiveRoot = args['archive-root'] ? abs('archive-root') : null;
let originalRendererInputs = null;
if (archiveRoot) {
  const captureManifest = path.join(archiveRoot,pilot.baselineMediaSet,pilot.baselineLayerManifest.path);
  const bytes = fs.readFileSync(captureManifest);
  assert.equal(sha(bytes),pilot.baselineLayerManifest.sha256);
  const decoded = new TextDecoder('utf-8').decode(bytes);
  const archived = JSON.parse(decoded);
  originalRendererInputs = Object.entries(archived.rendererSha256).map(([file, fingerprint]) => {
    const actual = file === pilot.toon.path ? toon : fs.readFileSync(path.join(abs('host'),file));
    const direct = sha(actual) === fingerprint;
    const text = /\.(?:mjs|js|json)$/.test(file);
    const lf = text ? actual.toString('utf8').replace(/\r\n/g,'\n') : null;
    assert.ok(direct || (text && [sha(lf),sha(lf.replace(/\n/g,'\r\n'))].includes(fingerprint)),
      `Historical renderer source drifted: ${file}`);
    return {file, archiveSha256:fingerprint, localSha256:sha(actual), lineEndingsOnly:!direct};
  });
}
const candidate = args['candidate-root'] ? abs('candidate-root') : null;
const surface = candidate ? fs.readFileSync(abs('surface-bytes')) : null;
if (surface) assert.equal(sha(surface),'935e9708892fbf8c4d95328cf41d9a31333649102b009cce9bc235a47f8abdce');
const bridgeSource = candidate && path.join(candidate,'tools/body-deform-r1/all-r7-r1/runtime/v5-appearance.mjs');
const bridgeSha256 = bridgeSource ? sha(fs.readFileSync(bridgeSource)) : null;

function replaceOnce(source, search, replacement) {
  assert.equal(source.split(search).length,2,`Cannot find unique pinned anchor ${search}`);
  return source.replace(search, () => replacement);
}

function installRouteFactory(page, repoRoot) {
  const prefix = '/__r7_probe__';
  return page.evaluate(async () => {
    const source = await (await fetch('/src/viewer.js')).text();
    const version = source.match(/three\.js\?v=(\w+)/)?.[1];
    const loaderVersion = source.match(/three_addons_loaders_GLTFLoader__js\.js\?v=(\w+)/)?.[1];
    if (!version || !loaderVersion) throw Error('Cannot identify historical Vite Three modules');
    return {
      three:`/node_modules/.vite/deps/three.js?v=${version}`,
      'three/addons/loaders/GLTFLoader.js':`/node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js?v=${loaderVersion}`,
      'three/addons/GLTFLoader.js':`/node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js?v=${loaderVersion}`,
    };
  }).then(map => page.route(`**${prefix}/**`,route => {
    const url = new URL(route.request().url());
    const file = path.resolve(repoRoot, url.pathname.slice(prefix.length+1));
    const relative = path.relative(repoRoot,file).replaceAll('\\','/');
    if (!relative.startsWith('tools/body-deform-r1/') || !/\.(?:mjs|js)$/.test(file)) {
      return route.abort();
    }
    const original = fs.readFileSync(file,'utf8');
    const body = original.replace(/(from\s*|import\s*\(\s*)(['"])(three(?:\/[^'"]*)?)\2/g,(_,keyword,q,spec) => {
      if (!map[spec]) throw Error(`Unmapped browser dependency ${spec} in ${relative}`);
      return keyword+q+map[spec]+q;
    });
    return route.fulfill({body,contentType:'text/javascript'});
  }));
}

const original = fs.readFileSync(runnerPath,'utf8');
let patched = replaceOnce(original,'for(const frame of plan.frames){',
  'for(let frame=0;frame<=plan.frames.at(-1);frame++){');
patched = replaceOnce(patched,"      const map={'three':",`      const loaderVersion=src.match(/three_addons_loaders_GLTFLoader__js\\.js\\?v=(\\w+)/)?.[1];
      if (!loaderVersion) throw Error('No historical Vite GLTF loader cache key');
      const map={'three':`);
assert.equal(patched.split("three_addons_loaders_GLTFLoader__js.js?v='+v").length,3);
patched = patched.replaceAll("three_addons_loaders_GLTFLoader__js.js?v='+v", "three_addons_loaders_GLTFLoader__js.js?v='+loaderVersion");
patched = replaceOnce(patched,'      const mg=SHADOW_MARGIN_PX*size/1080;',
  `      if(frame%30===0) console.log(JSON.stringify({event:'stage',id,frame}));
      if(!plan.frames.includes(frame)) {
        await page.evaluate(t=>{window.__v5r2?.setTime(t);window.__v5.pose();},time);
        continue;
      }
      const mg=SHADOW_MARGIN_PX*size/1080;`);
patched = replaceOnce(patched,'    if(cf)mods',`    mods['toon-r6.js'] = ${JSON.stringify(toon.toString('utf8'))};
    if(cf)mods`);
const install = `    report.r7Probe = {warmFrames: plan.frames.at(-1),hostCommit:${JSON.stringify(pilot.sourceRenderCommit)},
      historicalRunnerSha256:${JSON.stringify(sha(original))},appliedToonSha256:${JSON.stringify(sha(toon))},
      candidateBridgeSha256:${JSON.stringify(bridgeSha256)},archivedRendererFiles:${JSON.stringify(originalRendererInputs)}};
    report.v5.setup=await page.evaluate`;
patched = replaceOnce(patched,'    report.v5.setup=await page.evaluate', install);
if (candidate) {
  const key = '    report.v5.setup=await page.evaluate';
  const injection = `    await (globalThis.__r7InstallRoute)(page,${JSON.stringify(candidate)});
    await page.evaluate(async bytes => {
      const module='/__r7_probe__/tools/body-deform-r1/all-r7-r1/runtime/v5-appearance.mjs';
      const bridge = await import(module);
      async function geometry(meshes) {
        const hash = async attr => {
          const array = attr?.array ?? attr?.data?.array;
          const result = await crypto.subtle.digest('SHA-256', new Uint8Array(array.buffer,array.byteOffset,array.byteLength));
          return [...new Uint8Array(result)].map(x=>x.toString(16).padStart(2,'0')).join('');
        };
        return Promise.all(meshes.map(async mesh=>{
          const keys=['position','normal','skinIndex','skinWeight'];
          const attrs = Object.fromEntries(await Promise.all(keys.map(async k=>[k,await hash(mesh.geometry.attributes[k])])));
          return {mesh:mesh.name, index:await hash(mesh.geometry.index), ...attrs};
        }));
      }
      window.__r7Bridge = {...bridge,geometry,surfaceBytes:Uint8Array.from(atob(bytes),a=>a.charCodeAt(0))};
    },${JSON.stringify(surface.toString('base64'))});
    mods['v5-hub.js'] = (globalThis.__r7Inject)(mods['v5-hub.js']);
`;
  patched = replaceOnce(patched,key,injection+key);
  globalThis.__r7InstallRoute = installRouteFactory;
  globalThis.__r7Inject = text => {
    const grip = '  const gripInfo = grip ? installGrip(grip, { bones, skinned }) : null;';
    const at = '  const wf = installWristFix({ bones, renderer: { render() { } } });';
    let source = replaceOnce(text,grip,
      '  const r7Topology = await window.__r7Bridge.captureV5Topology({meshes:skinned,glb});\n'+grip);
    source = replaceOnce(source,at,
      '  const r7GeometryBefore = await window.__r7Bridge.geometry(skinned);\n'+
      '  const r7Appearance = await window.__r7Bridge.installV5Appearance({witness:r7Topology,surfaceBytes:window.__r7Bridge.surfaceBytes});\n'+
      '  const r7GeometryAfter = await window.__r7Bridge.geometry(skinned);\n'+
      '  if (JSON.stringify(r7GeometryBefore)!==JSON.stringify(r7GeometryAfter)) throw Error("R7 changed native V5 geometry");\n'+
      '  window.__r7VerifiedGeometry = r7GeometryAfter;\n'+
      '  window.__r7Installed = r7Appearance;\n'+at);
    return source;
  };
}
patched = replaceOnce(patched,"    report.finished=new Date().toISOString();",`    report.r7Probe.scene=await page.evaluate(()=>{
      const v=flareInspector.viewer, p=window.__v5;
      const visible=o=>{for(let a=o;a;a=a.parent)if(!a.visible)return false;return true;};
      const meshes=[], descendants=[];
      v.scene.traverse(o=>{if(o.isMesh&&visible(o))meshes.push(o.name);});
      p.root.traverse(o=>{if(o.isBone)descendants.push(o.name);});
      return {camera:v.camera.matrixWorld.elements.slice(),projection:v.camera.projectionMatrix.elements.slice(),
        cameraView:v.camera.view&&v.camera.view.enabled?{...v.camera.view}:null,visibleMeshNames:meshes,
        bones:descendants,shadows:p.sun.castShadow,appearance:window.__r7Installed?.stats??null,
        unchangedGeometry:window.__r7VerifiedGeometry??null};
    });
    report.finished=new Date().toISOString();`);

if (args['validate-only']) {
  console.log(JSON.stringify({action:pilot.id,frame:peak,host:pilot.sourceRenderCommit,
    outputSourceBytes:Buffer.byteLength(patched),verifiedArchiveRendererFiles:originalRendererInputs?.length??null}));
  process.exit(0);
}

const hooks = registerHooks({load(url, context, next) {
  const item=next(url,context);
  if (url===runnerURL) return {...item,source:patched};
  return item;
}});
let vite;
process.chdir(abs('host'));
try {
  if (args['start-server']) {
    const local = new URL(JSON.parse(fs.readFileSync('drill-anim/config.json','utf8')).app_url);
    if (local.hostname!=='127.0.0.1'||!local.port) throw Error('Expected isolated local Vite port');
    vite = spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',local.port,'--strictPort'],
      {stdio:['ignore','pipe','pipe'],windowsHide:true});
    vite.stdout.on('data',data=>process.stdout.write(data));
    vite.stderr.on('data',data=>process.stderr.write(data));
    const ready=Date.now()+25_000;
    while (true) {
      if (vite.exitCode!==null||Date.now()>ready) throw Error('Historical Vite server did not start');
      try { if ((await fetch(local,{signal:AbortSignal.timeout(2500)})).ok) break; } catch {}
      await new Promise(resolve=>setTimeout(resolve,300));
    }
  }
  const {run} = await import(runnerURL);
  const report = await run({recipe,profile:path.join(abs('host'),'tools/v5/profile-v5.json'),
    root:resultRoot,frames:String(peak),crotchfix:'r2',size:1080});
  if (bridgeSource) assert.equal(sha(fs.readFileSync(bridgeSource)),bridgeSha256,'R7 bridge changed during capture');
  console.log(JSON.stringify({action:pilot.id,peak,output:args.out,mode:candidate?'r7-appearance':'v5-repro',
    frames:report.frames.length,archivedRendererFiles:report.r7Probe.archivedRendererFiles?.length,
    geometryChecked:report.r7Probe.scene.unchangedGeometry?.length,appearance:report.r7Probe.scene.appearance}));
} finally {
  vite?.kill();
  hooks.deregister();
}
