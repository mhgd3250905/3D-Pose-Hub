// Keep the V5 producer's model, pose, lighting, shadow guards and frame writer.
// Its historical Vite import map assumed one cache key for all dependencies.
// Current Vite may serve three and GLTFLoader with independent keys.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
const entry = new URL('../flare2-moves-r3/v5/render-masters-v5r2.mjs', import.meta.url);
const { values } = parseArgs({ options: {
  recipe: {type:'string'}, root:{type:'string'}, frames:{type:'string',default:'all'},
  size:{type:'string',default:'1080'},
  'review-dir':{type:'string'}, 'review-frames':{type:'string'},
}});
if (!values.recipe || !values.root) throw Error('Provide --recipe and --root');
const wrapperSha = createHash('sha256').update(readFileSync(fileURLToPath(import.meta.url))).digest('hex');
if (Boolean(values['review-dir']) !== Boolean(values['review-frames'])) throw Error('Provide both review arguments');
if (values['review-dir'] && values.frames !== 'all') throw Error('A reviewed full loop requires all frames');
const hook = registerHooks({ load(url, context, next) {
  const result = next(url, context);
  if (url !== entry.href) return result;
  let source = readFileSync(entry, 'utf8');
  const marker = "      const map={'three':";
  const capture = '    const poses=[];let warm=null;';
  const reconcile = '    fail(sha(fs.readFileSync(recipeFile))===prepared.recipeSha256,';
  if (source.split(marker).length !== 2 || source.split(capture).length !== 2 ||
      source.split(reconcile).length !== 2 ||
      source.split("GLTFLoader__js.js?v='+v").length !== 3) throw Error('V5 entry changed');
  source = source.replace(marker,
    "      const loaderKey=src.match(/three_addons_loaders_GLTFLoader__js\\.js\\?v=(\\w+)/)?.[1];\n"+
    "      if(!loaderKey)throw Error('Missing GLTFLoader cache key');\n"+marker)
    .replaceAll("GLTFLoader__js.js?v='+v","GLTFLoader__js.js?v='+loaderKey");
  source = source.replace(reconcile,
    "    if(garmentSource)fail(sha(fs.readFileSync(path.join(REPO,garmentSource.path)))===garmentSource.sha256,'Garment source changed during render');\n"+reconcile);
  source = source.replace(capture,`
    let garmentSource=null;
    if(source.v5?.garmentFit!==undefined){
      fail(id==='h-kneeling-ab-wheel-rollout'&&source.v5.garmentFit==='ab-wheel-left-waist-r1','Unknown V5 garment fit for '+id);
      const modulePath='tools/v5/runtime/ab-wheel-garment-fit-r1.js';
      const moduleBytes=fs.readFileSync(path.join(REPO,modulePath));
      garmentSource={path:modulePath,sha256:sha(moduleBytes)};
      report.rendererSha256={...report.rendererSha256,[modulePath]:garmentSource.sha256};
      report.v5.setup.garmentFit=await page.evaluate(async code=>{
        const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        try {
          const {applyAbWheelLeftWaistFit}=await import(url);
          return applyAbWheelLeftWaistFit(window.__v5.root);
        } finally {
          URL.revokeObjectURL(url);
        }
      },moduleBytes.toString('utf8'));
    }
    report.pushupRender={wrapper:'tools/pushup-library-r1/render.mjs',sha256:'${wrapperSha}',meshEvidence:await page.evaluate(()=>{
      const meshes=[];
      window.__v5.root.traverse(o=>{
        if(!o.isSkinnedMesh)return;
        for(let a=o;a;a=a.parent)if(!a.visible)return;
        meshes.push({name:o.name,handBones:o.skeleton.bones.filter(b=>/hand|wrist/i.test(b.name)).map(b=>b.name)});
      });
      if(!meshes.some(m=>m.handBones.length))throw Error('No visible V5 skinned mesh with hand bones');
      return meshes;
    })};
    ${capture}`);
  const rec = 'report.frames.push(record);';
  if (source.split(rec).length!==2) throw Error('Missing V5 frame evidence point');
  source = source.replace(rec, 'record.solvedJoints=staged.joints;'+rec);
  if (values['review-dir']) {
    // Preview the specified poses first; after inspection resume with frame 0
    // in the same installed scene. Checking the repeated first pose catches a
    // seek to a different wrist twist/IK branch before any master is written.
    source = source.replace(capture,`
    const reviewDir=opts['review-dir'];
    const reviewFrames=framePlan(source.timeline.duration,fps,opts['review-frames']).frames;
    const review={id,recipeSha256:prepared.recipeSha256,sourceSha256:loaded.pinned.sha256,frames:[]};
    fs.mkdirSync(reviewDir,{recursive:true});
    async function captureReview(frame,prior) {
      const time=frame/fps, staged=await stageAt(page,source,time,prior);
      const sample=await page.evaluate(t=>{
        if(window.__v5r2)window.__v5r2.setTime(t);
        const pose=window.__v5.pose(),image=window.__v5.render();
        return {image,q:pose.q,theta:pose.wrist.theta};
      },time);
      const bytes=Buffer.from(sample.image.split(',')[1],'base64');
      const {image,...pose}=sample;
      return {warm:staged.x,bytes,poseSha:sha(JSON.stringify(pose)),imageSha:sha(bytes),joints:staged.joints};
    }
    const initial=await captureReview(0,null);
    let previous=null;
    for(const frame of reviewFrames){
      const item=frame===0?initial:await captureReview(frame,previous);previous=item.warm;
      const file='f-'+String(frame).padStart(4,'0')+'.png';
      fs.writeFileSync(path.join(reviewDir,file),item.bytes,{flag:'wx'});
      review.frames.push({frame,file,sha256:item.imageSha,joints:item.joints});
    }
    fs.writeFileSync(path.join(reviewDir,'review.json'),JSON.stringify(review,null,2),{flag:'wx'});
    console.log(JSON.stringify({event:'review-ready',id,reviewDir}));
    const until=Date.now()+45*60000,decision=path.join(reviewDir,'decision.json');
    while(!fs.existsSync(decision)){
      if(Date.now()>until) throw Error('Keyframe review timed out');
      await new Promise(r=>setTimeout(r,400));
    }
    const approval=JSON.parse(fs.readFileSync(decision,'utf8'));
    if(approval.pass!==true||approval.recipeSha256!==prepared.recipeSha256)throw Error('Keyframes require revision');
    const reset=await captureReview(0,null);
    if(reset.poseSha!==initial.poseSha || reset.imageSha!==initial.imageSha)throw Error('Frame zero did not reset to its original pose/render');
    report.pushupRender.preview={frames:reviewFrames,recipeSha256:review.recipeSha256,frameZeroPoseSha256:initial.poseSha,frameZeroPngSha256:initial.imageSha};
    ${capture}`);
  }
  return {...result, source};
}});
try {
  const {run} = await import(entry);
  const report = await run({...values, recipe:resolve(values.recipe), root:resolve(values.root)});
  console.log(JSON.stringify({id:report.actionId, frames:report.frames.length, complete:report.complete}));
} finally { hook.deregister(); }
