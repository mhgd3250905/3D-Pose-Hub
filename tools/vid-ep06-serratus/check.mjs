// vid-ep06-serratus (2026-12-07): copy of tools/fitness-r14-qua/check.mjs (plan = this directory actions.json), unchanged otherwise.
// fitness-b12-hark (2026-12-04): copy of tools/fitness-b9-hark/check.mjs, unchanged otherwise.
// fitness-b9-hark (2026-12-04): copy of tools/fitness-b8-hark/check.mjs (from b7) (plan = this directory), unchanged otherwise.
// fitness-b7-hark (2026-12-04): copy of tools/fitness-b6-hark/check.mjs (plan = this directory), unchanged otherwise.
// fitness-b5-hark (2026-12-04): copy of tools/fitness-b4-hark/check.mjs; adds v5.grip2 (second hand's grip, as render-masters-v5r2.mjs) and a
// second spec-dumbbell grip check (db2, the dumbbell attached to the grip2 hand), and passes spec v5.segmentedSpine to installV5.
// fitness-b4-hark (2026-12-04): copy of tools/fitness-b3-hark/check.mjs; adds a prop-dumbbell grip check (spec dumbbell vs the v5.grip channel) and an optional
// proximal cut on mesh-clip pairs (A@0.3:B = only A vertices past 30 % of its bone).
// fitness-b3-hark (2026-12-04): copy of tools/fitness-b2-hark/check.mjs; adds a trunk mesh-clip target (AX.torso) for the side-plank reach-through.
// fitness-b2-hark (2026-12-04): copy of tools/neck-relief-r1/check.mjs; plan (actions.json) and V5 extension are the ones in this directory.
// neck-relief r1 (2026-12-01): copy of tools/flare2-moves-r3/check.mjs; plan and V5 extension are the ones in this directory (HERE).
// Flare 2.0 moves r3 batch 2a (2026-11-21): copy of tools/flare2-moves-r2/check.mjs (plan = tools/flare2-moves-r3/actions.json, V5 extension =
// tools/flare2-moves-r3/v5/v5r2-ext.js, an unchanged copy of the r2 one). Nothing else differs.
// Flare 2.0 new moves r1 (2026-11-20): copy of tools/thomas-sup/check.mjs (plan = tools/flare2-moves/actions.json) plus per-region
// clearance to box props (chair seats, blocks: __props.list userData.qaPrims boxes / machine boxes) and wall faces ('fm' per sample).
// Original header (Thomas supplement r1, 2026-11-19): sandbox self-check + low-res V5 preview stills for one recipe. Not a production renderer.
//   node tools/thomas-sup/check.mjs --recipe <recipe.json> [--stride 3 | --frames 0,60]  [--mesh-clip forearmR:thighR,...] [--gap forearmR:thighR:up,handL:handR] [--render 0,60,120] [--views name:dir[:up];...] [--size 360] [--png-dir <dir>] [--out <json>]
// One browser: the hub recipe scene (stageAt: applyAt + props + fixed recipe camera, as tools/v5/render-masters-v5.mjs) with the
// V5 model installed exactly as render-masters-v5.mjs does (same modules, same pose transfer). Every <stride>-th frame is solved and
// measured on the V5 body that the render machine will draw:
//   - elbow / knee angles (V5 bones, degrees);
//   - contact drift: world position of each V5 hand / foot bone over the time windows the action's check plan says are planted (mm);
//   - floor: lowest skinned V5 vertex per region (hand, forearm, foot, shin, knee, pelvis/torso, head) relative to the floor the body
//     stands on (mat top when the recipe has a mat, else y=0), in mm (< -2 mm = through the floor, drill-anim/lib/qa.py FLOOR_TOL);
//   - props: lowest signed distance of V5 body vertices (hands excluded) to the props' QA capsules (dip bars) / the pull-up bar tube;
//   - self-clip: capsule hulls on the V5 joints with drill-anim/lib/qa.py radii (adjacent and allowed pairs skipped), overlap in mm.
// Stills in --render are rendered at --size (<= 480) into --png-dir as <frame>.png. Nothing here writes into the repository.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadRecipe,openScene,stageAt,fail,freeGiB} from '../action-package-v3/recipe-scene.mjs';
import {loadTheme} from '../../drill-anim/lib/config.mjs';

const SELF=fileURLToPath(import.meta.url),HERE=path.dirname(SELF),REPO=path.resolve(HERE,'../..');
const RT=path.join(REPO,'tools/v5/runtime');
const MODULES=['vendor/meshopt_decoder.module.js','wristfix-r2.js','toon-r6.js','v5-hub.js'];
// flare2 r2 (2026-11-21): opt-in V5 extension (spec v5r2: per-frame head rotation + finger poses), tools/flare2-moves-r3/v5/v5r2-ext.js
const EXT=path.join(HERE,'v5/v5r2-ext.js');
const v5r2=s=>{const x=s.v5r2;if(x===undefined||x===null)return null;if(typeof x!=='object'||(x.fps??30)!==30)throw Error('bad v5r2 (fps 30)');return {head:x.head??null,hands:x.hands??null,fps:30};};
const MODEL='model/coach-v3r3-wristfix.glb';
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const recipeFile=path.resolve(opt('--recipe')),stride=+opt('--stride',3),size=+opt('--size',360);
fail(size>=128&&size<=480,'preview size must be 128..480');
const renderFrames=(opt('--render','')||'').split(',').filter(Boolean).map(Number);
const pngDir=opt('--png-dir');
// --mesh-clip 'forearmR:thighR,thighR:forearmR' = mesh-level self-clip pairs (A inside B), regions as in __tsMeasure
const meshPairs=(opt('--mesh-clip','')||'').split(',').filter(Boolean).map(p=>p.split(':'));
// --gap 'forearmR:thighR:up,handL:handR' = surface gap of region A over region B (r4, 2026-11-19; see __tsGap)
let gapPairs=(opt('--gap','')||'').split(',').filter(Boolean).map(p=>p.split(':'));const outFile=opt('--out');
// --views 'side:0,0.1,1;front:-1,0.15,0;top:0,1,0.001:-1,0,0' = name:dir[:up] (world; camera looks at the body centre from dir)
// r3 (2026-11-19): optional 4th part 'bone,radiusM' = close-up on that V5 bone (a hub grasp fist: on the fist's centre), e.g. 'hr:1,0.2,0.3:0,1,0:rightHand,0.1'
const views=(opt('--views','')||'').split(';').filter(Boolean).map(v=>{const [name,d,u,f]=v.split(':');const fo=f?f.split(','):null;return {name,dir:d.split(',').map(Number),up:u?u.split(',').map(Number):[0,1,0],...(fo?{focus:{bone:fo[0],r:+(fo[1]??0.12)}}:{})};});
// V5 opt-in head flexion (spec v5.headFlexDeg), same rule as tools/v5/render-masters-v5.mjs
const v5HeadFlex=s=>{const d=s.v5?.headFlexDeg;if(d===undefined||d===0)return 0;if(!(Number.isFinite(d)&&Math.abs(d)<=30))throw Error('bad v5.headFlexDeg (|deg| <= 30)');return d;};
// V5 opt-in grip (spec v5.grip = { side, dumbbell, ... }), same rule as tools/v5/render-masters-v5.mjs
const v5Grip2=s=>{const g=s.v5?.grip2;if(g===undefined||g===null)return null;if(typeof g!=='object'||!['left','right'].includes(g.side))throw Error('bad v5.grip2 ({side:left|right,...})');return g;};
const v5Grip=s=>{const g=s.v5?.grip;if(g===undefined||g===null)return null;if(typeof g!=='object'||!['left','right'].includes(g.side))throw Error('bad v5.grip ({side:left|right,...})');return g;};
// Hub grasp hands (spec v5.hubGraspHands = ['left'|'right',...], opt-in per action; Thomas supplement r3 2026-11-19): the hub's accepted fixed
// grasp fist (recipe hands bar-grasp / dumbbell-grasp / fixed-grasp) drawn in the V5 look instead of the V5 open hand on those sides,
// see tools/v5/runtime/v5-hub.js header. Every action without that spec field installs V5 exactly as before.
const v5HubGrasp=s=>{const h=s.v5?.hubGraspHands;if(h===undefined||h===null)return null;if(!Array.isArray(h)||!h.length||h.some(x=>!['left','right'].includes(x))||new Set(h).size!==h.length)throw Error('bad v5.hubGraspHands ([left|right,...])');return h;};
const HUBPINCH=fs.readFileSync(path.join(REPO,'tools/pose-fix-1108/elbow-pinch-metric.js'),'utf8').replace(/^\/\/.*\n/,'');
const PLAN=JSON.parse(fs.readFileSync(path.join(HERE,'actions.json'),'utf8'));
// flare2 r2: actions.json "clash" = [handA, handB] -> per sample hand-vs-hand penetration (v5r2-ext clash), summary clashWorst

const loaded=await loadRecipe(recipeFile);
const {prepared,source}=loaded,id=prepared.recipe.id,fps=30,N=Math.round(source.timeline.duration*fps);
const plan=PLAN.actions.find(a=>a.id===id)??{checks:{}};
if(!gapPairs.length&&plan.gap)gapPairs=plan.gap.split(',').map(p=>p.split(':'));
const clashPair=plan.clash??null;   // actions.json "gap" = default --gap
const report={pageErrors:[]};
const scene=await openScene(loaded,{size,theme:loadTheme(),report});const page=scene.page;
const res={id,recipe:path.relative(REPO,recipeFile),spec:prepared.recipe.spec,frames:N,stride,size,samples:[]};
try{
  const mods=Object.fromEntries(MODULES.map(m=>[m,fs.readFileSync(path.join(RT,m),'utf8')]));
  const r2opt=v5r2(source);if(r2opt)mods['v5r2-ext.js']=fs.readFileSync(EXT,'utf8');
  const glb=fs.readFileSync(path.join(RT,MODEL)).toString('base64');
  res.v5r2=await page.evaluate(async ({mods,glb,scapulaShift,headFlexDeg,noShadow,grip,grip2,hubGrasp,r2opt,spine})=>{
    const src=await (await fetch('/src/viewer.js')).text(),v=src.match(/three\.js\?v=(\w+)/)[1],O=location.origin;
    // b6: Vite 7 gives each optimized dep its own ?v= hash; take GLTFLoader's from a module that imports it (fallback: three's)
    const gsrc=await (await fetch('/src/muscle-sync.js')).text(),gv=(gsrc.match(/GLTFLoader__js\.js\?v=(\w+)/)||[0,v])[1];
    const map={'three':O+'/node_modules/.vite/deps/three.js?v='+v,'three/addons/loaders/GLTFLoader.js':O+'/node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js?v='+gv,
      'three/addons/GLTFLoader.js':O+'/node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js?v='+gv};
    const url={};
    for(const [name,code] of Object.entries(mods)){
      const fixed=code.replace(/(from\s*|import\s*\(\s*)(['"])([^'"]+)\2/g,(m,pre,q,spec)=>{if(map[spec])return pre+q+map[spec]+q;const rel=spec.replace(/^\.\//,'');if(url[rel])return pre+q+url[rel]+q;throw Error('unknown import '+spec);});
      url[name]=URL.createObjectURL(new Blob([fixed],{type:'text/javascript'}));
    }
    const bin=Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer;
    const m=await import(url['v5-hub.js']);await m.installV5(scapulaShift||headFlexDeg||noShadow||grip||hubGrasp?{glb:bin,...(scapulaShift?{scapulaShift}:{}),...(headFlexDeg?{headFlexDeg}:{}),...(noShadow?{groundShadow:false}:{}),...(grip?{grip}:{}),...(grip2?{grip2}:{}),...(hubGrasp?{hubGraspHands:hubGrasp}:{}),...(spine||{})}:{glb:bin,...(spine||{})});
    if(r2opt){const x=await import(url['v5r2-ext.js']);return x.installR2(r2opt);}return null;
  },{mods,glb,scapulaShift:source.v5?.scapulaShift===true,headFlexDeg:v5HeadFlex(source),noShadow:source.v5?.groundShadow===false,grip:v5Grip(source),grip2:v5Grip2(source),hubGrasp:v5HubGrasp(source),r2opt,
    // b5: spec v5.segmentedSpine, same options as tools/neck-relief-r1/v5/render-masters-v5r2.mjs
    spine:source.v5?.segmentedSpine===true?{segmentedSpine:true,segmentedSpineAnchor:source.v5.segmentedSpineAnchor??'chest',segmentedSpineTimeline:source.timeline.tracks?.segmentedSpine?{duration:source.timeline.duration,tracks:{segmentedSpine:source.timeline.tracks.segmentedSpine}}:null}:null});
  // in-page measurement on the V5 body
  await page.evaluate(()=>{
    const T=window.__toonT,V=window.__v5,v=flareInspector.viewer;
    const region=b=>{if(!b)return 'other';if(/Hand|WristBend/.test(b))return /^left/.test(b)?'handL':'handR';if(/Forearm/.test(b))return /^left/.test(b)?'forearmL':'forearmR';
      if(/UpperArm/.test(b))return /^left/.test(b)?'upperArmL':'upperArmR';if(/Foot/.test(b))return /^left/.test(b)?'footL':'footR';if(/Shin|Patella/.test(b))return /^left/.test(b)?'shinL':'shinR';
      if(/Thigh/.test(b))return /^left/.test(b)?'thighL':'thighR';if(/head|neck/.test(b))return 'head';return 'torso';};
    const meshes=[];V.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible!==false&&!o.userData.__outline&&!o.userData.__eye)meshes.push(o);});
    const per=meshes.map(o=>{const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.position.count,reg=new Array(n);
      for(let i=0;i<n;i++){let bw=-1,bi=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>bw){bw=w;bi=si.getComponent(i,k);}}reg[i]=region(o.skeleton.bones[bi]?.name);}return {o,reg,n};});
    const _v=new T.Vector3();
    window.__tsMeasure=(floorY,caps)=>{
      const minY={},minP={},prop={};
      for(const {o,reg,n} of per){o.skeleton.update();
        for(let i=0;i<n;i++){o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);const r=reg[i];
          if(minY[r]===undefined||_v.y<minY[r]){minY[r]=_v.y;minP[r]=[_v.x,_v.y,_v.z];}
          if(caps.length&&!/^hand/.test(r)){for(const c of caps){const a=c.a,b=c.b,ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ap=[_v.x-a[0],_v.y-a[1],_v.z-a[2]];
            const L=ab[0]**2+ab[1]**2+ab[2]**2;let t=(ab[0]*ap[0]+ab[1]*ap[1]+ab[2]*ap[2])/L;t=Math.max(0,Math.min(1,t));
            const d=Math.hypot(ap[0]-ab[0]*t,ap[1]-ab[1]*t,ap[2]-ab[2]*t)-c.r;if(prop[r]===undefined||d<prop[r])prop[r]=d;}}}}
      // contact patch of each foot: centroid of the skinned vertices within 3 mm of that foot's lowest vertex (the single lowest
      // vertex jumps between toe vertices when the toes lie flat; the patch centroid does not)
      const patch={};for(const {o,reg,n} of per)for(let i=0;i<n;i++){const r=reg[i];if(r!=='footL'&&r!=='footR')continue;o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);
        if(_v.y<=minY[r]+0.003){const c=patch[r]||(patch[r]=[0,0,0,0]);c[0]+=_v.x;c[1]+=_v.y;c[2]+=_v.z;c[3]++;}}
      for(const k in patch){const c=patch[k];minP[k+'Patch']=[c[0]/c[3],c[1]/c[3],c[2]/c[3]];}
      const B=V.bones,wp=n=>B[n].getWorldPosition(new T.Vector3()).toArray();
      const J={};for(const n of ['pelvis','spineLower','spineUpper','torso','neck','head','leftScapula','rightScapula','leftUpperArm','leftForearm','leftHand','rightUpperArm','rightForearm','rightHand','leftThigh','leftShin','leftFoot','rightThigh','rightShin','rightFoot'])J[n]=wp(n);
      for(const k in minY)minY[k]=+((minY[k]-floorY)*1000).toFixed(1);for(const k in prop)prop[k]=+(prop[k]*1000).toFixed(1);
      const Q={};for(const n of ['pelvis','spineUpper','torso','head','leftHand','rightHand','leftForearm','rightForearm','leftFoot','rightFoot','leftShin','rightShin','leftThigh','rightThigh'])Q[n]=B[n].getWorldQuaternion(new T.Quaternion()).toArray();
      let grip=null;
      if(V.grip?.mesh){   // grip (v5.grip): signed distance of body vertices (gripping hand excluded) to the dumbbell handle / head cylinders, mm
        const Gm=V.grip.mesh;Gm.updateMatrixWorld(true);const inv=Gm.matrixWorld.clone().invert(),h=V.grip.handle,hand=V.grip.bone==='rightHand'?'handR':'handL';
        let best=1e9,at=null;const lv=new T.Vector3();
        for(const {o,reg,n} of per)for(let i=0;i<n;i++){const r=reg[i];if(r===hand)continue;o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);lv.copy(_v).applyMatrix4(inv);
          const rad=Math.hypot(lv.x,lv.y);const cyl=(r0,z0,z1)=>{const dr=rad-r0,dz=Math.max(z0-lv.z,lv.z-z1);return dr>0&&dz>0?Math.hypot(dr,dz):Math.max(dr,dz);};
          const d=Math.min(cyl(h.r,h.z0,h.z1),cyl(h.head.r,h.head.z0,h.head.z1));if(d<best){best=d;at=r;}}
        grip={clearMm:+(best*1000).toFixed(1),region:at,handlePenMm:V.grip.info.handlePenMm,contact:V.grip.info.contact};
      }
      let hubGrasp=null;
      if(V.hubGrasp){   // v5.hubGraspHands (r3): hub fist vs bar capsule / its fixed dumbbell, dumbbell vs the V5 body, wrist seam (mm)
        const G=V.hubGrasp,B=V.bones;hubGrasp={seam:G.seam(B)};
        const segD=(p,c)=>{const ab=[c.b[0]-c.a[0],c.b[1]-c.a[1],c.b[2]-c.a[2]],ap=[p.x-c.a[0],p.y-c.a[1],p.z-c.a[2]],L=ab[0]**2+ab[1]**2+ab[2]**2;let t=(ab[0]*ap[0]+ab[1]*ap[1]+ab[2]*ap[2])/L;t=Math.max(0,Math.min(1,t));
          const q=[ap[0]-ab[0]*t,ap[1]-ab[1]*t,ap[2]-ab[2]*t];return {d:Math.hypot(...q)-c.r,q,ab};};
        for(const s of G.sides){const hm=G.J.meshes.hands[s];hm.updateMatrixWorld(true);const M=G.posedMatrix(hm,B),P=hm.geometry.attributes.position,pts=[];
          for(let i=0;i<P.count;i++)pts.push(new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(M));
          const out=hubGrasp[s]={fistVerts:pts.length};
          if(caps.length){let best=null;for(const c of caps){let mn=1e9;for(const p of pts)mn=Math.min(mn,segD(p,c).d);if(!best||mn<best.mn)best={c,mn};}
            const c=best.c,ax=new T.Vector3(...[c.b[0]-c.a[0],c.b[1]-c.a[1],c.b[2]-c.a[2]]).normalize(),e1=new T.Vector3(0,1,0);if(Math.abs(e1.dot(ax))>0.9)e1.set(1,0,0);e1.sub(ax.clone().multiplyScalar(e1.dot(ax))).normalize();const e2=ax.clone().cross(e1);
            const bins=new Set();let n2=0;for(const p of pts){const r=segD(p,c);if(r.d<0.002)n2++;if(r.d<0.004){const q=new T.Vector3(...r.q);bins.add(Math.floor((Math.atan2(q.dot(e2),q.dot(e1))+Math.PI)/(Math.PI/18)));}}
            out.bar={minMm:+(best.mn*1000).toFixed(2),contact2mm:n2,wrapDeg:bins.size*10,barR:c.r};}
          const inv=hm.matrixWorld.clone().invert(),db=[],names=[];hm.parent.traverse(o=>{if(o.isMesh&&o!==hm&&!o.userData.__outline&&o.visible&&/^wrist_join_/.test(o.name)){names.push(o.name);o.updateMatrixWorld(true);
            const Q=o.geometry.attributes.position;for(let i=0;i<Q.count;i++)db.push(new T.Vector3().fromBufferAttribute(Q,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv).applyMatrix4(M));}});
          if(db.length){
            // the fixed dumbbell's handle ('shaft' part) as a cylinder (axis = principal direction of its vertices, radius = their largest
            // distance from it); fist vertices along the handle: signed distance to its surface (- = into the handle), contact and wrap
            const sh=[];hm.parent.traverse(o=>{if(o.isMesh&&o.visible&&/_shaft$/.test(o.name)){const Q=o.geometry.attributes.position;for(let i=0;i<Q.count;i++)sh.push(new T.Vector3().fromBufferAttribute(Q,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv).applyMatrix4(M));}});
            let handle=null;
            if(sh.length){const c=sh.reduce((a,q)=>a.add(q),new T.Vector3()).multiplyScalar(1/sh.length);let ax=new T.Vector3(1,0.3,0.2).normalize();
              for(let k=0;k<60;k++){const nn=new T.Vector3();for(const q of sh){const d=q.clone().sub(c);nn.addScaledVector(d,d.dot(ax));}ax=nn.normalize();}
              const rad=q=>{const d=q.clone().sub(c);return d.sub(ax.clone().multiplyScalar(d.dot(ax))).length();},R=Math.max(...sh.map(rad)),L=Math.max(...sh.map(q=>Math.abs(q.clone().sub(c).dot(ax))));
              const e1=new T.Vector3(0,1,0);if(Math.abs(e1.dot(ax))>0.9)e1.set(1,0,0);e1.sub(ax.clone().multiplyScalar(e1.dot(ax))).normalize();const e2=ax.clone().cross(e1);
              let mn=1e9,n2=0;const bins=new Set();for(const p of pts){const d=p.clone().sub(c),h=d.dot(ax);if(Math.abs(h)>L)continue;const r=d.sub(ax.clone().multiplyScalar(h)),g=r.length()-R;mn=Math.min(mn,g);if(g<0.002)n2++;if(g<0.004)bins.add(Math.floor((Math.atan2(r.dot(e2),r.dot(e1))+Math.PI)/(Math.PI/18)));}
              handle={rMm:+(R*1000).toFixed(2),halfLenMm:+(L*1000).toFixed(1),minMm:+(mn*1000).toFixed(2),contact2mm:n2,wrapDeg:bins.size*10};}
            const cen=db.reduce((a,q)=>a.add(q),new T.Vector3()).multiplyScalar(1/db.length),rad=Math.max(...db.map(q=>q.distanceTo(cen)))+0.01,hand=s==='right'?'handR':'handL';
            let clr=1e9,at=null;for(const {o,reg,n} of per)for(let i=0;i<n;i++){if(reg[i]===hand)continue;o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);if(_v.distanceTo(cen)>rad)continue;for(const q of db){const d=_v.distanceTo(q);if(d<clr){clr=d;at=reg[i];}}}
            out.dumbbell={parts:names,verts:db.length,handle,bodyClearMm:clr<1e8?+(clr*1000).toFixed(1):null,bodyRegion:at};}
        }
      }
      return {minY,minP,prop,J,Q,...(grip?{grip}:{}),...(hubGrasp?{hubGrasp}:{})};
    };
    // Flare 2.0 r1 (2026-11-20): per-region signed clearance (mm, < 0 = inside) of the V5 skinned body to box props (chair seat slabs
    // from userData.qaPrims; 'machine' boxes = blocks / books) and to wall faces (props type 'wall': face plane through at, normal = yaw
    // rotation of +Z). Hands are measured too (a palm on a block top is a contact, ~0 mm).
    // hand orientation (flare2 r1 fix, 2026-11-20 开哥「手的朝向不对」): per side, landmarks picked once in the V5 bind pose and read
    // from the skinned (posed) mesh every sample. In bind the hands lie along the arm (aF = hand rest offset), palm -Y, thumb +Z.
    //   W = V5 hand bone (wrist); K = middle-finger root (vertices 45-55 % of the hand length along aF, within 12 mm laterally of the
    //   middle fingertip = the vertex farthest along aF); T = thumb tip (vertex farthest toward bind +Z). precision.py derives the
    //   finger direction W->K, the thumb side and the palm normal ((K-W) x (T-W), sign per side) from these.
    {
      const HL={};
      for(const s of ['left','right']){const r=s==='left'?'handL':'handR',hb=V.bones[s+'Hand'],aF=hb.position.clone().normalize();let W0=null;const L=[];
        for(const {o,reg,n} of per){const sk=o.skeleton,iH=sk.bones.indexOf(hb);if(iH<0)continue;const w=new T.Vector3().setFromMatrixPosition(sk.boneInverses[iH].clone().invert());W0=W0||w;
          const P=o.geometry.attributes.position;for(let i=0;i<n;i++)if(reg[i]===r){const b=new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).sub(w);L.push({o,i,a:b.dot(aF),z:b.z,y:b.y});}}
        if(!L.length)continue;const Lh=Math.max(...L.map(q=>q.a)),tip=L.reduce((m,q)=>q.a>m.a?q:m,L[0]),th=L.reduce((m,q)=>q.z>m.z?q:m,L[0]);
        const K=L.filter(q=>q.a>=0.45*Lh&&q.a<=0.55*Lh&&Math.abs(q.z-tip.z)<0.012);
        HL[s]={K,T:th,Lh};}
      const pv=new T.Vector3(),cen=a=>{const c=[0,0,0];for(const q of a){q.o.getVertexPosition(q.i,pv);pv.applyMatrix4(q.o.matrixWorld);c[0]+=pv.x;c[1]+=pv.y;c[2]+=pv.z;}return c.map(x=>+(x/a.length).toFixed(5));};
      window.__fmHands=()=>{const out={};for(const s in HL){const h=HL[s],W=V.bones[s+'Hand'].getWorldPosition(new T.Vector3()).toArray().map(x=>+x.toFixed(5));
        out[s]={W,K:cen(h.K),T:cen([h.T]),nK:h.K.length,LhMm:+(h.Lh*1000).toFixed(1)};}return out;};
    }
    // fitness-b2-hark (2026-12-04): elbow pinch on the V5 skin, same method as tools/pose-fix-1108/elbow-pinch-metric.js (hub mesh):
    // slices at -6..+6 cm around the elbow (upper-arm side along shoulder->elbow, forearm side along elbow->wrist), min caliper width per
    // slice over the upper-arm + forearm skin; ratio vs the same slices on the V5 bind pose; minRatio = min over slices (reference >= 0.85).
    {
      const SL=[-0.06,-0.045,-0.03,-0.015,0,0.015,0.03,0.045,0.06];
      const widths=(pS,pE,pW,pts)=>{const u=pE.clone().sub(pS).normalize(),f=pW.clone().sub(pE).normalize();const out=[];
        for(const s of SL){const ax=s<0?u:f,c=pE.clone().add(ax.clone().multiplyScalar(s));
          const b1=new T.Vector3().crossVectors(ax,Math.abs(ax.x)<0.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize(),b2=new T.Vector3().crossVectors(ax,b1);
          const pr=[];for(const p of pts){const d=p.clone().sub(c);const h=d.dot(ax);if(Math.abs(h)>0.005)continue;const x=d.dot(b1),y=d.dot(b2);if(x*x+y*y>0.08*0.08)continue;pr.push([x,y]);}
          if(pr.length<8){out.push(null);continue;}
          let mn=9;for(let k=0;k<36;k++){const a=k*Math.PI/36,ca=Math.cos(a),sa=Math.sin(a);let lo=9,hi=-9;for(const [x,y] of pr){const t=x*ca+y*sa;if(t<lo)lo=t;if(t>hi)hi=t;}if(hi-lo<mn)mn=hi-lo;}
          out.push(mn);}
        return out;};
      const PA={};
      for(const s of ['left','right']){const rr=s==='left'?['upperArmL','forearmL']:['upperArmR','forearmR'],L=[];let bp=null;
        for(const {o,reg,n} of per){const sk=o.skeleton,b=['UpperArm','Forearm','Hand'].map(k=>sk.bones.indexOf(V.bones[s+k]));if(b.some(i=>i<0))continue;
          bp=bp||b.map(i=>new T.Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert()));const P=o.geometry.attributes.position;
          for(let i=0;i<n;i++)if(rr.includes(reg[i]))L.push([o,i,new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix)]);}
        PA[s]={L,ref:widths(bp[0],bp[1],bp[2],L.map(x=>x[2]))};}
      window.__fbPinch=()=>{const out={},q=new T.Vector3();for(const s in PA){const x=PA[s],B=V.bones,P=b=>b.getWorldPosition(new T.Vector3());
        const pts=x.L.map(([o,i])=>{o.getVertexPosition(i,q);return q.clone().applyMatrix4(o.matrixWorld);});
        const w=widths(P(B[s+'UpperArm']),P(B[s+'Forearm']),P(B[s+'Hand']),pts);const r=w.map((z,i)=>z&&x.ref[i]?z/x.ref[i]:null).filter(z=>z!==null);
        out[s]={minRatio:+Math.min(...r).toFixed(3),minWmm:+(Math.min(...w.filter(Boolean))*1000).toFixed(1)};}return out;};
    }
    // fitness-r14 qua batch 3 (2026-12-06): + floorMm = lowest world y of the hex plate corners (props.js plate: radius `plate`, 6 segments, width 0.2 L at +-0.37 L).
    // fitness-b4-hark (2026-12-04): spec dumbbell held by a v5.grip hand (grip1 set-up). drill-anim/page/props.js dumbbell: handle
    // cylinder r 16 mm, length 0.55 L along local X; two hexagonal plates (radius = plate, apothem used as the inner radius) centred at
    // +-0.37 L, width 0.2 L. Per sample, in mm: plateHand = lowest signed distance of the gripping hand's skin to the plates (< 0 = in);
    // handlePen = deepest hand vertex inside the handle (> 0 = through the fist); contact = hand vertices within 3 mm of the handle
    // surface; bodyClear = lowest distance of every other skin vertex to the dumbbell (cylinders); axisDeg = handle axis vs the V5
    // hand bone +Z (the wrapped channel), centreMm = handle axis distance from the channel centre (cx, cy) in the hand bone frame;
    // axisW = handle axis in world (for steadiness over the cycle).
    window.__fbDumbbell=(cx,cy,att)=>{const o=(window.__props?.list||[]).find(q=>q.userData?.spec?.type==='dumbbell'&&(!att||q.userData.spec.attach===att));if(!o)return null;o.updateMatrixWorld(true);
      const sp=o.userData.spec,Ld=sp.length||0.30,pr=sp.plate||0.055,ri=pr*Math.cos(Math.PI/6),inv=o.matrixWorld.clone().invert(),hand=sp.attach==='leftHand'?'handL':'handR';
      const hx=0.275*Ld,px0=0.27*Ld,px1=0.47*Ld,lv=new T.Vector3();
      let plateHand=1e9,handlePen=-1e9,contact=0,bodyClear=1e9,bodyAt=null;
      // fitness-r14 qua batch 7 (2026-12-06): + per-region clearance (clearBy, mm) and the other hand on the same handle (other: two hands on one dumbbell, h-db-halo)
      const other=hand==='handR'?'handL':'handR',clr={};let oPlate=1e9,oPen=-1e9,oContact=0;
      const cyl=(rad,x,r0,x0,x1)=>{const dr=rad-r0,dx=Math.max(x0-x,x-x1);return dr>0&&dx>0?Math.hypot(dr,dx):Math.max(dr,dx);};
      for(const {o:m,reg,n} of per)for(let i=0;i<n;i++){m.getVertexPosition(i,_v);_v.applyMatrix4(m.matrixWorld);lv.copy(_v).applyMatrix4(inv);
        const rad=Math.hypot(lv.y,lv.z),ax=Math.abs(lv.x),dP=cyl(rad,ax,ri,px0,px1),dH=cyl(rad,ax,0.016,0,hx);
        if(reg[i]===hand){if(dP<plateHand)plateHand=dP;if(ax<hx){if(0.016-rad>handlePen)handlePen=0.016-rad;if(rad-0.016<0.003)contact++;}}
        else{const d=Math.min(dP,dH);if(d<bodyClear){bodyClear=d;bodyAt=reg[i];}if(!(reg[i] in clr)||d<clr[reg[i]])clr[reg[i]]=d;
          if(reg[i]===other){if(dP<oPlate)oPlate=dP;if(ax<hx){if(0.016-rad>oPen)oPen=0.016-rad;if(rad-0.016<0.003)oContact++;}}}}
      const hb=V.bones[sp.attach],Mi=hb.matrixWorld.clone().invert();
      const a0=new T.Vector3(-1,0,0).applyMatrix4(o.matrixWorld),a1=new T.Vector3(1,0,0).applyMatrix4(o.matrixWorld);
      const axisW=a1.clone().sub(a0).normalize(),b0=a0.clone().applyMatrix4(Mi),b1=a1.clone().applyMatrix4(Mi),al=b1.clone().sub(b0).normalize();
      const axisDeg=Math.acos(Math.min(1,Math.abs(al.z)))*180/Math.PI,mid=b0.clone().add(b1).multiplyScalar(0.5);
      // distance of the channel centre (cx, cy, z) from the handle axis line, in the hand bone frame (bone scale ~1)
      const c=new T.Vector3(cx,cy,mid.z),dv=c.clone().sub(b0);const centreMm=dv.sub(al.clone().multiplyScalar(dv.dot(al))).length()*1000;
      let floorY=1e9;for(const e of [-1,1])for(const h of [-1,1])for(let k=0;k<6;k++){const th=k*Math.PI/3,q=new T.Vector3(e*0.37*Ld+h*0.1*Ld,pr*Math.sin(th),pr*Math.cos(th)).applyMatrix4(o.matrixWorld);if(q.y<floorY)floorY=q.y;}
      return {floorMm:+(floorY*1000).toFixed(1),plateHandMm:+(plateHand*1000).toFixed(1),handlePenMm:+(handlePen*1000).toFixed(1),contact,bodyClearMm:+(bodyClear*1000).toFixed(1),bodyAt,
        clearBy:Object.fromEntries(Object.entries(clr).map(([k,v])=>[k,+(v*1000).toFixed(1)])),other:{plateHandMm:+(oPlate*1000).toFixed(1),handlePenMm:+(oPen*1000).toFixed(1),contact:oContact},
        axisDeg:+axisDeg.toFixed(2),centreMm:+centreMm.toFixed(1),axisW:axisW.toArray().map(x=>+x.toFixed(4)),centreW:o.getWorldPosition(new T.Vector3()).toArray().map(x=>+x.toFixed(4))};};
    // fitness-b4-hark (2026-12-04): surface penetration of region A into region B by skinned normals: for each A vertex (past the
    // optional A@cut fraction along A's bone), the nearest B vertex q and its skinned normal n_q (linear blend of the bone rotations on
    // the bind normal); depth = -(p - q) . n_q when that is negative (mm, > 0 = A vertex behind B's surface). Counts A vertices deeper than
    // 5 mm. Coarser than a true signed distance but free of the axis-bin artefacts of __tsMeshClip at the shoulder.
    {
      const BNAX={upperArmL:['leftUpperArm','leftForearm'],upperArmR:['rightUpperArm','rightForearm'],forearmL:['leftForearm','leftHand'],forearmR:['rightForearm','rightHand'],
        thighL:['leftThigh','leftShin'],thighR:['rightThigh','rightShin'],shinL:['leftShin','leftFoot'],shinR:['rightShin','rightFoot'],handL:['leftHand','leftHand'],handR:['rightHand','rightHand']};
      const nrmOf=(o,i,out)=>{const g=o.geometry,N=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,sk=o.skeleton;
        const nb=new T.Vector3().fromBufferAttribute(N,i).transformDirection(o.bindMatrix);out.set(0,0,0);const m=new T.Matrix4(),v=new T.Vector3();
        for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(!w)continue;const b=si.getComponent(i,k);m.multiplyMatrices(sk.bones[b].matrixWorld,sk.boneInverses[b]);v.copy(nb).transformDirection(m).multiplyScalar(w);out.add(v);}
        return out.normalize();};
      window.__fbPen=pairs=>{const out={};const B=V.bones,wp=n=>B[n].getWorldPosition(new T.Vector3());
        for(const pr of pairs){const [a0,b]=pr.split(':'),[a,cut]=a0.split('@'),c0=+(cut||0);
          const A0=BNAX[a]?wp(BNAX[a][0]):null,A1=BNAX[a]?wp(BNAX[a][1]):null,ax=A0?A1.clone().sub(A0):null,L=ax?ax.length():0;if(ax&&L>0)ax.normalize();
          const PA=[],QB=[];
          for(const {o,reg,n} of per){o.skeleton.update();for(let i=0;i<n;i++){const r=reg[i];if(r!==a&&r!==b)continue;const p=new T.Vector3();o.getVertexPosition(i,p);p.applyMatrix4(o.matrixWorld);
            if(r===a){if(c0>0&&L>0&&p.clone().sub(A0).dot(ax)<c0*L)continue;PA.push(p);}else QB.push([o,i,p]);}}
          // spatial hash of B (2 cm cells)
          const H=new Map(),key=(x,y,z)=>x+','+y+','+z,cell=p=>[Math.floor(p.x/0.02),Math.floor(p.y/0.02),Math.floor(p.z/0.02)];
          QB.forEach((q,j)=>{const c=cell(q[2]),k=key(...c);(H.get(k)||H.set(k,[]).get(k)).push(j);});
          let worst=0,deep=0,at=null,atB=null;const nq=new T.Vector3(),cacheN=new Map();
          for(const p of PA){const c=cell(p);let best=null,bd=0.06;
            for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)for(let dz=-3;dz<=3;dz++){const l=H.get(key(c[0]+dx,c[1]+dy,c[2]+dz));if(!l)continue;for(const j of l){const d=p.distanceTo(QB[j][2]);if(d<bd){bd=d;best=j;}}}
            if(best===null)continue;let n=cacheN.get(best);if(!n){n=nrmOf(QB[best][0],QB[best][1],new T.Vector3()).clone();cacheN.set(best,n);}
            const s=p.clone().sub(QB[best][2]).dot(n);if(-s>worst){worst=-s;at=p.toArray().map(x=>+x.toFixed(3));const [qo,qi]=QB[best];let bw=-1,bn='';for(let k=0;k<4;k++){const w=qo.geometry.attributes.skinWeight.getComponent(qi,k);if(w>bw){bw=w;bn=qo.skeleton.bones[qo.geometry.attributes.skinIndex.getComponent(qi,k)]?.name;}}atB=bn+'/'+(qo.name||'mesh')+'/'+(+bd.toFixed(3));}if(-s>0.005)deep++;}
          out[pr]={mm:+(worst*1000).toFixed(1),deep5:deep,nA:PA.length,at,atB};}
        return out;};
    }
    window.__fmProps=()=>{const boxes=[],walls=[];
      for(const o of (window.__props?.list||[])){o.updateMatrixWorld(true);const sp=o.userData.spec||{};
        if(sp.type==='wall'){const n=new T.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()));walls.push({p:o.getWorldPosition(new T.Vector3()),n});continue;}
        let prims=o.userData.qaPrims||[];if(sp.type==='machine'){const [w,h,d]=sp.size||[0.8,1.6,0.8];prims=[{c:[0,h/2,0],ax:[[1,0,0],[0,1,0],[0,0,1]],h:[w/2,h/2,d/2]}];}
        if(sp.type==='mat'&&sp.block){const [L,W,H]=sp.size;prims=[{c:[0,-H/2,0],ax:[[1,0,0],[0,1,0],[0,0,1]],h:[L/2,H/2,W/2]}];}
        else if(sp.type==='mat')prims=[];
        for(const q of prims){if(!q.h)continue;const M=o.matrixWorld,R=new T.Matrix3().setFromMatrix4(M);
          boxes.push({c:new T.Vector3(...q.c).applyMatrix4(M),ax:q.ax.map(a=>new T.Vector3(...a).applyMatrix3(R).normalize()),h:q.h,type:sp.type});}}
      if(!boxes.length&&!walls.length)return null;
      const box={},wall={},d=new T.Vector3();
      for(const {o,reg,n} of per)for(let i=0;i<n;i++){o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);const r=reg[i];
        for(const b of boxes){d.copy(_v).sub(b.c);const q=b.ax.map((a,k)=>Math.abs(d.dot(a))-b.h[k]);const out=Math.hypot(...q.map(x=>Math.max(x,0))),inn=Math.min(Math.max(...q),0);const sd=out+inn;
          if(box[r]===undefined||sd<box[r])box[r]=sd;}
        for(const w of walls){const sd=d.copy(_v).sub(w.p).dot(w.n);if(wall[r]===undefined||sd<wall[r])wall[r]=sd;}}
      for(const k in box)box[k]=+(box[k]*1000).toFixed(1);for(const k in wall)wall[k]=+(wall[k]*1000).toFixed(1);
      return {box,wall};};
    // mesh-level self-clip (r2, 2026-11-19): how deep the skinned vertices of region A sit inside the skinned surface of region B.
    // B's surface = per (axial 15 mm, angular 12 deg) bin around B's bone axis, the largest radius of B's vertices in that bin;
    // an A vertex whose radius from B's axis is smaller than its bin's surface radius is inside B by the difference (mm, >0 = inside).
    const AX={upperArmL:['leftUpperArm','leftForearm'],upperArmR:['rightUpperArm','rightForearm'],forearmL:['leftForearm','leftHand'],forearmR:['rightForearm','rightHand'],
      thighL:['leftThigh','leftShin'],thighR:['rightThigh','rightShin'],shinL:['leftShin','leftFoot'],shinR:['rightShin','rightFoot'],
      // fitness-b3-hark (2026-12-04): trunk as a mesh-clip target (B only, axis spineLower -> neck), for an arm threaded under the chest
      torso:['spineLower','neck']};
    window.__tsMeshClip=pairs=>{const out={};const pos={};
      for(const {o,reg,n} of per){o.skeleton.update();for(let i=0;i<n;i++){const r=reg[i];if(!AX[r])continue;o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);(pos[r]||(pos[r]=[])).push(_v.x,_v.y,_v.z);}}
      const B=V.bones,wp=n=>B[n].getWorldPosition(new T.Vector3());
      for(const [a0,b] of pairs){const [a,cut]=a0.split('@'),c0=+(cut||0),A0=wp(AX[a]?.[0]??AX[b][0]),A1=wp(AX[a]?.[1]??AX[b][1]),aAx=A1.clone().sub(A0),aL=aAx.length();aAx.normalize();const P=wp(AX[b][0]),Qp=wp(AX[b][1]),ax=Qp.clone().sub(P),L=ax.length();ax.normalize();
        const e1=new T.Vector3(1,0,0);if(Math.abs(e1.dot(ax))>0.9)e1.set(0,0,1);e1.sub(ax.clone().multiplyScalar(e1.dot(ax))).normalize();const e2=ax.clone().cross(e1);
        const polar=(x,y,z)=>{const d=new T.Vector3(x-P.x,y-P.y,z-P.z),h=d.dot(ax),r=d.sub(ax.clone().multiplyScalar(h));const an=Math.atan2(r.dot(e2),r.dot(e1));
          return [Math.floor(h/0.015),Math.floor((an+Math.PI)/(Math.PI/15)),r.length(),h];};
        const bin=new Map(),pb=pos[b]??[],pa=pos[a]??[];
        for(let i=0;i<pb.length;i+=3){const [hb,ab,r]=polar(pb[i],pb[i+1],pb[i+2]);const k=hb*100+ab;if(!(bin.get(k)>=r))bin.set(k,r);}
        let worst=-1e9,at=null;
        for(let i=0;i<pa.length;i+=3){const [hb,ab,r,h]=polar(pa[i],pa[i+1],pa[i+2]);if(h<0||h>L)continue;if(c0>0&&new T.Vector3(pa[i]-A0.x,pa[i+1]-A0.y,pa[i+2]-A0.z).dot(aAx)<c0*aL)continue;const R=bin.get(hb*100+ab);if(R===undefined)continue;
          if(R-r>worst){worst=R-r;at=[+(h/L).toFixed(2),pa[i],pa[i+1],pa[i+2]];}}
        out[a0+'>'+b]={mm:+(worst*1000).toFixed(1),tB:at?.[0]};}
      return out;};
    // surface gap (r4, 2026-11-19): resting contacts (forearm on the thigh, palm on the other hand). Direction d = world up ('up') or
    // the B->A vertex-centroid direction ('auto'); in the plane normal to d, 8 mm cells; per cell B's top = max height of B's
    // skinned vertices along d, A's bottom = min height of A's; gap = A bottom - B top over the cells both cover (mm; < 0 = A sunk
    // into B), contact = cells with gap < 4 mm.
    window.__tsGap=pairs=>{const out={};const pos={};
      for(const {o,reg,n} of per){o.skeleton.update();for(let i=0;i<n;i++){const r=reg[i];o.getVertexPosition(i,_v);_v.applyMatrix4(o.matrixWorld);(pos[r]||(pos[r]=[])).push(_v.x,_v.y,_v.z);}}
      const cen=a=>{const c=[0,0,0];for(let i=0;i<a.length;i+=3){c[0]+=a[i];c[1]+=a[i+1];c[2]+=a[i+2];}return c.map(x=>x/(a.length/3));};
      for(const [a,b,m] of pairs){const pa=pos[a]??[],pb=pos[b]??[];if(!pa.length||!pb.length){out[a+'>'+b]=null;continue;}
        let d;if(m==='up')d=new T.Vector3(0,1,0);else{const ca=cen(pa),cb=cen(pb);d=new T.Vector3(ca[0]-cb[0],ca[1]-cb[1],ca[2]-cb[2]).normalize();}
        const e1=new T.Vector3(1,0,0);if(Math.abs(e1.dot(d))>0.9)e1.set(0,0,1);e1.sub(d.clone().multiplyScalar(e1.dot(d))).normalize();const e2=d.clone().cross(e1);
        const key=(x,y,z)=>Math.floor((x*e1.x+y*e1.y+z*e1.z)/0.008)*100000+Math.floor((x*e2.x+y*e2.y+z*e2.z)/0.008),h=(x,y,z)=>x*d.x+y*d.y+z*d.z;
        const top=new Map();for(let i=0;i<pb.length;i+=3){const k=key(pb[i],pb[i+1],pb[i+2]),v=h(pb[i],pb[i+1],pb[i+2]);if(!(top.get(k)>=v))top.set(k,v);}
        const bot=new Map(),bi=new Map();for(let i=0;i<pa.length;i+=3){const k=key(pa[i],pa[i+1],pa[i+2]),v=h(pa[i],pa[i+1],pa[i+2]);if(!(bot.get(k)<=v)){bot.set(k,v);bi.set(k,i);}}
        let mn=1e9,cnt=0,both=0,at=null;for(const [k,v] of bot){const t=top.get(k);if(t===undefined)continue;both++;const g=v-t;if(g<mn){mn=g;const i=bi.get(k);at=[pa[i],pa[i+1],pa[i+2]].map(x=>+x.toFixed(3));}if(g<0.004)cnt++;}
        out[a+'>'+b]={mm:both?+(mn*1000).toFixed(1):null,contactCells:cnt,overlapCells:both,at};}
      return out;};
    // arm twist (r4, 2026-11-19, t-seated-forearm-rotation 肘部「拧着」): the elbow is a hinge, so the forearm bone may differ from the
    // upper-arm bone only by a swing (flexion); any roll about the forearm axis there twists the elbow skin. Per side:
    //   elbowTwistDeg = twist of (upper arm)^-1 * (forearm) world rotation about the forearm rest axis (0 = pure hinge);
    //   elbowPitDeg   = angle about the upper-arm axis between the elbow pit (rest anterior +Z carried by the upper arm) and the actual
    //                   bend direction (forearm minus its upper-arm component); 0 = the forearm folds toward the elbow pit;
    //   handTwistDeg  = hand vs forearm twist about the forearm axis (what tools/v5/runtime/wristfix-r2.js spreads along the forearm);
    //   uaT           = upper-arm world rotation in the thorax frame (precision.py: upper-arm inward/outward rotation over the cycle);
    //   mesh          = per station along the arm (fraction of the forearm from the elbow, < 0 = upper arm), mean azimuth (deg) of the
    //                   skinned vertices about the segment axis vs a pure-hinge frame (upper arm; forearm with its elbow twist removed),
    //                   and mean radius vs rest (pinch, 1 = rest). Fist / V5 hand vertices excluded.
    {
      const ST=[[-0.4,-0.2],[-0.2,-0.08],[-0.08,0.04],[0.04,0.15],[0.15,0.3],[0.3,0.5],[0.5,0.7],[0.7,0.9]];
      const arm={};
      for(const s of ['left','right']){const ua=V.bones[s+'UpperArm'],fa=V.bones[s+'Forearm'],h=V.bones[s+'Hand'];
        const rU=s==='left'?'upperArmL':'upperArmR',rF=s==='left'?'forearmL':'forearmR',L=[];
        for(const {o,reg,n} of per){const sk=o.skeleton,iF=sk.bones.indexOf(fa);if(iF<0)continue;const eB=new T.Vector3().setFromMatrixPosition(sk.boneInverses[iF].clone().invert());
          const P=o.geometry.attributes.position;for(let i=0;i<n;i++)if(reg[i]===rU||reg[i]===rF){const r=new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).sub(eB);L.push([o,i,r]);}}
        arm[s]={L,aU:fa.position.clone().normalize(),aF:h.position.clone().normalize(),lenU:fa.position.length(),lenF:h.position.length()};}
      const tw=(q,a)=>{let p=q.x*a.x+q.y*a.y+q.z*a.z,w=q.w;if(w<0){w=-w;p=-p;}let t=2*Math.atan2(p,w);if(t>Math.PI)t-=2*Math.PI;return t*180/Math.PI;};
      const az=(a,b,ax)=>{const pa=a.clone().sub(ax.clone().multiplyScalar(a.dot(ax))),pb=b.clone().sub(ax.clone().multiplyScalar(b.dot(ax)));return Math.atan2(ax.dot(pb.clone().cross(pa)),pb.dot(pa))*180/Math.PI;};
      const _p=new T.Vector3();
      window.__tsArm=()=>{const out={},B=V.bones,W=b=>b.getWorldQuaternion(new T.Quaternion()),Pw=b=>b.getWorldPosition(new T.Vector3());
        for(const s of ['left','right']){const A=arm[s],ua=B[s+'UpperArm'],fa=B[s+'Forearm'],h=B[s+'Hand'];
          const qu=W(ua),qf=W(fa),qh=W(h),qt=W(B.torso),R=qu.clone().invert().multiply(qf);
          const et=tw(R,A.aF),tq=new T.Quaternion().setFromAxisAngle(A.aF,et*Math.PI/180),sw=R.clone().multiply(tq.clone().invert()),qI=qu.clone().multiply(sw);
          const uW=A.aU.clone().applyQuaternion(qu),fW=A.aF.clone().applyQuaternion(qf),pit=new T.Vector3(0,0,1).sub(A.aU.clone().multiplyScalar(A.aU.z)).normalize().applyQuaternion(qu);
          const bend=fW.clone().sub(uW.clone().multiplyScalar(fW.dot(uW)));
          const pitDeg=bend.length()<1e-3?null:Math.atan2(uW.dot(pit.clone().cross(bend.normalize())),pit.dot(bend))*180/Math.PI;
          const iu=qu.clone().invert(),iI=qI.clone().invert(),E=Pw(fa),sc=E.distanceTo(Pw(h))/A.lenF;
          const acc=ST.map(()=>[0,0,0]);   // sum azimuth, sum radius ratio, count
          for(const [o,i,r] of A.L){const hf=r.dot(A.aF)/A.lenF,fore=hf>=0,x=fore?hf:r.dot(A.aU)/A.lenF;const k=ST.findIndex(([a,b])=>x>=a&&x<b);if(k<0)continue;
            const ax=fore?A.aF:A.aU,rr=r.clone().sub(ax.clone().multiplyScalar(r.dot(ax))).length();if(rr<0.12*A.lenF)continue;
            o.getVertexPosition(i,_p);_p.applyMatrix4(o.matrixWorld);const loc=_p.sub(E).multiplyScalar(1/sc).applyQuaternion(fore?iI:iu);
            const pr=loc.clone().sub(ax.clone().multiplyScalar(loc.dot(ax))).length();acc[k][0]+=az(loc,r,ax);acc[k][1]+=pr/rr;acc[k][2]++;}
          const r2=x=>+x.toFixed(2);
          out[s]={elbowTwistDeg:r2(et),elbowPitDeg:pitDeg===null?null:r2(pitDeg),handTwistDeg:r2(tw(qf.clone().invert().multiply(qh),A.aF)),
            uaT:qt.clone().invert().multiply(qu).toArray().map(x=>+x.toFixed(6)),aU:A.aU.toArray().map(x=>+x.toFixed(6)),
            helpers:[1,2,3,4,5,6].filter(k=>B[s+'ForearmTwist'+k]).map(k=>r2(tw(B[s+'ForearmTwist'+k].quaternion,A.aF))),
            mesh:ST.map(([a,b],k)=>({at:[a,b],azDeg:acc[k][2]?r2(acc[k][0]/acc[k][2]):null,radius:acc[k][2]?+(acc[k][1]/acc[k][2]).toFixed(3):null,n:acc[k][2]}))};}
        return out;};
    }
  });
  const props=source.props??[];
  // flare2 (2026-11-20): the mat's top face is at at.y (drill-anim/page/props.js mat: slab spans [at.y - H, at.y]; tools/v5/runtime/v5-hub.js
// reads the same top from the prop_mat bounding box), not at.y + H as tools/thomas-sup/check.mjs assumes (that put the floor 6 mm high).
const floorMats=props.filter(p=>p.type==='mat'&&!p.block);   // flare2: mats with block:true are yoga blocks (measured as boxes in fm)
const matTop=floorMats.length?Math.max(...floorMats.map(p=>(p.at?.[1]??0))):0;
  const caps=await page.evaluate(()=>{const out=[];try{const q=__props.qaPrims?.()??[];for(const c of q)if(c.a&&c.b&&c.r)out.push({a:c.a,b:c.b,r:c.r});}catch{}return out;});
  for(const p of props)if(p.type==='pullupBar'&&p.capsule)caps.push(p.capsule);
  // neck-relief r1 (foam roller batch, 2026-12-01): a foamRoller prop (drill-anim/page/props.js: cylinder of radius r, length L, axis along X
  // at yaw 0, centred on at) is measured as a capsule along its axis; per region the lowest signed distance of the V5 skin to its surface
  for(const p of props)if(p.type==='foamRoller'){const r=p.r||0.075,L=p.length||0.9,a=p.at||[0,0,0],y=(p.yaw||0)*Math.PI/180,ax=[Math.cos(y),0,-Math.sin(y)];
    caps.push({a:a.map((v,i)=>v-ax[i]*(L/2-r)),b:a.map((v,i)=>v+ax[i]*(L/2-r)),r});}
  // r3 (2026-11-19): a pull-up bar without an explicit capsule = its drawn bar (drill-anim/page/props.js pullupBar: radius 16 mm, along X)
  for(const p of props)if(p.type==='pullupBar'&&!p.capsule&&!p.yaw){const W=p.width||1.0,H=p.height||2.2,a=p.at||[0,0,0];caps.push({a:[a[0]-W/2,a[1]+H,a[2]],b:[a[0]+W/2,a[1]+H,a[2]],r:0.016});}
  res.floorY=matTop;res.propCapsules=caps.length;
  const penPairs=(plan.pen||'').split(',').filter(Boolean);
  const dbOf=g=>g&&(source.props??[]).some(p=>p.type==='dumbbell'&&p.attach===g.side+'Hand')?[(g.cx??-0.085)*(g.side==='left'?-1:1),g.cy??-0.0265,g.side+'Hand']:null;
  // fitness-r14 qua batch 14 (2026-12-06): actions.json "dbProbe" = 'rightHand' measures an attached spec dumbbell held WITHOUT v5.grip (open cupped hands,
  // h-db-floor-pullover style): same __fbDumbbell numbers (floorMm, clearBy, plateHand / other hand); centreMm is meaningless there (no grip channel).
  const dbOpt=source.v5?.grip&&(source.props??[]).some(p=>p.type==='dumbbell')?(dbOf(source.v5.grip)??[source.v5.grip.cx??-0.085,source.v5.grip.cy??-0.0265,null]):(plan.dbProbe?[0,0,plan.dbProbe]:null),db2Opt=dbOf(source.v5?.grip2);
  const want=new Set(renderFrames);let warm=null;
  const only=opt('--frames');const frames=[];if(only)frames.push(...only.split(',').map(Number));else for(let f=0;f<N;f+=stride)frames.push(f);for(const f of renderFrames)if(!frames.includes(f))frames.push(f);frames.sort((a,b)=>a-b);
  if(pngDir)fs.mkdirSync(pngDir,{recursive:true});
  for(const f of frames){
    fail(freeGiB()>=.5,'Low free memory');
    const st=await stageAt(page,source,f/fps,warm);warm=st.x;
    const r=await page.evaluate(([fl,caps,render,mc,gp,t,cl,db,pen,db2,spx])=>{if(window.__v5r2)window.__v5r2.setTime(t);if(spx&&window.__v5.stageSpineFrame)window.__v5.stageSpineFrame(spx);const d=window.__v5.pose();const m=window.__tsMeasure(fl,caps);if(mc.length)m.meshClip=window.__tsMeshClip(mc);if(gp.length)m.gap=window.__tsGap(gp);m.arm=window.__tsArm();m.fm=window.__fmProps();m.hands=window.__fmHands();m.pinch=window.__fbPinch();if(db)m.db=window.__fbDumbbell(db[0],db[1],db[2]);if(db2)m.db2=window.__fbDumbbell(db2[0],db2[1],db2[2]);if(pen.length)m.pen=window.__fbPen(pen);if(cl)m.clash=window.__v5r2.clash(cl[0],cl[1]);const url=render?window.__v5.render():null;return {d,m,url};},[matTop,caps,want.has(f),meshPairs,gapPairs,f/fps,clashPair,dbOpt,penPairs,db2Opt,source.v5?.segmentedSpine===true?{x:st.x,time:f/fps}:null]);
    // fitness-b2-hark: the hub-mesh elbow pinch (tools/pose-fix-1108/elbow-pinch-metric.js, unchanged file) on the same staged frame
    try{const hp=await page.evaluate('('+HUBPINCH+')()');r.m.hubPinch=Object.fromEntries(Object.entries(hp).map(([k,v])=>[k,{minRatio:v.minRatio,minW:v.minW,elbow:v.elbow}]));}catch(e){r.m.hubPinch={error:String(e).slice(0,200)};}
    if(r.url&&pngDir)fs.writeFileSync(path.join(pngDir,`${String(f).padStart(4,'0')}.png`),Buffer.from(r.url.split(',')[1],'base64'));
    // review views (r2, 2026-11-19): the same V5 frame from fixed directions around the body (camera restored by the next stageAt)
    if(want.has(f)&&pngDir&&views.length)for(const vw of views){
      const url=await page.evaluate(([d,up,fc])=>{const T=window.__toonT,V=window.__v5,c=flareInspector.viewer.camera;const P=[];
        for(const n of ['pelvis','torso','head','leftHand','rightHand','leftFoot','rightFoot','leftShin','rightShin','leftForearm','rightForearm'])P.push(V.bones[n].getWorldPosition(new T.Vector3()));
        let box=new T.Box3().setFromPoints(P),cen=box.getCenter(new T.Vector3()),rad=box.getSize(new T.Vector3()).length()/2+0.22;
        if(fc){const G=V.hubGrasp,s=/^(left|right)Hand$/.exec(fc.bone)?.[1];rad=fc.r;
          if(G&&G.sides.includes(s)){const hm=G.J.meshes.hands[s];hm.updateMatrixWorld(true);hm.geometry.computeBoundingBox();cen=hm.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(G.posedMatrix(hm,V.bones));}
          else cen=V.bones[fc.bone].getWorldPosition(new T.Vector3());}
        const dir=new T.Vector3(...d).normalize(),dist=rad/Math.tan(c.fov*Math.PI/360);
        c.up.set(...up);c.position.copy(cen).addScaledVector(dir,dist);c.lookAt(cen);c.updateMatrixWorld();const u=V.render();c.up.set(0,1,0);return u;},[vw.dir,vw.up,vw.focus??null]);
      fs.writeFileSync(path.join(pngDir,`${String(f).padStart(4,'0')}-${vw.name}.png`),Buffer.from(url.split(',')[1],'base64'));
    }
    res.samples.push({...(r.m.clash?{clash:r.m.clash}:{}),...(r.d.v5r2Head?{v5r2Head:r.d.v5r2Head}:{}),...(r.d.v5r2Hands?{v5r2Hands:r.d.v5r2Hands}:{}),...(r.m.grip?{grip:r.m.grip}:{}),...(r.m.db?{db:r.m.db}:{}),...(r.m.db2?{db2:r.m.db2}:{}),...(r.m.pen?{pen:r.m.pen}:{}),...(r.m.hubGrasp?{hubGrasp:r.m.hubGrasp}:{}),f,t:+(f/fps).toFixed(3),spine:r.d.spine,warn:st.warn?.length??0,warnText:(st.warn??[]).slice(0,3).map(w=>typeof w==='string'?w:JSON.stringify(w)).join(' | ').slice(0,300),ang:r.d.angV5,angHub:r.d.angHub,posErr:r.d.posErr,posErrBone:r.d.posErrBone,H:Object.fromEntries(['leftPalm','rightPalm','leftWrist','rightWrist','leftToe','rightToe','leftAnkle','rightAnkle','leftKnee','rightKnee','leftShoulder','rightShoulder','leftElbow','rightElbow','pelvis','head','leftHip','rightHip','neck','shoulderCenter','waist','leftHeel','rightHeel','leftFingertip','rightFingertip'].map(n=>[n,st.joints[n]])),minY:r.m.minY,minP:r.m.minP,prop:r.m.prop,J:r.m.J,Q:r.m.Q,...(r.m.meshClip?{meshClip:r.m.meshClip}:{}),...(r.m.gap?{gap:r.m.gap}:{}),arm:r.m.arm,pinch:r.m.pinch,hubPinch:r.m.hubPinch,hands:r.m.hands,wrist:r.d.wrist,...(r.m.fm?{fm:r.m.fm}:{})});
  }
  res.pageErrors=report.pageErrors;
}finally{await scene.browser.close();}
// ---- summary
const S=res.samples,inWin=(t,w)=>w.some(([a,b])=>t>=a-1e-6&&t<=b+1e-6);
const sum={};
const c=plan.checks??{};
const elb=S.filter(s=>!c.lockElbows||inWin(s.t,c.lockElbows));
sum.elbowMin={left:+Math.min(...elb.map(s=>s.ang.leftElbow)).toFixed(1),right:+Math.min(...elb.map(s=>s.ang.rightElbow)).toFixed(1),window:c.lockElbows??'all'};
sum.elbowMax={left:+Math.max(...S.map(s=>s.ang.leftElbow)).toFixed(1),right:+Math.max(...S.map(s=>s.ang.rightElbow)).toFixed(1)};
sum.kneeMin={left:+Math.min(...S.map(s=>s.ang.leftKnee)).toFixed(1),right:+Math.min(...S.map(s=>s.ang.rightKnee)).toFixed(1)};
sum.kneeMax={left:+Math.max(...S.map(s=>s.ang.leftKnee)).toFixed(1),right:+Math.max(...S.map(s=>s.ang.rightKnee)).toFixed(1)};
sum.pins={};
for(const p of c.pins??[]){const act=S.filter(s=>inWin(s.t,p.when));if(!act.length)continue;
  const P=act.map(s=>s.J[p.bone]),mean=[0,1,2].map(i=>P.reduce((a,x)=>a+x[i],0)/P.length);
  sum.pins[p.bone+(p.label?':'+p.label:'')]={frames:act.length,driftMm:+(Math.max(...P.map(x=>Math.hypot(x[0]-mean[0],x[1]-mean[1],x[2]-mean[2])))*1000).toFixed(1)};}
sum.hubPins={};
for(const p of c.pins??[]){const hb=p.hub;if(!hb)continue;const act=S.filter(s=>inWin(s.t,p.when));if(!act.length)continue;
  const P=act.map(s=>s.H[hb]),mean=[0,1,2].map(i=>P.reduce((a,x)=>a+x[i],0)/P.length);
  sum.hubPins[hb+(p.label?':'+p.label:'')]={frames:act.length,driftMm:+(Math.max(...P.map(x=>Math.hypot(x[0]-mean[0],x[1]-mean[1],x[2]-mean[2])))*1000).toFixed(1)};}
sum.hubElbowMin={left:+Math.min(...elb.map(s=>s.angHub.leftElbow)).toFixed(1),right:+Math.min(...elb.map(s=>s.angHub.rightElbow)).toFixed(1)};
{const w=S.reduce((a,s)=>s.posErr>a.posErr?s:a,S[0]);sum.posErrWorst={mm:+(w.posErr*1000).toFixed(1),bone:w.posErrBone,f:w.f};}
const regs=[...new Set(S.flatMap(s=>Object.keys(s.minY)))];
sum.floorMinMm=Object.fromEntries(regs.map(k=>[k,Math.min(...S.map(s=>s.minY[k]??1e9))]));
sum.floorWorst=Object.entries(sum.floorMinMm).sort((a,b)=>a[1]-b[1])[0];
const pr=[...new Set(S.flatMap(s=>Object.keys(s.prop)))];
if(pr.length)sum.propMinMm=Object.fromEntries(pr.map(k=>[k,Math.min(...S.map(s=>s.prop[k]??1e9))]));
// self-clip capsules (qa.py radii, mm)
const segs={torso:['pelvis','neck',115],upperArmL:['leftUpperArm','leftForearm',42],upperArmR:['rightUpperArm','rightForearm',42],forearmL:['leftForearm','leftHand',34],forearmR:['rightForearm','rightHand',34],
  thighL:['leftThigh','leftShin',68],thighR:['rightThigh','rightShin',68],shinL:['leftShin','leftFoot',48],shinR:['rightShin','rightFoot',48]};
const adj=new Set(['torso|upperArmL','torso|upperArmR','upperArmL|forearmL','upperArmR|forearmR','torso|thighL','torso|thighR','thighL|shinL','thighR|shinR','thighL|thighR'].map(x=>x.split('|').sort().join('|')));
const allow=new Set((c.allowContact??[]).map(x=>x.split('|').sort().join('|')));
function segDist(p1,q1,p2,q2){const d1=q1.map((v,i)=>v-p1[i]),d2=q2.map((v,i)=>v-p2[i]),r=p1.map((v,i)=>v-p2[i]);const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),cc=dot(d1,r),b=dot(d1,d2),den=a*e-b*b;let s=den>1e-12?Math.max(0,Math.min(1,(b*f-cc*e)/den)):0;let t=(b*s+f)/e;
  if(t<0){t=0;s=Math.max(0,Math.min(1,-cc/a));}else if(t>1){t=1;s=Math.max(0,Math.min(1,(b-cc)/a));}
  const c1=p1.map((v,i)=>v+d1[i]*s),c2=p2.map((v,i)=>v+d2[i]*t);return Math.hypot(c1[0]-c2[0],c1[1]-c2[1],c1[2]-c2[2]);}
let worst={mm:1e9};const names=Object.keys(segs);
for(const s of S)for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){const k=[names[i],names[j]].sort().join('|');if(adj.has(k)||allow.has(k))continue;
  const A=segs[names[i]],B=segs[names[j]],d=segDist(s.J[A[0]],s.J[A[1]],s.J[B[0]],s.J[B[1]])*1000-A[2]-B[2];if(d<worst.mm)worst={mm:+d.toFixed(1),pair:k,f:s.f};}
sum.selfClipWorst=worst;
if(meshPairs.length){const mw={};for(const s of S)for(const [k,v] of Object.entries(s.meshClip??{}))if(!mw[k]||v.mm>mw[k].mm)mw[k]={mm:v.mm,f:s.f,tB:v.tB};sum.meshClipWorst=mw;}
if(gapPairs.length){const gw={};for(const s of S)for(const [k,v] of Object.entries(s.gap??{})){if(!v||v.mm===null)continue;const g=gw[k]||(gw[k]={min:1e9,max:-1e9,minContactCells:1e9});if(v.mm<g.min){g.min=v.mm;g.fMin=s.f;}if(v.mm>g.max){g.max=v.mm;g.fMax=s.f;}g.minContactCells=Math.min(g.minContactCells,v.contactCells);}sum.gap=gw;}
{const fb={},fw={};for(const s of S){for(const [k,v] of Object.entries(s.fm?.box??{}))fb[k]=Math.min(fb[k]??1e9,v);for(const [k,v] of Object.entries(s.fm?.wall??{}))fw[k]=Math.min(fw[k]??1e9,v);}if(Object.keys(fb).length)sum.boxMinMm=fb;if(Object.keys(fw).length)sum.wallMinMm=fw;}
if(clashPair){const c=S.filter(s=>s.clash);sum.clashWorst={maxDepthMm:Math.max(...c.map(s=>s.clash.maxDepthMm)),over2mmMax:Math.max(...c.map(s=>s.clash.over2mm)),contactMin:Math.min(...c.map(s=>s.clash.contact3mm)),f:c.reduce((a,s)=>s.clash.maxDepthMm>a.clash.maxDepthMm?s:a,c[0]).f};}
for(const [dk,sk] of [['db','dumbbell'],['db2','dumbbell2']]){const D=S.filter(s=>s[dk]).map(s=>s[dk]);if(D.length){const m=[0,1,2].map(i=>D.reduce((a,d)=>a+d.axisW[i],0)/D.length),ml=Math.hypot(...m);
  sum[sk]={plateHandMinMm:Math.min(...D.map(d=>d.plateHandMm)),handlePenMaxMm:Math.max(...D.map(d=>d.handlePenMm)),contactMin:Math.min(...D.map(d=>d.contact)),
    bodyClearMinMm:Math.min(...D.map(d=>d.bodyClearMm)),axisDegMax:Math.max(...D.map(d=>d.axisDeg)),centreMmMax:Math.max(...D.map(d=>d.centreMm)),
    axisWobbleDeg:+Math.max(...D.map(d=>Math.acos(Math.min(1,Math.abs(d.axisW[0]*m[0]+d.axisW[1]*m[1]+d.axisW[2]*m[2])/ml))*180/Math.PI)).toFixed(2),
    axisTiltFromLevelDegMax:+Math.max(...D.map(d=>Math.asin(Math.min(1,Math.abs(d.axisW[1])))*180/Math.PI)).toFixed(2)};
  {const cb={};for(const d of D)for(const [k,v] of Object.entries(d.clearBy??{}))cb[k]=Math.min(cb[k]??1e9,v);sum[sk].clearByMinMm=cb;
   const O=D.filter(d=>d.other&&d.other.plateHandMm<1e8);if(O.length)sum[sk].other={plateHandMinMm:Math.min(...O.map(d=>d.other.plateHandMm)),handlePenMaxMm:Math.max(...O.map(d=>d.other.handlePenMm)),contactMin:Math.min(...O.map(d=>d.other.contact))};}}}
{const P=S.filter(s=>s.pen);if(P.length){const w={};for(const s of P)for(const [k,v] of Object.entries(s.pen))if(!w[k]||v.mm>w[k].mm)w[k]={mm:v.mm,deep5:v.deep5,f:s.f};sum.penWorst=w;}}
sum.maxPosErrMm=+(Math.max(...S.map(s=>s.posErr))*1000).toFixed(2);
sum.solverWarnFrames=S.filter(s=>s.warn>0).length;
sum.pageErrors=res.pageErrors.length;
res.summary=sum;
if(outFile){fs.mkdirSync(path.dirname(path.resolve(outFile)),{recursive:true});fs.writeFileSync(outFile,JSON.stringify(res));}
console.log(JSON.stringify({id,summary:sum}));
