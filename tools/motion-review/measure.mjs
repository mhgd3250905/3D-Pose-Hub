// Read the production pose and deformed contact points. No camera captures or media output.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadRecipe,openScene,stageAt} from '../action-package-v3/recipe-scene.mjs';
import {inspectModelVersion} from '../model-version.mjs';
import {loadTheme,config} from '../../drill-anim/lib/config.mjs';
import {verifyV6Sources} from '../v6/render-masters-v6.mjs';
import {CROTCHFIX_MODULE,resolveCrotchFix,loadCrotchFix} from '../v5/crotchfix-default.mjs';
import {sampleTrack} from '../../drill-anim/specs/_draft-native8-r1.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=f=>fs.readFileSync(path.resolve(root,f));
const json=f=>JSON.parse(read(f));
const hash=b=>createHash('sha256').update(b).digest('hex');
const lf=f=>hash(read(f).toString('utf8').replaceAll('\r\n','\n'));
const v5root='tools/v5/runtime/';
const v5model=v5root+'model/coach-v3r3-wristfix.glb';
const sides=['left','right'];

export function visibleFixedMeshes(page){
  return page.evaluate(()=>Object.fromEntries(['left','right'].map(side=>{
    const parts=[];
    flareInspector.viewer.scene.getObjectByName('WebXR_Fixed_Hand_'+side).traverseVisible(o=>{if(o.isMesh)parts.push(o.name)});
    return [side,parts];
  })));
}

export async function install(page,loaded,mode){
  const s=loaded.source,v=s.v5??{},recipe=loaded.prepared.recipe;
  const modules={};
  for(const f of ['vendor/meshopt_decoder.module.js','wristfix-r2.js','toon-r6.js','v5-hub.js']){
    modules[f]=read(v5root+f).toString();
  }
  const opt={scapulaShift:v.scapulaShift===true,headFlexDeg:v.headFlexDeg??0,groundShadow:v.groundShadow!==false,
    grip:v.grip,grip2:v.grip2,hubGraspHands:v.hubGraspHands};
  // The legacy towel curl pins both grasp meshes on the recipe, before
  // v5.hubGraspHands was available. Route the same meshes into the comparison.
  if(mode==='v5' && recipe.id==='h-towel-isometric-curl' && !opt.grip){
    assert(sides.every(side=>recipe.hands[side]==='fixed-grasp'));
    opt.hubGraspHands=sides;
  }
  if(v.segmentedSpine)Object.assign(opt,{segmentedSpine:true,segmentedSpineAnchor:v.segmentedSpineAnchor??'chest',
    segmentedSpineTimeline:s.timeline.tracks?.segmentedSpine?{duration:s.timeline.duration,tracks:{segmentedSpine:s.timeline.tracks.segmentedSpine}}:null});
  let v6=null,cf=null;
  if(v.garmentFit!==undefined){
    const fits={
      'h-kneeling-ab-wheel-rollout':['ab-wheel-left-waist-r1','ab-wheel-garment-fit-r1.js','ca697d1f178a6404b242066493e824cb61c754cc7b43ec2a59e7f3f6ee66b6f6'],
      'h-full-bridge-controlled-hold':['bridge-waist-r1','bridge-garment-fit-r1.js','a69f66c4e760aaa01ce9041c35c3e5a442e883dc252fa92037fe01193ea4be4f'],
      't-hollow-flutter-kick':['hollow-rear-waist-r1','hollow-garment-fit-r1.js','83a3e2968af14ce302902d543786fb7038fa2195c769fe3e95971fe5e8602cd0'],
      't-hollow-rock':['hollow-rear-waist-r1','hollow-garment-fit-r1.js','83a3e2968af14ce302902d543786fb7038fa2195c769fe3e95971fe5e8602cd0'],
    };
    assert.equal(mode,'v5');
    assert(Object.hasOwn(fits,recipe.id),'Unsupported garment fit');
    const [profile,file,digest]=fits[recipe.id];
    assert.equal(v.garmentFit,profile);
    assert.equal(lf(v5root+file),digest);
    modules[file]=read(v5root+file).toString();
  }
  if(mode==='v6'){
    assert(!v.grip&&!v.grip2&&!v.hubGraspHands,'V5 grip requires separate V6 adapter');
    const {dir}=verifyV6Sources();
    for(const name of ['jointcorr','jointcorr-knee','jointcorr-hipabd','jointcorr-shoulder','jointcorr-scap','jointcorr-crossbody',
      'jointcorr-waist','jointcorr-spine','jointtwist-neck','jointtwist-spine','jointtwist-limb','jointcorr-forefoot','jointfix','wristfix-r3','ssoutline','toon-r6']){
      modules['v6/'+name+'.js']=read(dir+'/runtime/'+name+'.js').toString();
    }
    modules['v6/v6-hub.js']=read('tools/v6/runtime/v6-hub.js').toString();
    v6={rig:json(dir+'/rig.json'),glb:read(dir+'/model/coach-v6j.glb').toString('base64')};
  }else{
    cf=loadCrotchFix(resolveCrotchFix({id:recipe.id,recipe,source:s}).version);
    if(cf)modules[CROTCHFIX_MODULE]=cf.module;
  }
  // V6 inherits head rotations through the V5 pose driver. Finger deformations
  // act on a different mesh and cannot be copied as bone transforms.
  const head=s.v5r2?.head;
  const hands=mode==='v5' ? s.v5r2?.hands : null;
  // A gripping hand can already be installed by V5. In that case only
  // the free hand has an independent finger timeline.
  if(hands){
    assert(Object.keys(hands).length>0);
    for(const [side,poses] of Object.entries(hands)){
      assert(sides.includes(side));
      assert.equal(poses.length,Math.round(s.timeline.duration*30));
      assert(![v.grip?.side,v.grip2?.side,...(v.hubGraspHands??[])].includes(side),'Conflicting grip and fingers');
    }
  }
  if(head||hands){
    const deps={...recipe.r2DepsSha256Lf};
    // The fitness-yao reference specifies flat V5 hands but omits the
    // player. Use the same pinned fitness hand implementation as B4.
    if(recipe.id==='h-kneeling-forearm-wiper' && recipe.spec==='drill-anim/specs/h-kneeling-forearm-wiper.js'){
      assert.equal(recipe.specSha256Lf,'a6439334fb53a3b8c0407933cb7d96dfd5b25577cfcd73e5d53803bdec5606ce');
      deps['tools/fitness-b2-hark/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    // B18 declares relaxed finger tracks but omits the extension. The B2,
    // B4, B10 and R14 fitness players have identical normalized sources.
    if(recipe.id==='h-db-glute-bridge' && recipe.spec==='drill-anim/specs/h-db-glute-bridge.js'){
      assert.equal(recipe.specSha256Lf,'f19a33009eeaf9b7cdb709948ed71dfa30cd1d30468968b7fc013a7ed041c9e9');
      deps['tools/fitness-b2-hark/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    // Fitness B3 uses the 19-channel V5 finger timeline. Its recipe did
    // not include the player. The B2 and R14 fitness checkers pin the
    // same implementation. Candidates must list it explicitly.
    if(recipe.id==='t-kneeling-fingertip-plank' && recipe.spec==='drill-anim/specs/t-kneeling-fingertip-plank.js'){
      deps['tools/fitness-b2-hark/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    // The original fitness-r14-qua and fitness-r14-anti recipes list geometry dependencies
    // but omit the hand/head player. Pin the fitness-r14 V5 checker module
    // for that source only. All candidate recipes must declare it themselves.
    if(['h-wall-backhand-wrist-stretch','h-towel-isometric-row','h-towel-isometric-deadlift','h-db-plank-drag','h-db-rotational-row','h-db-suitcase-deadlift','h-chair-seated-thoracic-extension-reach','h-db-side-lying-lateral-raise'].includes(recipe.id) && recipe.spec==='drill-anim/specs/'+recipe.id+'.js'){
      deps['tools/fitness-r14-qua/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    // The bench head-lift source names the neck-relief player in its header.
    if(recipe.id==='h-prone-bench-head-lift' && recipe.spec==='drill-anim/specs/h-prone-bench-head-lift.js'){
      assert.equal(recipe.specSha256Lf,'d15be60e975794d08e1100286033611821fa3a67628c7483ed1fcd66b5a726ad');
      deps['tools/neck-relief-r1/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    // The legacy kettlebell recipe names the V5R2 renderer in its notes.
    // Its two independent finger timelines follow the original bell horns.
    if(recipe.id==='h-goblet-squat' && recipe.spec==='drill-anim/specs/h-goblet-squat-lfx3.js'){
      deps['tools/flare2-moves-r3/v5/v5r2-ext.js']='9f211a87c868a3c803061ad24dc6acc1e2293719a5087bfe76c98c60502796e6';
    }
    // tools/legacy-fix-r2/b2/probe2.mjs explicitly loads this player.
    if(recipe.id==='h-bilateral-upper-back-hug' && recipe.spec==='drill-anim/specs/h-bilateral-upper-back-hug-lfx3.js'){
      assert.equal(recipe.specSha256Lf,'2bf3467efd5471f939c97eb2d811d5f330ed3d746609c92ba0e2b2ac65ff7307');
      deps['tools/flare2-moves-r3/v5/v5r2-ext.js']='9f211a87c868a3c803061ad24dc6acc1e2293719a5087bfe76c98c60502796e6';
    }
    // The original r14 walkout omitted its own head and flat-hand player.
    if(recipe.id==='h-inchworm-walkout' && recipe.spec==='drill-anim/specs/h-inchworm-walkout.js'){
      assert.equal(recipe.specSha256Lf,'b2cd1743885e9eed4ee7979928a9de36e699d839f45d0443f789a03096968d1e');
      deps['tools/fitness-r14-anti/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    // This r14 recipe also omits the player for its recorded finger and head tracks.
    if(recipe.id==='h-side-lying-triceps-press' && recipe.spec==='drill-anim/specs/h-side-lying-triceps-press.js'){
      assert.equal(recipe.specSha256Lf,'7e670a7d9a7f7d45ff00b2a005663797335e37381b68bd675423a4aef2a203bb');
      deps['tools/fitness-r14-anti/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    if(recipe.id==='h-prone-straight-leg-abduction' && recipe.spec==='drill-anim/specs/h-prone-straight-leg-abduction.js'){
      assert.equal(recipe.specSha256Lf,'9425622a6fac1c24fe1d241f7fa4c079410afe6afd0a582ac0d4fa4c4df19cfc');
      deps['tools/fitness-r14-anti/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    if(recipe.id==='h-side-plank-crunch' && recipe.spec==='drill-anim/specs/h-side-plank-crunch.js'){
      assert.equal(recipe.specSha256Lf,'50e86b70601dc5a4198f4a07ccad5eb046b29d20803dbaf607808abde65f551f');
      deps['tools/fitness-r14-qua/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    if(recipe.id==='h-side-plank-reach-through-straight' && recipe.spec==='drill-anim/specs/h-side-plank-reach-through-straight.js'){
      assert.equal(recipe.specSha256Lf,'31ccaca09c0f75ace0a75fd9dbbdecfbcf4ac6b4469a4281aa06622ea927479c');
      deps['tools/fitness-r14-anti/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    if(recipe.id==='h-b-stance-bridge' && recipe.spec==='drill-anim/specs/h-b-stance-bridge.js'){
      assert.equal(recipe.specSha256Lf,'a09f1fcf959eae29a9540b3d1bd8a1dfb99e07a7abc1430d067be863848e3bb6');
      deps['tools/fitness-r14-anti/v5/v5r2-ext.js']='7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b';
    }
    if(recipe.id==='h-knee-hug' && recipe.spec==='drill-anim/specs/h-knee-hug-lfx5.js'){
      assert.equal(recipe.specSha256Lf,'e4d793217e0d4fb84feaa94b582c3112f937d385384ad8f08d5e496a95f2aebb');
      deps['tools/flare2-moves-r3/v5/v5r2-ext.js']='9f211a87c868a3c803061ad24dc6acc1e2293719a5087bfe76c98c60502796e6';
    }
    if(recipe.id==='s-figure4' && recipe.spec==='drill-anim/specs/s-figure4-lfx3.js'){
      assert.equal(recipe.specSha256Lf,'6a43e1da9e976e73ba227884ff277cabc5fed9877af5005e049620848bf5c133');
      deps['tools/flare2-moves-r3/v5/v5r2-ext.js']='9f211a87c868a3c803061ad24dc6acc1e2293719a5087bfe76c98c60502796e6';
    }
    const ext=Object.keys(deps).filter(p=>p.endsWith('/v5r2-ext.js'));
    assert.equal(ext.length,1,'One pinned joint extension required');
    assert.equal(lf(ext[0]),deps[ext[0]],'Joint extension changed');
    assert.equal(s.v5r2.fps??30,30);
    modules['v5r2-ext.js']=read(ext[0]).toString();
  }
  if(s.v5r2?.towel){
    assert.equal(recipe.id,'h-towel-isometric-deadlift');
    assert.equal(mode,'v5');
    assert.equal(s.v5r2.towel,'towel-release-r1');
    const file='tools/motion-review/towel-release-r1.mjs';
    assert.equal(lf(file),recipe.r2DepsSha256Lf[file]);
    modules['towel-release-r1.mjs']=read(file).toString();
  }
  const info=await page.evaluate(async({modules,opt,glb,v6,patch,patchModule,head,hands})=>{
    const decode=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer;
    const src=await(await fetch('/src/viewer.js')).text();
    const dep=name=>{
      const token=src.match(new RegExp(name.replaceAll('.','\\.')+'\\?v=(\\w+)'))?.[1]??src.match(/three\.js\?v=(\w+)/)[1];
      return location.origin+'/node_modules/.vite/deps/'+name+'?v='+token;
    };
    const loader=dep('three_addons_loaders_GLTFLoader__js.js');
    const urls={three:dep('three.js'),'three/addons/loaders/GLTFLoader.js':loader,'three/addons/GLTFLoader.js':loader};
    if((await import(urls.three)).Vector3!==__toonT.Vector3) throw Error('Three mismatch');
    for(const [name,src] of Object.entries(modules)){
      const mod=src.replace(/(from\s*|import\s*\(\s*)(['"])([^'"]+)\2/g,(_,pre,q,f)=>{
        const key=f.startsWith('.')?new URL(f,'https://local.invalid/'+name).pathname.slice(1):f;
        if(!urls[key])throw Error(name+' missing '+key);
        return pre+q+urls[key]+q;
      });
      urls[name]=URL.createObjectURL(new Blob([mod],{type:'text/javascript'}));
    }
    const {installV5}=await import(urls['v5-hub.js']);
    const original=await installV5({...opt,glb:decode(glb)});
    if(patch)(await import(urls[patchModule])).applyCrotchFixV5({root:__v5.root,patch});
    let garmentFit;
    for(const [file,apply] of [['ab-wheel-garment-fit-r1.js','applyAbWheelLeftWaistFit'],
        ['bridge-garment-fit-r1.js','applyFullBridgeGarmentFit'],['hollow-garment-fit-r1.js','applyHollowRearWaistFit']]){
      if(urls[file])garmentFit=(await import(urls[file]))[apply](__v5.root);
    }
    if(head||hands)(await import(urls['v5r2-ext.js'])).installR2({head,hands,fps:30});
    const setup=v6?await(await import(urls['v6/v6-hub.js'])).installV6({glb:decode(v6.glb),rig:v6.rig}):original;
    const towel=urls['towel-release-r1.mjs']?
      (await import(urls['towel-release-r1.mjs'])).installTowel():null;
    window.__reviewPose=(solved,pitch,t)=>{
      if(head||hands){
        __v5r2.setTime(t);
        if(solved)__v5.stageSpineFrame(solved);
      }
      const pose=__v5.pose(solved,pitch);
      if(towel)window.__reviewTowel=towel(t);
      return pose;
    };
    return {joints:setup.joints,helpers:setup.jointHelpers,wrists:setup.wristSides,grasp:setup.hubGraspHands,grip:setup.grip,grip2:setup.grip2,headFrames:head?.length,
      ...(garmentFit?{garmentFit}:{}),
      ...(hands?{handFrames:Object.values(hands)[0].length,fingerVerts:__v5r2.info.handVerts}:{})};
  },{opt,modules,v6,glb:read(v5model).toString('base64'),patch:cf?.patch,patchModule:CROTCHFIX_MODULE,head,hands});
  if(head)assert.equal(info.headFrames,head.length);
  assert.equal(info.wrists.length,2);
  if(v6)assert.equal(info.joints.length,22);
  return info;
}

// Select contact regions in bind space; measure skinned vertices after all pose corrections.
async function installProbe({floorY,mode,dense,support,chest,indexedOnly,rings,weights,held,prayer}){
  const T=window.__toonT,V=mode==='v6'?__v6:__v5;
  const outline=rings?window.__props.qaPrims().filter(p=>p.kind==='rings' && p.a).map(({a,b,r})=>{
    const line=new T.Line3(new T.Vector3(...a),new T.Vector3(...b));
    return {line,r,box:new T.Box3().setFromPoints([line.start,line.end]).expandByScalar(.08)};
  }):[];
  if(rings && outline.length!==102)throw Error('Missing ring outlines or strap axes');
  const nearest=new T.Vector3();
  const p=new T.Vector3(),q=new T.Quaternion(),sides=['left','right'];
  const vec=a=>a.toArray().map(x=>+x.toFixed(6));
  const regions={}, body=[];
  V.root.traverseVisible(o=>{
    if(!o.isSkinnedMesh||o.userData.__outline||o.userData.__eye)return;
    const {skinIndex:si,skinWeight:sw,position}=o.geometry.attributes;
    // Installing the fixed fist removes triangles but leaves the old
    // fingers in the position buffer. Only sample referenced vertices.
    const used=indexedOnly && o.geometry.index ? new Set(o.geometry.index.array) : null;
    for(let i=0;i<position.count;i++){
      if(used && !used.has(i))continue;
      let component=0;
      for(let k=1;k<4;k++)if(sw.getComponent(i,k)>sw.getComponent(i,component))component=k;
      const name=o.skeleton.bones[si.getComponent(i,component)]?.name;
      if(weights&&!/Hand|Wrist|Foot|Toe|Shin/.test(name))body.push({o,i,name});
      if(support && /^(torso|head|pelvis|spineUpper|spineLower)$/.test(name))(regions[name]??=[]).push({o,i});
      if(chest && name==='torso')(regions.torso??=[]).push({o,i});
      const m=/^(left|right)(Foot|Toe|Hand|Shin|Patella|Thigh|Forearm|UpperArm)/.exec(name);
      if(!m)continue;
      const side=m[1],part=m[2]==='Toe'?'Foot':m[2];
      p.fromBufferAttribute(position,i).applyMatrix4(o.bindMatrix);
      const target=side+part;
      // Sample other limb surfaces sparsely. Keep the full resolution on feet and hands.
      if(!support&&!['Foot','Hand','Patella'].includes(part)&&!(rings&&(part==='Forearm'||part==='UpperArm'))&&i%10!==0)continue;
      const vertex={o,i,y:p.y,z:p.z};
      if(part==='Hand'&&window.__v5r2?.info.handVerts?.[side]){
        const u=p.applyMatrix4(o.skeleton.boneInverses[si.getComponent(i,component)]).x*(side==='left'?1:-1);
        vertex.part=u<.04?'heel':u>.12?'tip':u>.067&&u<.094?'knuckle':null;
      }
      (regions[target]??=[]).push(vertex);
    }
  });
  for(const side of sides){
    const foot=regions[side+'Foot'];
    const min=Math.min(...foot.map(a=>a.y));
    const sole=foot.filter(a=>a.y<=min+.008);
    const a=Math.min(...sole.map(x=>x.z)),b=Math.max(...sole.map(x=>x.z));
    if(!(b-a>.1))throw Error('No sole region '+side);
    for(const k of foot)k.landmark=k.y>min+.008?'':k.z<a+(b-a)/3?'Heel':k.z>b-(b-a)/3?'Tip':'';
  }
  if(!dense)for(const [name,pool] of Object.entries(regions)){
    const keep=new Set();
    // Keep all axial extrema (including the lowest point of each sole region).
    // Use deterministic sparse mesh samples in the broad scan, dense on flagged actions.
    for(const zone of new Set(pool.map(v=>v.landmark))){
      const sub=pool.filter(v=>v.landmark===zone);
      const step=Math.max(1,Math.ceil(sub.length/(zone?90:160)));
      for(let i=0;i<sub.length;i+=step)keep.add(sub[i]);
      for(const prop of ['y','z'])for(const sign of [1,-1])
        keep.add(sub.reduce((best,v)=>sign*v[prop]>sign*best[prop]?v:best));
    }
    regions[name]=[...keep];
  }
  const names=['pelvis','spineLower','spineUpper','torso','neck','head'];
  for(const s of sides)for(const n of ['Scapula','UpperArm','Forearm','Hand','Thigh','Shin','Foot','Toe'])if(V.bones[s+n])names.push(s+n);
  // The hexagonal plates in props.js are aligned with hand-local Z.
  // Test visible body vertices against the eight half-spaces of each plate.
  function clearance() {
    const near=weights.map(({attach,offset,length,plate})=>{
      const bone=V.bones[attach];
      const center=bone.localToWorld(new T.Vector3(...offset));
      return {center,iq:bone.getWorldQuaternion(new T.Quaternion()).invert(),length,plate};
    });
    let gap=.05,part='';
    const v=new T.Vector3();
    for(const {o,i,name} of body){
      o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld);
      for(const {center,iq,length,plate} of near){
        if(p.distanceToSquared(center)>.21**2)continue;
        v.subVectors(p,center).applyQuaternion(iq);
        const axial=Math.abs(Math.abs(v.z)-.37*length)-.10*length;
        const side=Math.max(Math.abs(v.y),Math.sqrt(.75)*Math.abs(v.x)+.5*Math.abs(v.y))-Math.sqrt(.75)*plate;
        const d=Math.max(axial,side);
        if(d<gap){gap=d;part=name;}
      }
    }
    return {mm:+(gap*1000).toFixed(3),part,count:body.length};
  }
  // Inspect both open hands against the actual prop frame. The two
  // hexagonal ends are X-aligned in props.js, with their inner faces at .27L.
  function palmContact(){
    const {attach,offset,rot,length,plate}=held;
    const bone=V.bones[attach], c=bone.localToWorld(new T.Vector3(...offset));
    const rq=new T.Quaternion();
    for(const [axis,d] of rot)rq.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(...axis).normalize(),d*Math.PI/180));
    const orientation=bone.getWorldQuaternion(new T.Quaternion()).multiply(rq);
    const axis=new T.Vector3(1,0,0).applyQuaternion(orientation);
    const inv=orientation.invert(), out={c:vec(c),axis:vec(axis)};
    if(length>.3){
      const min=[Infinity,Infinity];
      for(const part of ['leftThigh','rightThigh','pelvis','spineLower']){
        for(const {o,i} of regions[part]){
          o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).sub(c).applyQuaternion(inv);
          const radial=Math.max(Math.abs(p.y),Math.sqrt(.75)*Math.abs(p.z)+.5*Math.abs(p.y))-Math.sqrt(.75)*plate;
          const axial=Math.abs(Math.abs(p.x)-.37*length)-.1*length;
          const gap=Math.hypot(Math.max(axial,0),Math.max(radial,0))+Math.min(Math.max(axial,radial),0);
          const j=p.x>0?1:0;
          min[j]=Math.min(min[j],gap);
        }
      }
      out.hip=min.map(n=>+(n*1000).toFixed(3));
    }
    for(const side of sides){
      let shaft=Infinity,cap=Infinity;
      for(const {o,i} of regions[side+'Hand']){
        o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).sub(c).applyQuaternion(inv);
        const rim=Math.max(Math.abs(p.y),Math.sqrt(.75)*Math.abs(p.z)+.5*Math.abs(p.y))-Math.sqrt(.75)*plate;
        cap=Math.min(cap,Math.max(rim,Math.abs(Math.abs(p.x)-.37*length)-.1*length));
        shaft=Math.min(shaft,Math.max(Math.hypot(p.y,p.z)-.016,Math.abs(p.x)-.275*length));
      }
      out[side]=[shaft,cap].map(n=>+(n*1000).toFixed(3));
    }
    return out;
  }
  window.__measure=({solved,pitch,t})=>{
    const raw=window.__reviewPose(solved,pitch,t);
    V.root.updateMatrixWorld(true);
    const J={},Q={},low={},sole={},ends={},handBounds={},pads={};
    for(const n of names){J[n]=vec(V.bones[n].getWorldPosition(p));Q[n]=vec(V.bones[n].getWorldQuaternion(q));}
    const mm=y=>+((y-floorY)*1000).toFixed(3);
    // Project along the moving palm normal rather than the world X axis.
    const axis=prayer ? new T.Vector3(...J.leftHand).sub(new T.Vector3(...J.rightHand)).normalize() : null;
    let leftMin=Infinity,rightMax=-Infinity;
    let armGap=.06;
    for(const [name,verts] of Object.entries(regions)){
      let lo=Infinity;const side=name.startsWith('left')?'left':'right';
      const foot=name.endsWith('Foot'),hand=name.endsWith('Hand');
      if(hand)handBounds[side]={lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]};
      if(foot)for(const k of ['Heel','Tip'])ends[side+k]={n:0,point:new T.Vector3(),min:Infinity};
      for(const v of verts){
        v.o.getVertexPosition(v.i,p);p.applyMatrix4(v.o.matrixWorld);
        if(p.y<lo)lo=p.y;
        if(rings && (name.endsWith('Forearm') || name.endsWith('UpperArm'))){
          for(const {line,r,box} of outline){
            if(!box.containsPoint(p))continue;
            line.closestPointToPoint(p,true,nearest);
            armGap=Math.min(armGap,p.distanceTo(nearest)-r);
          }
        }
        if(v.landmark){const e=ends[side+v.landmark];e.point.add(p);e.n++;e.min=Math.min(e.min,p.y);}
        if(hand){
          if(v.part){
            const key=side+v.part;
            pads[key]=Math.min(pads[key]??Infinity,mm(p.y));
          }
          if(axis){
            const projection=p.dot(axis);
            if(side==='left')leftMin=Math.min(leftMin,projection);
            else rightMax=Math.max(rightMax,projection);
          }
          const a=handBounds[side];
          a.lo[0]=Math.min(a.lo[0],p.x);a.hi[0]=Math.max(a.hi[0],p.x);
          a.lo[1]=Math.min(a.lo[1],p.y);a.hi[1]=Math.max(a.hi[1],p.y);
          a.lo[2]=Math.min(a.lo[2],p.z);a.hi[2]=Math.max(a.hi[2],p.z);
        }
      }
      low[name]=mm(lo);
    }
    for(const [n,e] of Object.entries(ends)){J[n]=vec(e.point.divideScalar(e.n));sole[n]=mm(e.min);}
    return {J,Q,low,sole,handBounds,contact:raw.contact,ang:raw.angV5,err:raw.posErr,wrist:raw.wrist,
      ...(window.__reviewTowel?{towel:window.__reviewTowel}:{}),
      ...(held?{held:palmContact()}:{}),
      ...(weights?{plateGap:clearance()}:{}),
      ...(rings?{ringArmGapMm:+(armGap*1000).toFixed(3)}:{}),
      ...(axis?{palmSeparationMm:+((leftMin-rightMax)*1000).toFixed(3)}:{}),
      ...(raw.v5r2Hands?{pads,fingers:raw.v5r2Hands}:{})};
  };
  return Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,v.length]));
}

export async function measure(recipe,mode='auto'){
  const recipeHash=lf(recipe);
  const version=await inspectModelVersion(recipe);
  const loaded=await loadRecipe(path.resolve(root,recipe)),s=loaded.source,r=loaded.prepared.recipe;
  const specHash=lf(r.spec);
  assert.equal(specHash,r.specSha256Lf);
  if(mode==='auto')mode=s.v5?.garmentFit||s.v5?.grip||s.v5?.grip2||s.v5?.hubGraspHands||s.v5r2?.hands||r.id==='h-towel-isometric-curl'?'v5':'v6';
  assert(['v5','v6'].includes(mode));
  const fps=r.output.fps,N=Math.round(s.timeline.duration*fps);
  // These supine stretches keep only the required head cushion when the floor mat is hidden.
  const mats=(s.props||[]).filter(p=>p.type==='mat'&&!p.block&&p.role!=='yoga-block'&&
    !(['h-open-book','h-supine-cactus-chest'].includes(r.id) && p.required && p.at?.[1]>0 && p.at[1]===p.size?.[2]));
  // Older specs also use mat geometry for raised yoga blocks. The lowest
  // slab defines the floor. Check each raised support independently.
  const floorY=mats.length?Math.min(...mats.map(m=>m.at?.[1]??0)):0;
  const report={pageErrors:[]};
  // Measurements are in world space. Do not run an extra 60 poses to fit a
  // camera we never draw with (notably expensive for palm contact solves).
  const preview={...loaded,source:{...s,camera:{...s.camera,fitTimeline:false}}};
  const scene=await openScene(preview,{size:128,theme:loadTheme(),report});
  try{
    const page=scene.page;
    const dense=process.env.DENSE==='1';
    await page.evaluate(()=>{flareInspector.viewer.animate=()=>{};});
    if(process.env.CHECK_GPU!=='1')assert(await page.evaluate(()=>window.__poseMeasureOnly),'Geometry-only scene was not installed');
    const setup=await install(page,loaded,mode);
    const rings=r.id==='serratus-C' && r.spec!=='drill-anim/specs/serratus-C-lfx4.js';
    const support=['h-db-floor-fly','h-db-floor-press','h-db-floor-pullover','h-db-floor-skull-crusher',
      'h-db-glute-bridge','h-db-sit-up-press','h-db-tate-press','h-straight-leg-table-inverted-row',
      'h-supine-band-leg-press','h-supine-db-serratus-punch','h-table-inverted-curl'].includes(r.id);
    const regions=await page.evaluate(installProbe,{mode,floorY,dense,support,rings,prayer:r.id==='t-neck-wrist-finger-wakeup',chest:r.id==='chest-B'||rings,
      held:['h-db-floor-pullover','h-db-glute-bridge'].includes(r.id)?s.props.find(p=>p.type==='dumbbell'):null,
      weights:r.id==='h-db-hang-clean' ? s.props : ['h-db-tate-press','h-db-sit-up-press'].includes(r.id) ? s.props.filter(p=>p.type==='dumbbell') : null,
      indexedOnly:rings || (r.id==='h-db-plank-drag' && r.spec!=='drill-anim/specs/h-db-plank-drag.js')});
    console.log(r.id,mode,'scene ready',new Date().toISOString());
    const frames=[];
    // Avoid sending the entire timeline over Playwright for each frame.
    // Clone in the scene so the solver still receives independent inputs.
    const template=await page.evaluateHandle(source=>source,s);
    let warm=null;
    for(let f=0;f<=N;f++){
      const t=f/fps;
      const snapshot=await template.evaluateHandle(source=>structuredClone(source));
      let st;
      try{st=await stageAt(page,snapshot,t,warm)}
      finally{await snapshot.dispose()}
      warm=st.x;
      const pitch={};
      if(mode==='v6')for(const side of sides){
        const channel=s.v6?.forefoot?.[side];
        if(channel)pitch[side+'Toe']=sampleTrack(s.timeline.tracks[channel],s.timeline.duration,t);
      }
      const sample=await page.evaluate(data=>window.__measure(data),{solved:s.v5?.segmentedSpine?{x:st.x,time:t}:null,pitch,t});
      if(f===0&&s.wristDb?.singleHeadOnly){
        setup.fixedMeshes=await visibleFixedMeshes(page);
      }
      if(['obliques-B','obliques-C','rotator-cuff-B','rotator-cuff-C'].includes(r.id)||r.id==='h-band-pallof'||r.id==='h-band-stepout'||r.id==='h-band-triceps-pressdown'){
        sample.anchor=await page.evaluate(()=>{
          const handle=__props.list.find(o=>o.userData.spec?.type==='dHandle');
          return __props.anchors[handle.userData.spec.name||'handle'].toArray();
        });
      }
      if(r.id==='quadriceps-C'){
        sample.machine=await page.evaluate(()=>{
          const {rg,hub}=__props.list[0].userData;
          return {roller:rg.position.toArray(),hub:hub.position.toArray()};
        });
      }
      const H=Object.fromEntries(Object.entries(st.joints).filter(([k])=>/Palm|Elbow|Wrist|Toe|Heel|Knee|Ankle|Hip|Shoulder/.test(k)));
      frames.push({f,warn:st.warn??[],H,...sample});
    }
    await template.dispose();
    assert.deepEqual(report.pageErrors,[]);
    assert.equal(lf(r.spec),specHash,'Spec changed during measurement');
    assert.equal(lf(recipe),recipeHash,'Recipe changed during measurement');
    const evidence={id:r.id,mode,fps,N,floorY,dense,geometryOnly:process.env.CHECK_GPU!=='1',recipe,spec:r.spec,specHash,recipeHash,
      sourceHash:loaded.pinned.sha256,version,setup,regions,props:s.props,frames};
    JSON.stringify(evidence,(_,v)=>{if(typeof v==='number')assert(Number.isFinite(v));return v;});
    return evidence;
  }finally{await scene.browser.close();}
}

async function main(){
  const [output,...jobs]=process.argv.slice(2);
  assert(output&&jobs.length,'node tools/motion-review/measure.mjs <directory> <recipe>... [v5 or v6 via MODEL]');
  const cfg=config();
  assert.equal(cfg.app_url,'http://127.0.0.1:'+cfg.app_port);
  // The inspection viewer normally draws the whole scene on startup. Keep its model,
  // pose solver and all correction wrappers, but skip the final WebGL draw in this
  // private, short-lived Vite instance. CHECK_GPU=1 compares with the stock viewer.
  const geometryOnly={name:'pose-audit-geometry',enforce:'pre',transform(code,id){
    if(!id.endsWith('/src/viewer-armfix-r1.js'))return;
    const init=/this\.renderer\s*=\s*new THREE\.WebGLRenderer\([^;]+;/;
    if(!init.test(code))throw Error('Viewer initialization changed');
    // The legacy grasp adapter samples the posed hands in the scene callbacks.
    // Preserve both callbacks and the matrix update without submitting triangles.
    return code.replace(init,match=>match+'\nthis.renderer.render=(scene,camera)=>{scene.updateMatrixWorld(true);camera?.updateMatrixWorld?.(true);scene.onBeforeRender?.(this.renderer,scene,camera,null);scene.onAfterRender?.(this.renderer,scene,camera)};window.__poseMeasureOnly=true;');
  }};
  const server=await createServer({configFile:path.join(root,'vite.config.js'),logLevel:'error',plugins:process.env.CHECK_GPU==='1'?[]:[geometryOnly],
    server:{host:'127.0.0.1',port:Number(cfg.app_port),strictPort:true,open:false,watch:null}});
  try{
    await server.listen();
    fs.mkdirSync(output,{recursive:true});
    for(const job of jobs){
      const start=Date.now();
      const data=await measure(job,process.env.MODEL??'auto');
      const target=path.join(output,path.basename(data.spec,'.js')+'-'+data.mode+'.json');
      fs.writeFileSync(target,JSON.stringify(data),{flag:'wx'});
      console.log(data.id,data.mode,data.N,'frames + endpoint',data.frames.filter(x=>x.warn?.length).length,'warnings',Math.round((Date.now()-start)/100)/10+'s');
    }
  }finally{await server.close();}
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await main();
