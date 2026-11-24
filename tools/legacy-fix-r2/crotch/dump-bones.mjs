// [legacy-fix-r2 b1, 2026-11-23] Crotch regression dumper (mesh-only, no image render). Boots the hub recipe scene + V5 exactly as
// tools/legacy-fix-r1/crotchfix-r2/dump.mjs (= render-masters-v5.mjs install block, + flare2 r3 v5r2 extension when the spec has v5r2),
// WITHOUT any crotch patch, and writes the world matrices of every bone of the V5 shorts mesh (CoachV3r3_3) at every <stride>-th frame.
// Weights do not move bones, so off/on skinning of the same bone matrices (tools/legacy-fix-r2/crotch/regress.py) is the exact mesh the
// renderer would draw with crotchfix off and on. Writes nothing into the repository.
//   node tools/legacy-fix-r2/crotch/dump-bones.mjs --recipe <r.json> --out <x.json> [--stride 10] [--mesh mesh.json]
//   node tools/legacy-fix-r2/crotch/dump-bones.mjs --list <id\trecipe tsv> --out-dir <dir> [--stride 10]   (one node process, a fresh browser per action; skips done ids)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadRecipe,openScene,stageAt,fail,freeGiB} from '../../action-package-v3/recipe-scene.mjs';
import {loadTheme} from '../../../drill-anim/lib/config.mjs';
const REPO=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const RT=path.join(REPO,'tools/v5/runtime');
const MODULES=['vendor/meshopt_decoder.module.js','wristfix-r2.js','toon-r6.js','v5-hub.js'];
const EXT=path.join(REPO,'tools/flare2-moves-r3/v5/v5r2-ext.js');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const recipeFile=opt('--recipe')?path.resolve(opt('--recipe')):null,stride=+opt('--stride',10),outFile=opt('--out'),meshOut=opt('--mesh');
const v5r2=s=>{const x=s.v5r2;if(x===undefined||x===null)return null;return {head:x.head??null,hands:x.hands??null,fps:30};};
async function dumpOne(recipeFile,outFile,meshOut){
const loaded=await loadRecipe(recipeFile);const {prepared,source}=loaded,id=prepared.recipe.id,fps=30,N=Math.round(source.timeline.duration*fps);
const report={pageErrors:[]};const t0=Date.now();
const scene=await openScene(loaded,{size:160,theme:loadTheme(),report});const page=scene.page;
const mats=(source.props??[]).filter(p=>p.type==='mat'&&!p.block);
const res={id,recipe:path.relative(REPO,recipeFile),frames:N,stride,floorY:mats.length?Math.max(...mats.map(p=>p.at?.[1]??0)):0,v5:source.v5??null,v5r2:!!source.v5r2,samples:[]};
try{
  const mods=Object.fromEntries(MODULES.map(m=>[m,fs.readFileSync(path.join(RT,m),'utf8')]));
  const r2opt=v5r2(source);if(r2opt)mods['v5r2-ext.js']=fs.readFileSync(EXT,'utf8');
  const glb=fs.readFileSync(path.join(RT,'model/coach-v3r3-wristfix.glb')).toString('base64');
  const s=source,o={scapulaShift:s.v5?.scapulaShift===true,headFlexDeg:s.v5?.headFlexDeg||0,noShadow:s.v5?.groundShadow===false,grip:s.v5?.grip??null,hubGrasp:s.v5?.hubGraspHands??null};
  await page.evaluate(async ({mods,glb,o,r2opt})=>{
    const src=await (await fetch('/src/viewer.js')).text(),O=location.origin;
    const vOf=f=>{const m=src.match(new RegExp(f.replace(/\./g,'\\.')+'\\?v=(\\w+)'));return m?m[1]:src.match(/three\.js\?v=(\w+)/)[1];};
    const dep=f=>O+'/node_modules/.vite/deps/'+f+'?v='+vOf(f);
    const map={'three':dep('three.js'),'three/addons/loaders/GLTFLoader.js':dep('three_addons_loaders_GLTFLoader__js.js'),'three/addons/GLTFLoader.js':dep('three_addons_loaders_GLTFLoader__js.js')};
    const url={};
    for(const [name,code] of Object.entries(mods)){const fixed=code.replace(/(from\s*|import\s*\(\s*)(['"])([^'"]+)\2/g,(m,pre,q,spec)=>{if(map[spec])return pre+q+map[spec]+q;const rel=spec.replace(/^\.\//,'');if(url[rel])return pre+q+url[rel]+q;throw Error('unknown import '+spec);});
      url[name]=URL.createObjectURL(new Blob([fixed],{type:'text/javascript'}));}
    const bin=Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer;
    const m=await import(url['v5-hub.js']);
    await m.installV5({glb:bin,...(o.scapulaShift?{scapulaShift:true}:{}),...(o.headFlexDeg?{headFlexDeg:o.headFlexDeg}:{}),...(o.noShadow?{groundShadow:false}:{}),...(o.grip?{grip:o.grip}:{}),...(o.hubGrasp?{hubGraspHands:o.hubGrasp}:{})});
    if(r2opt){const x=await import(url['v5r2-ext.js']);x.installR2(r2opt);}
  },{mods,glb,o,r2opt});
  const meshName='CoachV3r3_3';
  if(meshOut&&!fs.existsSync(meshOut)){
    const mi=await page.evaluate((mn)=>{let o=null;window.__v5.root.traverse(x=>{if(!o&&x.isSkinnedMesh&&!x.userData.__outline&&x.name===mn)o=x;});
      const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight;const pos=[],nor=[],si=[],sw=[];
      for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));for(let k=0;k<4;k++){si.push(SI.getComponent(i,k));sw.push(SW.getComponent(i,k));}}
      return {name:o.name,pos,nor,si,sw,index:Array.from(g.index.array),bindMatrix:o.bindMatrix.elements.slice(),bones:o.skeleton.bones.map(b=>b.name),boneInverses:o.skeleton.boneInverses.map(m=>m.elements.slice())};},meshName);
    fs.writeFileSync(meshOut,JSON.stringify(mi));
  }
  const frames=[];for(let f=0;f<N;f+=stride)frames.push(f);
  let warm=null;
  for(const f of frames){fail(freeGiB()>=.5,'Low mem');const st=await stageAt(page,source,f/fps,warm);warm=st.x;
    const r=await page.evaluate(([t,mn])=>{if(window.__v5r2)window.__v5r2.setTime(t);window.__v5.pose();let o=null;window.__v5.root.traverse(x=>{if(!o&&x.isSkinnedMesh&&!x.userData.__outline&&x.name===mn)o=x;});
      o.skeleton.update();const r5=a=>a.map(x=>Math.round(x*1e6)/1e6);return {B:o.skeleton.bones.map(b=>r5(b.matrixWorld.elements)),mw:r5(o.matrixWorld.elements)};},[f/fps,meshName]);
    res.samples.push({f,...r});}
  res.pageErrors=report.pageErrors;res.seconds=+((Date.now()-t0)/1000).toFixed(1);
}finally{await scene.browser.close();}
  fs.mkdirSync(path.dirname(path.resolve(outFile)),{recursive:true});fs.writeFileSync(outFile,JSON.stringify(res));console.log(JSON.stringify({id,n:res.samples.length,seconds:res.seconds}));
}
const listFile=opt('--list');
if(listFile){const dir=opt('--out-dir');fs.mkdirSync(dir,{recursive:true});
  for(const line of fs.readFileSync(listFile,'utf8').split('\n')){const [lid,rec]=line.split('\t');if(!lid)continue;const of=path.join(dir,lid+'.json');if(fs.existsSync(of))continue;
    try{await dumpOne(path.resolve(rec),of,null);}catch(e){fs.appendFileSync(path.join(dir,'_fail.txt'),lid+'\t'+String(e).slice(0,300).replace(/\n/g,' ')+'\n');console.log(JSON.stringify({id:lid,error:String(e).slice(0,200)}));}}}
else await dumpOne(recipeFile,outFile,meshOut);
