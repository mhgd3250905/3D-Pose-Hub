// [legacy-fix-r2 b3, 2026-11-23] probeb = probe2 with --bones-only: skips the mesh dump (bones B + hub joints H + posErr only), for dense
// wrist-deviation / foot-roll curves (tools/legacy-fix-r2/b3/bones.py). Without --bones-only it is probe2 unchanged.
// [legacy-fix-r2 b2, 2026-11-23] probe2 = probe.mjs (b1) + every hub-placed prop at its DRAWN place: the hub fixed fist group (wrist_join_* dumbbell
// primitives, frozen D-handle, fixed kettlebell) is posed only inside a hub render and put back to its neutral place after it, so b1 dumped
// those props at the neutral place. Here each frame also runs window.__webxrWristJoin.sample() (one hub render, callback in onAfterRender)
// and takes the matrixWorld of every non-V5 mesh from inside it; the V5-styled hub fist keeps __v5.hubGrasp.posedMatrix (V5 hand bone).
// b1 header follows.
// [legacy-fix-r2 b1, 2026-11-23] Contact probe (sandbox only, writes nothing into the repository): boots the hub recipe scene + V5 exactly as
// tools/v5/render-masters-v5.mjs installs it (incl. opt-in v5.grip / v5.hubGraspHands, flare2 r3 v5r2 ext, optional crotchfix r2) and, for the
// given frames, dumps every VISIBLE mesh in world space (V5 skinned meshes with their dominant-bone region, the hub grasp fist at its posed
// place = V5 hand bone frame x rel via __v5.hubGrasp.posedMatrix (after a render the hub puts it back at its neutral place), props),
// V5 bone world matrices and hub joints. One V5 render per frame first (the hub places its grasp fist only inside a render). Offline: tools/legacy-fix-r2/probe/contact.py (signed mesh distances, wrist angle, grip fit).
//   node tools/legacy-fix-r2/b2/probe2.mjs --recipe <r.json> --out <x.json> --frames 0,120 [--crotchfix r2] [--png <dir> --size 480]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadRecipe,openScene,stageAt,fail,freeGiB} from '../../action-package-v3/recipe-scene.mjs';
import {loadTheme} from '../../../drill-anim/lib/config.mjs';
const REPO=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const RT=path.join(REPO,'tools/v5/runtime');
const MODULES=['vendor/meshopt_decoder.module.js','wristfix-r2.js','toon-r6.js','v5-hub.js'];
const EXT=path.join(REPO,'tools/flare2-moves-r3/v5/v5r2-ext.js');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const BONES=args.includes('--bones-only'),PNG=opt('--png',null),SIZE=+opt('--size','160');
const recipeFile=path.resolve(opt('--recipe')),outFile=opt('--out'),frames=opt('--frames','0').split(',').map(Number),CF=opt('--crotchfix','off');
const v5r2=s=>{const x=s.v5r2;if(x===undefined||x===null)return null;return {head:x.head??null,hands:x.hands??null,fps:30};};
const loaded=await loadRecipe(recipeFile);const {prepared,source}=loaded,id=prepared.recipe.id,fps=30;
const report={pageErrors:[]};
const scene=await openScene(loaded,{size:SIZE,theme:loadTheme(),report});const page=scene.page;
const res={id,recipe:path.relative(REPO,recipeFile),spec:prepared.recipe.spec,v5:source.v5??null,samples:[]};
try{
  const mods=Object.fromEntries(MODULES.map(m=>[m,fs.readFileSync(path.join(RT,m),'utf8')]));
  const r2opt=v5r2(source);if(r2opt)mods['v5r2-ext.js']=fs.readFileSync(EXT,'utf8');
  const glb=fs.readFileSync(path.join(RT,'model/coach-v3r3-wristfix.glb')).toString('base64');
  const cfPatch=CF==='r2'?JSON.parse(fs.readFileSync(path.join(RT,'model/crotchfix-v5-r2.weights.json'),'utf8')):null;if(cfPatch)mods['crotchfix-v5-r1.js']=fs.readFileSync(path.join(RT,'crotchfix-v5-r1.js'),'utf8');
  const s=source,o={scapulaShift:s.v5?.scapulaShift===true,headFlexDeg:s.v5?.headFlexDeg||0,noShadow:s.v5?.groundShadow===false,grip:s.v5?.grip??null,grip2:s.v5?.grip2??null,hubGrasp:s.v5?.hubGraspHands??null};
  await page.evaluate(async ({mods,glb,o,r2opt,cfPatch})=>{
    const src=await (await fetch('/src/viewer.js')).text(),O=location.origin;
    const vOf=f=>{const m=src.match(new RegExp(f.replace(/\./g,'\\.')+'\\?v=(\\w+)'));return m?m[1]:src.match(/three\.js\?v=(\w+)/)[1];};
    const dep=f=>O+'/node_modules/.vite/deps/'+f+'?v='+vOf(f);
    const map={'three':dep('three.js'),'three/addons/loaders/GLTFLoader.js':dep('three_addons_loaders_GLTFLoader__js.js'),'three/addons/GLTFLoader.js':dep('three_addons_loaders_GLTFLoader__js.js')};
    const url={};
    for(const [name,code] of Object.entries(mods)){const fixed=code.replace(/(from\s*|import\s*\(\s*)(['"])([^'"]+)\2/g,(m,pre,q,spec)=>{if(map[spec])return pre+q+map[spec]+q;const rel=spec.replace(/^\.\//,'');if(url[rel])return pre+q+url[rel]+q;throw Error('unknown import '+spec);});
      url[name]=URL.createObjectURL(new Blob([fixed],{type:'text/javascript'}));}
    const bin=Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer;
    const m=await import(url['v5-hub.js']);
    await m.installV5({glb:bin,...(o.scapulaShift?{scapulaShift:true}:{}),...(o.headFlexDeg?{headFlexDeg:o.headFlexDeg}:{}),...(o.noShadow?{groundShadow:false}:{}),...(o.grip?{grip:o.grip}:{}),...(o.grip2?{grip2:o.grip2}:{}),...(o.hubGrasp?{hubGraspHands:o.hubGrasp}:{})});
    if(r2opt){const x=await import(url['v5r2-ext.js']);x.installR2(r2opt);}
    if(cfPatch){const c=await import(url['crotchfix-v5-r1.js']);c.applyCrotchFixV5({root:window.__v5.root,patch:cfPatch});}
  },{mods,glb,o,r2opt,cfPatch});
  res.setup=await page.evaluate(()=>window.__v5.info);
  let warm=null;
  for(const f of frames){fail(freeGiB()>=.5,'Low mem');const st=await stageAt(page,source,f/fps,warm);warm=st.x;
    const r=await page.evaluate(([t,BONES])=>{if(window.__v5r2)window.__v5r2.setTime(t);const d=window.__v5.pose();const png=window.__v5.render();const T=window.__toonT,V=window.__v5,v=flareInspector.viewer;v.scene.updateMatrixWorld(true);
      const J=window.__webxrWristJoin,drawn=new Map();if(J&&J.active)J.sample(()=>{v.scene.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){o.updateMatrixWorld(true);drawn.set(o,o.matrixWorld.clone());}});});
      const region=b=>{if(!b)return 'other';if(/Hand|WristBend/.test(b))return /^left/.test(b)?'handL':'handR';if(/Forearm/.test(b))return /^left/.test(b)?'forearmL':'forearmR';
        if(/UpperArm/.test(b))return /^left/.test(b)?'upperArmL':'upperArmR';if(/Foot/.test(b))return /^left/.test(b)?'footL':'footR';if(/Shin|Patella/.test(b))return /^left/.test(b)?'shinL':'shinR';
        if(/Thigh/.test(b))return /^left/.test(b)?'thighL':'thighR';if(/head|neck/.test(b))return 'head';if(/pelvis/.test(b))return 'pelvis';return 'torso';};
      const meshes=[];const _v=new T.Vector3();
      if(!BONES)v.scene.traverseVisible(o=>{if(!o.isMesh||o.userData.__outline||o.userData.__eye||o.isSprite)return;const g=o.geometry,P=g.attributes.position;if(!P||P.count<3)return;
        const inV5=(()=>{let p=o;while(p){if(p===V.root)return true;p=p.parent;}return false;})();
        const pos=new Array(P.count*3);let reg=null;
        if(o.isSkinnedMesh){o.skeleton.update();const si=g.attributes.skinIndex,sw=g.attributes.skinWeight;reg=new Array(P.count);
          for(let i=0;i<P.count;i++){o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);pos[3*i]=+_v.x.toFixed(5);pos[3*i+1]=+_v.y.toFixed(5);pos[3*i+2]=+_v.z.toFixed(5);
            let bw=-1,bi=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>bw){bw=w;bi=si.getComponent(i,k);}}reg[i]=region(o.skeleton.bones[bi]?.name);}}
        else{const mw=(V.hubGrasp&&V.hubGrasp.posedMatrix(o,V.bones))||drawn.get(o)||o.matrixWorld;for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(mw);pos[3*i]=+_v.x.toFixed(5);pos[3*i+1]=+_v.y.toFixed(5);pos[3*i+2]=+_v.z.toFixed(5);}}
        meshes.push({name:o.name,v5:inV5,skinned:!!o.isSkinnedMesh,pos,reg,index:g.index?Array.from(g.index.array):null});});
      const B={};for(const n of Object.keys(V.bones))B[n]=V.bones[n].matrixWorld.elements.map(x=>+x.toFixed(6));
      const H=v.motion.getMetrics().joints;
      return {posErr:d.posErr,meshes,B,H,png:BONES?null:png};},[f/fps,BONES]);
    if(PNG&&r.png){fs.mkdirSync(PNG,{recursive:true});fs.writeFileSync(path.join(PNG,`${id}_f${f}.png`),Buffer.from(r.png.split(',')[1],'base64'));}delete r.png;
    res.samples.push({f,...r});}
  res.pageErrors=report.pageErrors;
}finally{await scene.browser.close();}
fs.mkdirSync(path.dirname(path.resolve(outFile)),{recursive:true});fs.writeFileSync(outFile,JSON.stringify(res));
console.log(JSON.stringify({id,frames,meshes:res.samples[0]?.meshes.map(m=>m.name+':'+m.pos.length/3)}));
