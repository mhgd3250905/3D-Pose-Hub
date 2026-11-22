// [legacy-audit-r2, 2026-11-23] Rebuilt copy of tools/legacy-audit-r1/audit.mjs (the r2 working copy was lost with /tmp). Adds, per sample:
//   hand: {handL|handR: {region: {mm, depthMm, near, palmShare}}} hand-vs-body (other regions, own forearm excluded) within 80 mm; depthMm<0 =
//     hand vertices behind the body surface (signed along the nearest body vertex normal, nearest within 15 mm); near = hand verts within 15 mm.
//   prop: {propMesh: {handL, handR}} min hand-vertex -> prop-triangle distance (mm, triangle metric v3) for props within 400 mm of the hand;
//     propDepth: same keys, deepest signed distance behind the closest triangle (mm, <0 = inside).
//   hv: per hand palm normal / finger direction (world, from the V5 mesh) and the same axes carried by the distal forearm twist bone (palmFA/fingFA);
//   foot: per foot sole-based roll (deg, + = inversion: medial sole edge higher), toe (heel->fore sole centroid) direction;
//   J/Q gain the wrist-bend / forearm-twist bones.
//   --cf-compare: after the normal pass, applies crotchfix-v5-r2 (unchanged applier crotchfix-v5-r1.js) and re-measures every sample
//     -> cf2[] {f, crotch, diff{moveMm,...,lapIncMm,lapInc2mmN,lapMaxOffMm,lapMaxR2Mm}, jointDiffMm}.
// Legacy action accuracy audit r1 (2026-11-21, sandbox only). Measures one recipe on the V5 body exactly as tools/v5/render-masters-v5.mjs
// installs it (same modules / model / pose transfer as tools/flare2-moves-r3/check.mjs, from which the install block is copied), and dumps
// per sampled frame what tools/legacy-audit-r1/analyze.py needs. Writes nothing into the repository.
//   node tools/legacy-audit-r1/audit.mjs --recipe <recipe.json> --out <json> [--stride 8] [--frames 0,60] [--render 0,60 --png-dir d --size 300]
// Per sample: V5 bone world positions J + world quaternions Q (bind world rotations are identity, so Q is the rotation from bind),
// hub joints H, per-region lowest vertex (mm above the standing floor = mat top at mat.at.y, see check.mjs r3 note), floor contact cells
// (2 cm grid of body vertices within 15 mm of the floor), foot sole heel/fore lowest heights, crotch/groin mesh metrics, elbow twist.
// Views: --views as check.mjs ('front:0,0.15,1;side:1,0.15,0;top:0,1,0.001:0,0,-1'), camera aimed at the body centre.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadRecipe,openScene,stageAt,fail,freeGiB} from '../action-package-v3/recipe-scene.mjs';
import {loadTheme} from '../../drill-anim/lib/config.mjs';
const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),REPO=path.resolve(HERE,'../..');
const RT=path.join(REPO,'tools/v5/runtime');
const MODULES=['vendor/meshopt_decoder.module.js','wristfix-r2.js','toon-r6.js','v5-hub.js'];
const MODEL='model/coach-v3r3-wristfix.glb';
const EXT=path.join(REPO,'tools/flare2-moves-r3/v5/v5r2-ext.js');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const CFC=args.includes('--cf-compare');
const recipeFile=path.resolve(opt('--recipe')),stride=+opt('--stride',8),size=+opt('--size',300),outFile=opt('--out');
let renderFrames=(opt('--render','')||'').split(',').filter(Boolean).map(Number);const pngDir=opt('--png-dir'),renderFrac=(opt('--render-frac','')||'').split(',').filter(Boolean).map(Number);
// view = name:dir[:up[:bone,radiusM,dyM]] (4th part = close-up on that V5 bone, e.g. crotch 'cr:0,-0.3,1:0,1,0:pelvis,0.22,-0.08')
const views=(opt('--views','')||'').split(';').filter(Boolean).map(v=>{const [name,d,u,f]=v.split(':');const fo=f?f.split(','):null;return {name,dir:d.split(',').map(Number),up:u?u.split(',').map(Number):[0,1,0],focus:fo?{bone:fo[0],r:+fo[1],dy:+(fo[2]??0)}:null,pelvisFrame:/^p/.test(name)};});
const v5r2=s=>{const x=s.v5r2;if(x===undefined||x===null)return null;return {head:x.head??null,hands:x.hands??null,fps:30};};
const loaded=await loadRecipe(recipeFile);
const {prepared,source}=loaded,id=prepared.recipe.id,fps=30,N=Math.round(source.timeline.duration*fps);
if(renderFrac.length)renderFrames=[...new Set([...renderFrames,...renderFrac.map(x=>Math.min(N-1,Math.round(x*N/2)*2))])];
const report={pageErrors:[]};
const t0=Date.now();
const scene=await openScene(loaded,{size,theme:loadTheme(),report});const page=scene.page;const tl=m=>process.stderr.write(`[t+${((Date.now()-t0)/1000).toFixed(1)}s] ${m}\n`);tl('scene');
const res={id,recipe:path.relative(REPO,recipeFile),spec:prepared.recipe.spec,frames:N,duration:source.timeline.duration,stride,samples:[]};
try{
  const mods=Object.fromEntries(MODULES.map(m=>[m,fs.readFileSync(path.join(RT,m),'utf8')]));
  const r2opt=v5r2(source);if(r2opt)mods['v5r2-ext.js']=fs.readFileSync(EXT,'utf8');
  if(CFC)mods['crotchfix-v5-r1.js']=fs.readFileSync(path.join(RT,'crotchfix-v5-r1.js'),'utf8');
  const glb=fs.readFileSync(path.join(RT,MODEL)).toString('base64');
  const s=source,o={scapulaShift:s.v5?.scapulaShift===true,headFlexDeg:s.v5?.headFlexDeg||0,noShadow:s.v5?.groundShadow===false,grip:s.v5?.grip??null,hubGrasp:s.v5?.hubGraspHands??null};
  await page.evaluate(async ({mods,glb,o,r2opt})=>{
    const src=await (await fetch('/src/viewer.js')).text(),O=location.origin;
    // each optimized dep with its own ?v= hash as viewer.js imports it (check.mjs assumes one hash for all)
    const vOf=f=>{const m=src.match(new RegExp(f.replace(/\./g,'\\.')+'\\?v=(\\w+)'));return m?m[1]:src.match(/three\.js\?v=(\w+)/)[1];};
    const dep=f=>O+'/node_modules/.vite/deps/'+f+'?v='+vOf(f);
    const map={'three':dep('three.js'),'three/addons/loaders/GLTFLoader.js':dep('three_addons_loaders_GLTFLoader__js.js'),'three/addons/GLTFLoader.js':dep('three_addons_loaders_GLTFLoader__js.js')};
    const url={};
    for(const [name,code] of Object.entries(mods)){
      const fixed=code.replace(/(from\s*|import\s*\(\s*)(['"])([^'"]+)\2/g,(m,pre,q,spec)=>{if(map[spec])return pre+q+map[spec]+q;const rel=spec.replace(/^\.\//,'');if(url[rel])return pre+q+url[rel]+q;throw Error('unknown import '+spec);});
      url[name]=URL.createObjectURL(new Blob([fixed],{type:'text/javascript'}));
    }
    const bin=Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer;
    const m=await import(url['v5-hub.js']);
    await m.installV5({glb:bin,...(o.scapulaShift?{scapulaShift:true}:{}),...(o.headFlexDeg?{headFlexDeg:o.headFlexDeg}:{}),...(o.noShadow?{groundShadow:false}:{}),...(o.grip?{grip:o.grip}:{}),...(o.hubGrasp?{hubGraspHands:o.hubGrasp}:{})});
    if(r2opt){const x=await import(url['v5r2-ext.js']);x.installR2(r2opt);}
    if(url['crotchfix-v5-r1.js'])window.__cfMod=await import(url['crotchfix-v5-r1.js']);
  },{mods,glb,o,r2opt});
  res.crotchfixInfo=null;res.crotchfix='off';
  res.handCfg={recipe:prepared.recipe.hands??null,grip:s.v5?.grip?{side:s.v5.grip.side,dumbbell:!!s.v5.grip.dumbbell}:null,hubGrasp:s.v5?.hubGraspHands??null,v5r2:r2opt?.hands??null};
  tl('v5 installed');
  res.meshInfo=await page.evaluate(()=>{
    const T=window.__toonT,V=window.__v5;
    const region=b=>{if(!b)return 'other';if(/Hand|WristBend/.test(b))return /^left/.test(b)?'handL':'handR';if(/Forearm/.test(b))return /^left/.test(b)?'forearmL':'forearmR';
      if(/UpperArm/.test(b))return /^left/.test(b)?'upperArmL':'upperArmR';if(/Foot/.test(b))return /^left/.test(b)?'footL':'footR';if(/Shin|Patella/.test(b))return /^left/.test(b)?'shinL':'shinR';
      if(/Thigh/.test(b))return /^left/.test(b)?'thighL':'thighR';if(/head|neck/.test(b))return 'head';if(/pelvis/.test(b))return 'pelvis';return 'torso';};
    const meshes=[];V.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible!==false&&!o.userData.__outline&&!o.userData.__eye)meshes.push(o);});
    const _v=new T.Vector3();
    const per=meshes.map(o=>{const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.position.count,reg=new Array(n);
      for(let i=0;i<n;i++){let bw=-1,bi=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>bw){bw=w;bi=si.getComponent(i,k);}}reg[i]=region(o.skeleton.bones[bi]?.name);}return {o,reg,n};});
    // bind-pose world positions (bindMatrix) + bind normals
    const B=V.bones,pelvis0=new T.Vector3();
    // pelvis bind world position: from boneInverses
    {const o=per[0].o,sk=o.skeleton,i=sk.bones.indexOf(B.pelvis);pelvis0.setFromMatrixPosition(sk.boneInverses[i].clone().invert());}
    const hipY=(()=>{const o=per[0].o,sk=o.skeleton;const y=n=>new T.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(B[n])].clone().invert());return {L:y('leftThigh'),R:y('rightThigh')};})();
    const hy=(hipY.L.y+hipY.R.y)/2,hx=Math.abs(hipY.L.x-hipY.R.x)/2;
    // crotch / groin set: below hip-joint height by 0..14 cm (+3 cm above), |x| within 0.8 hip half-width of the midline
    const CR=[];
    for(const p of per){const g=p.o.geometry,P=g.attributes.position,Nn=g.attributes.normal,idx=g.index;
      const sel=new Map();
      for(let i=0;i<p.n;i++){_v.fromBufferAttribute(P,i).applyMatrix4(p.o.bindMatrix);
        if(_v.y<hy+0.03&&_v.y>hy-0.14&&Math.abs(_v.x-pelvis0.x)<0.8*hx){const nb=Nn?new T.Vector3().fromBufferAttribute(Nn,i).transformDirection(p.o.bindMatrix):new T.Vector3();
          sel.set(i,{i,b:_v.clone().sub(pelvis0),n:nb,nbr:new Set()});}}
      if(idx){const a=idx.array;for(let t=0;t<a.length;t+=3){const q=[a[t],a[t+1],a[t+2]];for(let u=0;u<3;u++){const s=sel.get(q[u]);if(s){s.nbr.add(q[(u+1)%3]);s.nbr.add(q[(u+2)%3]);}}}}
      CR.push({p,sel:[...sel.values()].map(s=>({...s,nbr:[...s.nbr]}))});}
    // regional bump (r2 of the crotch measure): global list of groin vertices + neighbours within 4 cm (bind); bump = displacement of a
    // vertex along its bind normal minus the mean displacement of its 4 cm neighbourhood (thigh-driven motion is smooth over 4 cm, a lump is not)
    const GV=[];for(const c of CR)for(const s of c.sel)GV.push({p:c.p,i:s.i,b:s.b,n:s.n});
    {const cell=new Map(),key=(x,y,z)=>Math.floor(x/0.04)+','+Math.floor(y/0.04)+','+Math.floor(z/0.04);
      GV.forEach((g,k)=>{const q=key(g.b.x,g.b.y,g.b.z);(cell.get(q)||cell.set(q,[]).get(q)).push(k);});
      for(const g of GV){const nb=[];const cx=Math.floor(g.b.x/0.04),cy=Math.floor(g.b.y/0.04),cz=Math.floor(g.b.z/0.04);
        for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const L=cell.get((cx+a)+','+(cy+b)+','+(cz+c));if(L)for(const k of L){const h=GV[k];if(h!==g&&h.b.distanceToSquared(g.b)<0.0016)nb.push(k);}}
        g.nb=nb.length>24?nb.filter((_,j)=>j%Math.ceil(nb.length/24)===0):nb;}}
    // foot soles in bind: lowest 8 mm of each foot region; heel = back third along z, fore = front third
    const SOLE={};
    for(const side of ['footL','footR']){const L=[];for(const p of per){const P=p.o.geometry.attributes.position;for(let i=0;i<p.n;i++)if(p.reg[i]===side){_v.fromBufferAttribute(P,i).applyMatrix4(p.o.bindMatrix);L.push({p,i,y:_v.y,z:_v.z});}}
      const ymin=Math.min(...L.map(q=>q.y)),sole=L.filter(q=>q.y<ymin+0.008),z0=Math.min(...sole.map(q=>q.z)),z1=Math.max(...sole.map(q=>q.z)),dz=z1-z0;
      SOLE[side]={heel:sole.filter(q=>q.z<z0+dz/3),fore:sole.filter(q=>q.z>z1-dz/3),lenMm:+(dz*1000).toFixed(0)};}
    // ---- r2: hand / foot precompute (bind). Global vertex list G = [{p,i,reg,bone,nb,b}] for hand contact; hands subsampled.
    const G=[];for(const p of per){const P=p.o.geometry.attributes.position,Nn=p.o.geometry.attributes.normal,si=p.o.geometry.attributes.skinIndex,sw=p.o.geometry.attributes.skinWeight;
      for(let i=0;i<p.n;i++){let bw=-1,bi=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>bw){bw=w;bi=si.getComponent(i,k);}}
        const nb=Nn?new T.Vector3().fromBufferAttribute(Nn,i).transformDirection(p.o.bindMatrix):new T.Vector3(0,1,0);
        _v.fromBufferAttribute(P,i).applyMatrix4(p.o.bindMatrix);G.push({p,i,reg:p.reg[i],bone:p.o.skeleton.bones[bi],nb,b:_v.clone()});}}
    const HAND={};
    for(const sd of ['L','R']){const bn=sd==='L'?'leftHand':'rightHand',hb=B[bn];const sk=per[0].o.skeleton;const w0=new T.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(hb)].clone().invert());
      const all=G.filter(g=>g.reg==='hand'+sd);const step=Math.max(1,Math.floor(all.length/900));const hv=all.filter((_,k)=>k%step===0);
      const dist=all.map(g=>g.b.distanceTo(w0)),thr=[...dist].sort((a,b)=>a-b)[Math.floor(dist.length*0.85)];
      const tip=new T.Vector3(),cen=new T.Vector3();let nt=0;all.forEach((g,k)=>{cen.add(g.b);if(dist[k]>=thr){tip.add(g.b);nt++;}});tip.multiplyScalar(1/nt);cen.multiplyScalar(1/all.length);
      const fing=tip.clone().sub(w0).normalize();
      let ax=new T.Vector3(0.3,1,0.2);for(let it=0;it<30;it++){const nx=new T.Vector3();for(const g of all){const n=g.nb.clone().addScaledVector(fing,-g.nb.dot(fing));nx.addScaledVector(n,n.dot(ax));}ax=nx.normalize();}
      ax.addScaledVector(fing,-ax.dot(fing)).normalize();
      const off=tip.clone().sub(cen);if(off.dot(ax)>0)ax.negate();   // palm side = opposite the fingertip lean (bind palm ~ -Y; checked vs r2 dumps abs-B, deltoids-A)
      HAND[sd]={bone:hb,hv,palmB:ax,fingB:fing,w0,nAll:all.length};}
    const FOOT={};
    for(const side of ['footL','footR']){const S=SOLE[side];const pts=[...S.heel,...S.fore];const pb=q=>{const P=q.p.o.geometry.attributes.position;return new T.Vector3().fromBufferAttribute(P,q.i).applyMatrix4(q.p.o.bindMatrix);};
      const xs=pts.map(q=>pb(q).x),xm=xs.reduce((a,b)=>a+b,0)/xs.length;const medialIsNeg=side==='footL';
      FOOT[side]={med:pts.filter((q,k)=>medialIsNeg?xs[k]<xm-0.01:xs[k]>xm+0.01),lat:pts.filter((q,k)=>medialIsNeg?xs[k]>xm+0.01:xs[k]<xm-0.01),heel:S.heel,fore:S.fore};}
    const PROPS=[];flareInspector.viewer.scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;let a=o,nm=[],isProp=false,vis=true;while(a){nm.push(a.name||a.type);if(/^prop_/.test(a.name||''))isProp=true;if(a.visible===false)vis=false;a=a.parent;}
      // fixed hand-attached equipment drawn outside prop_* groups (webxr-wrist-join dumbbell shaft/plates, fixed band handles): tagged as dumbbell / dHandle
      const fx=/^wrist_join_\w+_(shaft|plate)/.test(o.name)?'prop_dumbbell(fixed)':/^fixed_band_handle_/.test(o.name)?'prop_dHandle(fixed)':null;
      if(fx&&vis&&o.geometry?.attributes?.position){PROPS.push({o,key:o.name+'<'+fx});return;}
      if(isProp&&vis&&o.geometry?.attributes?.position)PROPS.push({o,key:nm.slice(0,3).join('<')});});
    window.__la={per,CR,SOLE,region,GV,G,HAND,FOOT,PROPS};
    window.__laInfo={handVerts:{L:HAND.L.nAll,R:HAND.R.nAll},palmB:{L:HAND.L.palmB.toArray(),R:HAND.R.palmB.toArray()},fingB:{L:HAND.L.fingB.toArray(),R:HAND.R.fingB.toArray()},props:PROPS.map(q=>q.key),footN:{L:[FOOT.footL.med.length,FOOT.footL.lat.length],R:[FOOT.footR.med.length,FOOT.footR.lat.length]}};
    return {...{},meshes:meshes.map(o=>({name:o.name,verts:o.geometry.attributes.position.count})),crotchVerts:CR.reduce((a,c)=>a+c.sel.length,0),hipY:hy,hipHalfW:hx,
      soleLenMm:{L:SOLE.footL.lenMm,R:SOLE.footR.lenMm},soleN:{heelL:SOLE.footL.heel.length,foreL:SOLE.footL.fore.length}};
  });
  await page.evaluate(()=>{
    const T=window.__toonT,V=window.__v5,{per,CR,SOLE,GV}=window.__la,_v=new T.Vector3();
    window.__laMeasure=(floorY,light)=>{
      const minY={},cells=new Map();
      for(const {o,reg,n} of per){o.skeleton.update();for(let i=0;i<n;i++){o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);const r=reg[i];
        if(minY[r]===undefined||_v.y<minY[r])minY[r]=_v.y;
        if(_v.y<floorY+0.015){const k=Math.round(_v.x/0.02)+','+Math.round(_v.z/0.02);const c=cells.get(k);if(!c||_v.y<c[1])cells.set(k,[+_v.x.toFixed(3),_v.y,+_v.z.toFixed(3),r]);}}}
      for(const k in minY)minY[k]=+((minY[k]-floorY)*1000).toFixed(1);
      const contact=[...cells.values()].map(c=>[c[0],c[2],+((c[1]-floorY)*1000).toFixed(1),c[3]]);
      const sole={};for(const side in SOLE)for(const part of ['heel','fore']){let mn=1e9;for(const q of SOLE[side][part]){q.p.o.getVertexPosition(q.i,_v);_v.applyMatrix4(q.p.o.matrixWorld);mn=Math.min(mn,_v.y);}sole[side+'_'+part]=+((mn-floorY)*1000).toFixed(1);}
      // crotch: displacement of each groin vertex in the pelvis frame vs its bind position; outward = along bind normal; spike =
      // |disp - mean neighbour disp| (local bump, mm)
      const Pw=V.bones.pelvis.matrixWorld,inv=Pw.clone().invert();let out={maxOut:-1e9,maxSpike:0,maxDisp:0,atOut:null,atSpike:null};
      for(const {p,sel} of CR){const D=new Map();for(const s of sel){p.o.getVertexPosition(s.i,_v);_v.applyMatrix4(p.o.matrixWorld).applyMatrix4(inv);D.set(s.i,_v.clone().sub(s.b));}
        for(const s of sel){const d=D.get(s.i),o2=d.dot(s.n);const dm=d.length();if(dm>out.maxDisp)out.maxDisp=dm;
          if(o2>out.maxOut){out.maxOut=o2;out.atOut=s.b.toArray().map(x=>+x.toFixed(3));}
          const nb=s.nbr.filter(j=>D.has(j));if(nb.length>=3){const m=new T.Vector3();for(const j of nb)m.add(D.get(j));m.multiplyScalar(1/nb.length);const sp=d.clone().sub(m).length();if(sp>out.maxSpike){out.maxSpike=sp;out.atSpike=s.b.toArray().map(x=>+x.toFixed(3));}}}}
      // midline crotch (bind |x| < 2 cm): front (bind z > 0) forward / downward displacement in the pelvis frame, back likewise (mm)
      let mf={fwd:-1e9,down:-1e9,lat:0,atF:null},mb={back:-1e9,down:-1e9};
      for(const {p,sel} of CR)for(const s of sel){if(Math.abs(s.b.x)>0.02)continue;p.o.getVertexPosition(s.i,_v);_v.applyMatrix4(p.o.matrixWorld).applyMatrix4(inv);const d=_v.clone().sub(s.b);
        if(s.b.z>0){if(d.z>mf.fwd){mf.fwd=d.z;mf.atF=s.b.toArray().map(x=>+x.toFixed(3));}mf.down=Math.max(mf.down,-d.y);mf.lat=Math.max(mf.lat,Math.abs(d.x));}
        else{mb.back=Math.max(mb.back,-d.z);mb.down=Math.max(mb.down,-d.y);}}
      out.mid={fwdMm:+(mf.fwd*1000).toFixed(1),downMm:+(mf.down*1000).toFixed(1),latMm:+(mf.lat*1000).toFixed(1),atF:mf.atF,backMm:+(mb.back*1000).toFixed(1),backDownMm:+(mb.down*1000).toFixed(1)};
      let bump={mm:-1e9,at:null,n:null};{const D=GV.map(g=>{g.p.o.getVertexPosition(g.i,_v);_v.applyMatrix4(g.p.o.matrixWorld).applyMatrix4(inv);return _v.clone().sub(g.b);});
        GV.forEach((g,k)=>{if(g.nb.length<6)return;const m=new T.Vector3();for(const j of g.nb)m.add(D[j]);m.multiplyScalar(1/g.nb.length);const v=D[k].clone().sub(m).dot(g.n);
          if(v>bump.mm){bump.mm=v;bump.at=g.b.toArray().map(x=>+x.toFixed(3));bump.n=g.n.toArray().map(x=>+x.toFixed(2));}});}
      out.bump={mm:+(bump.mm*1000).toFixed(1),at:bump.at,n:bump.n};
      const crotch={bump:out.bump,mid:out.mid,outMm:+(out.maxOut*1000).toFixed(1),spikeMm:+(out.maxSpike*1000).toFixed(1),dispMm:+(out.maxDisp*1000).toFixed(1),atOut:out.atOut,atSpike:out.atSpike};
      if(light){const B=V.bones,J={};for(const n of ['pelvis','leftThigh','rightThigh','leftShin','rightShin','leftFoot','rightFoot','spineLower'])J[n]=B[n].getWorldPosition(new T.Vector3()).toArray();return {crotch,J};}
      // ---- r2 hand-body contact / hand-prop / hand frame / foot sole frame
      const {G,HAND,FOOT,PROPS}=window.__la;const W=new Float32Array(G.length*3);
      for(let j=0;j<G.length;j++){const g=G[j];g.p.o.getVertexPosition(g.i,_v);_v.applyMatrix4(g.p.o.matrixWorld);W[3*j]=_v.x;W[3*j+1]=_v.y;W[3*j+2]=_v.z;}
      if(!window.__laGi){window.__laGi=new Map();G.forEach((g,j)=>window.__laGi.set(g,j));}const gi=window.__laGi;
      const hand={},hv={},prop={},propDepth={};const n_=new T.Vector3(),hp=new T.Vector3(),bp=new T.Vector3();
      for(const sd of ['L','R']){const H_=HAND[sd],own=['hand'+sd,'forearm'+sd];
        const HP=H_.hv.map(g=>{const j=gi.get(g);return new T.Vector3(W[3*j],W[3*j+1],W[3*j+2]);});
        const bb=new T.Box3().setFromPoints(HP);bb.expandByScalar(0.08);
        const cand=[];for(let j=0;j<G.length;j+=2){if(own.includes(G[j].reg))continue;bp.set(W[3*j],W[3*j+1],W[3*j+2]);if(bb.containsPoint(bp))cand.push(j);}
        const R={};const qb=new Map();
        for(let a=0;a<HP.length;a++){const h=HP[a];const best={};
          for(const j of cand){const dx=W[3*j]-h.x,dy=W[3*j+1]-h.y,dz=W[3*j+2]-h.z,d2=dx*dx+dy*dy+dz*dz;if(d2>0.0064)continue;const r=G[j].reg;if(!best[r]||d2<best[r][0])best[r]=[d2,j];}
          for(const r in best){const d=Math.sqrt(best[r][0]),j=best[r][1];const e=R[r]||(R[r]={mm:1e9,depth:0,near:0,palm:0});if(d<e.mm)e.mm=d;
            if(d<0.015){e.near++;if(H_.hv[a].nb.dot(H_.palmB)>0.3)e.palm++;const g=G[j];if(!qb.has(g.bone))qb.set(g.bone,g.bone.getWorldQuaternion(new T.Quaternion()));n_.copy(g.nb).applyQuaternion(qb.get(g.bone));
              const sgn=(h.x-W[3*j])*n_.x+(h.y-W[3*j+1])*n_.y+(h.z-W[3*j+2])*n_.z;if(sgn<e.depth)e.depth=sgn;}}}
        hand['hand'+sd]={};for(const r in R){const e=R[r];hand['hand'+sd][r]={mm:+(e.mm*1000).toFixed(1),depthMm:+(e.depth*1000).toFixed(1),near:e.near,palmShare:e.near?+(e.palm/e.near).toFixed(2):null};}
        const hq=H_.bone.getWorldQuaternion(new T.Quaternion());const fa=V.bones[sd==='L'?'leftForearmTwist6':'rightForearmTwist6']||V.bones[sd==='L'?'leftForearm':'rightForearm'];const fq=fa.getWorldQuaternion(new T.Quaternion());
        hv['hand'+sd]={palm:H_.palmB.clone().applyQuaternion(hq).toArray().map(x=>+x.toFixed(4)),fing:H_.fingB.clone().applyQuaternion(hq).toArray().map(x=>+x.toFixed(4)),palmFA:H_.palmB.clone().applyQuaternion(fq).toArray().map(x=>+x.toFixed(4)),fingFA:H_.fingB.clone().applyQuaternion(fq).toArray().map(x=>+x.toFixed(4))};
        const sub=HP.filter((_,k)=>k%Math.max(1,Math.floor(HP.length/150))===0);const hb2=new T.Box3().setFromPoints(HP);const hc=hb2.getCenter(new T.Vector3()),hr=hb2.getSize(new T.Vector3()).length()/2;
        const tri=new T.Triangle(),cp=new T.Vector3(),tn=new T.Vector3(),A=new T.Vector3(),Bv=new T.Vector3(),C=new T.Vector3();
        for(const {o,key} of PROPS){o.updateMatrixWorld();const pbox=new T.Box3().setFromObject(o);if(pbox.distanceToPoint(hc)-hr>0.4)continue;
          const g=o.geometry,P=g.attributes.position,ix=g.index,nt=(ix?ix.count:P.count)/3;let mn=1e9,dep=0;
          for(let t=0;t<nt;t++){const i0=ix?ix.getX(3*t):3*t,i1=ix?ix.getX(3*t+1):3*t+1,i2=ix?ix.getX(3*t+2):3*t+2;
            A.fromBufferAttribute(P,i0).applyMatrix4(o.matrixWorld);Bv.fromBufferAttribute(P,i1).applyMatrix4(o.matrixWorld);C.fromBufferAttribute(P,i2).applyMatrix4(o.matrixWorld);tri.set(A,Bv,C);tri.getNormal(tn);
            for(const h of sub){tri.closestPointToPoint(h,cp);const d=cp.distanceTo(h);if(d<mn)mn=d;if(d<0.02&&hp.copy(h).sub(cp).dot(tn)<0&&-d<dep)dep=-d;}}
          const kk=prop[key]||(prop[key]={});const v=+(mn*1000).toFixed(1);kk['hand'+sd]=Math.min(kk['hand'+sd]??1e9,v);if(dep<0){const dd=propDepth[key]||(propDepth[key]={});dd['hand'+sd]=Math.min(dd['hand'+sd]??0,+(dep*1000).toFixed(1));}}
      }
      const foot={};for(const side of ['footL','footR']){const F=FOOT[side];const cen=L=>{const c=new T.Vector3();for(const q of L){q.p.o.getVertexPosition(q.i,_v);_v.applyMatrix4(q.p.o.matrixWorld);c.add(_v);}return c.multiplyScalar(1/Math.max(1,L.length));};
        const m=cen(F.med),l=cen(F.lat),h=cen(F.heel),f=cen(F.fore);const lat=m.clone().sub(l),lg=f.clone().sub(h);
        foot[side]={rollDeg:+(Math.asin(Math.max(-1,Math.min(1,lat.y/lat.length())))*180/Math.PI).toFixed(1),toe:lg.normalize().toArray().map(x=>+x.toFixed(4)),heel:h.toArray().map(x=>+x.toFixed(4)),fore:f.toArray().map(x=>+x.toFixed(4))};}
      const B=V.bones,J={},Q={};
      for(const n of ['pelvis','spineLower','spineUpper','torso','neck','head','leftScapula','rightScapula','leftUpperArm','leftForearm','leftHand','rightUpperArm','rightForearm','rightHand','leftThigh','leftShin','leftFoot','rightThigh','rightShin','rightFoot','leftWristBend2','rightWristBend2','leftForearmTwist6','rightForearmTwist6']){if(!B[n])continue;
        J[n]=B[n].getWorldPosition(new T.Vector3()).toArray().map(x=>+x.toFixed(4));Q[n]=B[n].getWorldQuaternion(new T.Quaternion()).toArray().map(x=>+x.toFixed(5));}
      return {minY,contact,sole,crotch,J,Q,hand,prop,propDepth,hv,foot};
    };
  });
  await page.evaluate(()=>{const T=window.__toonT,V=window.__v5,{CR,GV}=window.__la,_v=new T.Vector3();
    window.__cfSnap=()=>{const inv=V.bones.pelvis.matrixWorld.clone().invert();const pos=new Float32Array(GV.length*3);GV.forEach((g,k)=>{g.p.o.getVertexPosition(g.i,_v);_v.applyMatrix4(g.p.o.matrixWorld).applyMatrix4(inv);pos[3*k]=_v.x;pos[3*k+1]=_v.y;pos[3*k+2]=_v.z;});
      const lap=[];for(const {p,sel} of CR){const P=new Map();const get=i=>{if(!P.has(i)){p.o.getVertexPosition(i,_v);P.set(i,_v.clone().applyMatrix4(p.o.matrixWorld).applyMatrix4(inv));}return P.get(i);};
        for(const s of sel){if(s.nbr.length<3){lap.push(0);continue;}const m=new T.Vector3();for(const j of s.nbr)m.add(get(j));m.multiplyScalar(1/s.nbr.length);lap.push(get(s.i).distanceTo(m));}}
      return {pos,lap:Float32Array.from(lap)};};
    window.__cfOff={};});
  res.laInfo=await page.evaluate(()=>window.__laInfo);
  tl('precompute done');
  const props=source.props??[];
  const floorMats=props.filter(p=>p.type==='mat'&&!p.block);
  const matTop=floorMats.length?Math.max(...floorMats.map(p=>(p.at?.[1]??0))):0;
  res.floorY=matTop;res.props=props.map(p=>p.type==='mat'&&p.block?'block':p.type);
  const want=new Set(renderFrames);let warm=null;
  const only=opt('--frames');const frames=[];if(only)frames.push(...only.split(',').map(Number));else for(let f=0;f<N;f+=stride)frames.push(f);for(const f of renderFrames)if(!frames.includes(f))frames.push(f);frames.sort((a,b)=>a-b);
  if(pngDir)fs.mkdirSync(pngDir,{recursive:true});
  for(const f of frames){
    fail(freeGiB()>=.5,'Low free memory');
    const st=await stageAt(page,source,f/fps,warm);warm=st.x;
    const r=await page.evaluate(([fl,t,render,cfc,f])=>{window.__camPos=flareInspector.viewer.camera.position.clone();if(window.__v5r2)window.__v5r2.setTime(t);const d=window.__v5.pose();const m=window.__laMeasure(fl);if(cfc)window.__cfOff[f]={...window.__cfSnap(),J:window.__laMeasure(fl,true).J};const url=render?window.__v5.render():null;m.cam=window.__camPos.toArray().map(x=>+x.toFixed(3));return {d:{posErr:d.posErr,ang:d.angV5},m,url};},[matTop,f/fps,want.has(f),CFC,f]);
    if(r.url&&pngDir)fs.writeFileSync(path.join(pngDir,`${String(f).padStart(4,'0')}-cam.png`),Buffer.from(r.url.split(',')[1],'base64'));
    if(want.has(f)&&pngDir)for(const vw of views){
      const url=await page.evaluate(([d,up,fc,pf])=>{const T=window.__toonT,V=window.__v5,c=flareInspector.viewer.camera;const P=[];
        for(const n of ['pelvis','torso','head','leftHand','rightHand','leftFoot','rightFoot','leftShin','rightShin','leftForearm','rightForearm'])P.push(V.bones[n].getWorldPosition(new T.Vector3()));
        const box=new T.Box3().setFromPoints(P);let cen=box.getCenter(new T.Vector3()),rad=box.getSize(new T.Vector3()).length()/2+0.22;
        if(fc){cen=V.bones[fc.bone].getWorldPosition(new T.Vector3());cen.y+=fc.dy;rad=fc.r;}
        const dir=(d[0]||d[1]||d[2])?new T.Vector3(...d).normalize():new T.Vector3(0,0,1),dist=rad/Math.tan(c.fov*Math.PI/360);const uu=new T.Vector3(...up);
        if(pf){const q=V.bones.pelvis.getWorldQuaternion(new T.Quaternion());let fz=new T.Vector3(0,0,1).applyQuaternion(q);fz.y=0;if(fz.length()<0.3){fz=new T.Vector3(0,1,0).applyQuaternion(q);fz.y=0;}fz.normalize();const yaw=Math.atan2(fz.x,fz.z);dir.applyAxisAngle(new T.Vector3(0,1,0),yaw);}
        if(d[0]===0&&d[1]===0&&d[2]===0){dir.copy(window.__camPos).sub(cen).normalize();}
        c.up.copy(uu);c.position.copy(cen).addScaledVector(dir,dist);c.lookAt(cen);c.updateMatrixWorld();const u=V.render();c.up.set(0,1,0);return u;},[vw.dir,vw.up,vw.focus,vw.pelvisFrame]);
      fs.writeFileSync(path.join(pngDir,`${String(f).padStart(4,'0')}-${vw.name}.png`),Buffer.from(url.split(',')[1],'base64'));
    }
    const H={};for(const n of ['leftKnee','rightKnee','leftAnkle','rightAnkle','leftToe','rightToe','leftHip','rightHip','leftWrist','rightWrist','leftPalm','rightPalm','pelvis','head'])H[n]=st.joints[n];
    res.samples.push({f,t:+(f/fps).toFixed(3),warn:st.warn?.length??0,posErr:r.d.posErr,ang:r.d.ang,H,...r.m});
  }
  if(CFC){
    const cfPatch=JSON.parse(fs.readFileSync(path.join(RT,'model/crotchfix-v5-r2.weights.json'),'utf8'));
    res.cfApplied=await page.evaluate(patch=>window.__cfMod.applyCrotchFixV5({root:window.__v5.root,patch}),cfPatch);tl('cf r2 applied');
    res.cf2=[];warm=null;
    for(const f of frames){const st=await stageAt(page,source,f/fps,warm);warm=st.x;
      res.cf2.push(await page.evaluate(([fl,t,f])=>{if(window.__v5r2)window.__v5r2.setTime(t);window.__v5.pose();const m=window.__laMeasure(fl,true),a=window.__cfOff[f],b=window.__cfSnap();
        let mv=0,mvAt=null;for(let k=0;k<a.pos.length;k+=3){const d=Math.hypot(a.pos[k]-b.pos[k],a.pos[k+1]-b.pos[k+1],a.pos[k+2]-b.pos[k+2]);if(d>mv){mv=d;mvAt=[b.pos[k],b.pos[k+1],b.pos[k+2]].map(x=>+x.toFixed(3));}}
        let inc=-1e9,incAt=null,n2=0,mo=0,mr=0;for(let k=0;k<a.lap.length;k++){const di=b.lap[k]-a.lap[k];if(di>inc){inc=di;incAt=k;}if(di>0.002)n2++;mo=Math.max(mo,a.lap[k]);mr=Math.max(mr,b.lap[k]);}
        let jd=0;for(const n in a.J){const p=a.J[n],q=m.J[n];jd=Math.max(jd,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));}
        return {f,crotch:m.crotch,diff:{moveMm:+(mv*1000).toFixed(1),moveAt:mvAt,lapIncMm:+(inc*1000).toFixed(2),lapIncAt:incAt,lapInc2mmN:n2,lapMaxOffMm:+(mo*1000).toFixed(2),lapMaxR2Mm:+(mr*1000).toFixed(2)},jointDiffMm:+(jd*1000).toFixed(1)};},[matTop,f/fps,f]));}
    tl('cf compare done');
  }
  res.pageErrors=report.pageErrors;res.seconds=+((Date.now()-t0)/1000).toFixed(1);
}finally{await scene.browser.close();}
if(outFile){fs.mkdirSync(path.dirname(path.resolve(outFile)),{recursive:true});fs.writeFileSync(outFile,JSON.stringify(res));}
console.log(JSON.stringify({id,frames:res.samples.length,seconds:res.seconds,meshInfo:res.meshInfo}));
