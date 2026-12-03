// Quantify V5 clearances for full-range doorway pulls. Uses the existing armfix CPU pose solver,
// V5 posing, exact prop builder bounds and the frozen bar grasp source. No graphics context.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import vm from 'node:vm';
import * as T from 'three';
import { prepareRecipe } from '../../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from '../../full-body-gaps-r1/sample-rig.mjs';
import { measureSelfInPage } from '../../self-collision-r1/self-collision-audit.mjs';
import { verify as frozenHands } from '../../body-v3/webxr-wrist-join-r1/loader.mjs';
import { loadCrotchFix, resolveCrotchFix } from '../../v5/crotchfix-default.mjs';
import { applyCrotchFixV5 } from '../../v5/runtime/crotchfix-v5-r1.js';

const [recipePath, outputPath, strideText = '1'] = process.argv.slice(2);
if (!recipePath || !outputPath) throw Error('Usage: measure.mjs RECIPE OUT_JSON [FRAME_STRIDE]');
const stride = Number(strideText);
if (!Number.isFinite(stride) || stride <= 0) throw Error('Frame stride must be positive');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const mm = v => Number.isFinite(v) ? +(v * 1000).toFixed(3) : null;
const visible = o => { for (let p=o; p; p=p.parent) if (!p.visible) return false; return true; };
const { spec, recipe } = await prepareRecipe(recipePath);
const rig = await createRigSampler();
const scene = new T.Scene();
scene.add(rig.scene);
const viewer = { scene, coach: rig.scene, motion: rig.motion, renderer: { shadowMap: {} }, camera: new T.PerspectiveCamera() };
globalThis.window = { __toonT: T };
globalThis.location = { search: '' };
globalThis.flareInspector = { viewer };
const V = (...xyz) => new T.Vector3(...xyz);
const wp = (bone) => bone.getWorldPosition(V());
const q = (bone) => bone.getWorldQuaternion(new T.Quaternion());
const unitFrame = bone => new T.Matrix4().compose(wp(bone),q(bone),V(1,1,1));

rig.engine.applyAt(spec, 0, null);
const frozen = frozenHands();
const hubHand = {};
rig.scene.traverse(o => { if (o.isBone && /^(left|right)Hand$/.test(o.name)) hubHand[o.name] = o; });
const fists = {};
for (const side of ['left', 'right']) {
  const hand = frozen.recipe.meshes.hands[side];
  const local = new T.Matrix4().set(...frozen.recipe.neutralFrames[side].webCanonicalToHandLocalRowMajor);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(hand.vertices.flatMap(v=>v.canonicalRest),3));
  geometry.setIndex(hand.retainedIndex); geometry.computeVertexNormals();
  geometry.applyMatrix4(local);
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial());
  mesh.name=side+'Hand';
  mesh.matrixAutoUpdate = false;
  fists[side] = mesh;
}
window.__webxrWristJoin = { active: true, meshes: { hands: fists }, sample(callback) {
  for (const side of Object.keys(fists)) fists[side].matrix.copy(unitFrame(hubHand[side+'Hand']));
  callback();
} };

const hook = registerHooks({resolve(n, c, next) {
  return next(n === 'three/addons/GLTFLoader.js' ? 'three/addons/loaders/GLTFLoader.js' : n, c);
}});
const model = fs.readFileSync(new URL('../../v5/runtime/model/coach-v3r3-wristfix.glb',import.meta.url));
let setup;
try {
  const { installV5 } = await import('../../v5/runtime/v5-hub.js');
  setup = await installV5({ glb:model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),
    groundShadow:false, hubGraspHands:spec.v5.hubGraspHands });
} finally { hook.deregister(); }
const v5 = window.__v5;
const route = resolveCrotchFix({ id:recipe.id, recipe, source:spec });
if (route.version) applyCrotchFixV5({root:v5.root,patch:loadCrotchFix(route.version).patch});

for (const file of ['props.js','props-chair.js']) {
  const source=fs.readFileSync(new URL('../../../drill-anim/page/'+file,import.meta.url),'utf8');
  vm.runInNewContext(source,{window,flareInspector});
}
const theme={props:{base:'#454850',rim:'#eeeeee'}};
const props=spec.props.map(record=>window.__props.add(theme,record));
scene.updateMatrixWorld(true);
const solidParts=['leftJamb','rightJamb','lintel','leftMount','rightMount'];
const seatParts=['stepSeat','stepApron','stepLeg1','stepLeg2','stepLeg3','stepLeg4','stepRail1','stepRail2'];
const boxes=props.flatMap((object,index) => {
  if (!index) return [];
  return object.children.map((child,i)=>({ name:index<=solidParts.length ? solidParts[index-1] : seatParts[i],
    bounds:new T.Box3().setFromObject(child,true), min:Infinity, at:null,
    triangleCrossings:0, crossingFrames:new Set() }));
});
const lintel=boxes.find(box=>box.name==='lintel');
if (!lintel) throw Error('Missing doorway lintel');
const rod=props[0].children[0];
const rodCenter=rod.getWorldPosition(V());
const rodRadius=rod.geometry.parameters.radiusTop;
const rodLength=rod.geometry.parameters.height;
const rodSegments=rod.geometry.parameters.radialSegments;
const rodPose=new T.Matrix4().copy(rod.matrixWorld).invert();
const sector=2*Math.PI/rodSegments;
const rodGap=p=>{
  const point=V().copy(p).applyMatrix4(rodPose);
  const a=Math.atan2(point.x,point.z);
  const t=((a%sector)+sector)%sector-sector/2;
  const dx=Math.hypot(point.x,point.z)-rodRadius*Math.cos(sector/2)/Math.cos(t);
  const dy=Math.abs(point.y)-rodLength/2;
  return Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0);
};
const actualMeshes=[];
const dominant=(mesh,vertex)=>{
  const {skinIndex,skinWeight}=mesh.geometry.attributes;
  let slot=0;
  for(let j=1;j<4;j++) if(skinWeight.getComponent(vertex,j)>skinWeight.getComponent(vertex,slot)) slot=j;
  return mesh.skeleton.bones[skinIndex.getComponent(vertex,slot)]?.name || '';
};
function trackMesh(mesh, fistSide=null) {
  const {geometry:g}=mesh,ids=new Set(); const tris=[];
  const ranges=Array.isArray(mesh.material) ? g.groups.filter(r=>mesh.material[r.materialIndex]?.visible!==false) :
    [{start:0,count:g.index.count}];
  for(const {start,count} of ranges)for(let i=start;i<start+count;i++){
    const index=g.index.getX(i); ids.add(index); tris.push(index);
  }
  const vertices=[...ids].sort((a,b)=>a-b);
  const regions=Object.fromEntries(vertices.map(i=>[i,fistSide?fistSide+'Fist':dominant(mesh,i)]));
  actualMeshes.push({mesh,fistSide,vertices,regions,tris,
    positions:new Float64Array(g.attributes.position.count*3)});
}
v5.root.traverse(o=>{ if(o.isSkinnedMesh && visible(o) && !o.userData.__outline) trackMesh(o); });
for(const [side,mesh] of Object.entries(fists)) trackMesh(mesh,side);

const skinPoint=V(),triangle=new T.Triangle();
function framePass(frame,warm) {
  const solved = rig.engine.applyAt(spec,frame/30,warm);
  const diag = v5.pose();
  const feet = {left:{min:Infinity,patch:[]},right:{min:Infinity,patch:[]}};
  const head=wp(v5.bones.head), headQ=q(v5.bones.head).invert();
  let headTop=-Infinity, chinY=Infinity, floorY=Infinity, nonGrip=Infinity;
  const local=V();
  const grips = {left:{minimum:Infinity,contacts:0},right:{minimum:Infinity,contacts:0}};
  for (const {mesh,fistSide,vertices,regions,tris,positions} of actualMeshes) {
    const matrix = fistSide ? v5.hubGrasp.posedMatrix(mesh,v5.bones) : mesh.matrixWorld;
    if (mesh.isSkinnedMesh) mesh.skeleton.update();
    for (const i of vertices) {
      const part=regions[i], footSide=/^leftFoot|^rightFoot/.test(part) ? part.replace(/Foot.*/,'') : null;
      if (fistSide) skinPoint.fromBufferAttribute(mesh.geometry.attributes.position,i);
      else mesh.getVertexPosition(i,skinPoint);
      skinPoint.applyMatrix4(matrix);
      const {x,y,z}=skinPoint, at=i*3;
      positions[at]=x; positions[at+1]=y; positions[at+2]=z;
      floorY=Math.min(floorY,y);
      if (footSide) {
        feet[footSide].min=Math.min(feet[footSide].min,y);
        feet[footSide].patch.push([x,y,z]);
      }
      if (/^head/i.test(part)) {
        headTop=Math.max(headTop,y);
        // The chin is on the lower, front central face in the posed head frame.
        local.copy(skinPoint).sub(head).applyQuaternion(headQ);
        if (Math.abs(local.x) <= .034 && local.z>=.058 && local.y<.015) chinY=Math.min(chinY,y);
      }
      if (fistSide || (Math.abs(x-rodCenter.x)<rodLength/2+.04 && Math.hypot(y-rodCenter.y,z-rodCenter.z)<.15)) {
        const signed=rodGap(skinPoint);
        if (fistSide) {
          grips[fistSide].minimum=Math.min(grips[fistSide].minimum,signed);
          if (Math.abs(signed)<.002) grips[fistSide].contacts++;
        } else nonGrip=Math.min(nonGrip,signed);
      }
      for (const box of boxes) {
        const {min,max}=box.bounds;
        const dx=Math.max(min.x-x,x-max.x), dy=Math.max(min.y-y,y-max.y), dz=Math.max(min.z-z,z-max.z);
        const closest=Math.max(dx,dy,dz);
        if (closest>=box.min) continue;
        const dist=Math.hypot(Math.max(dx,0),Math.max(dy,0),Math.max(dz,0))+Math.min(closest,0);
        if (dist<box.min) { box.min=dist; box.at={frame,mesh:mesh.name,part,point:[x,y,z]}; }
      }
    }
    for(let i=0;i<tris.length;i+=3) {
      const a=3*tris[i],b=3*tris[i+1],c=3*tris[i+2];
      const lowX=Math.min(positions[a],positions[b],positions[c]), highX=Math.max(positions[a],positions[b],positions[c]);
      const lowY=Math.min(positions[a+1],positions[b+1],positions[c+1]), highY=Math.max(positions[a+1],positions[b+1],positions[c+1]);
      const lowZ=Math.min(positions[a+2],positions[b+2],positions[c+2]), highZ=Math.max(positions[a+2],positions[b+2],positions[c+2]);
      for(const box of boxes) {
        const {min,max}=box.bounds;
        if(lowX>max.x||highX<min.x||lowY>max.y||highY<min.y||lowZ>max.z||highZ<min.z)continue;
        triangle.a.fromArray(positions,a);triangle.b.fromArray(positions,b);triangle.c.fromArray(positions,c);
        if(box.bounds.intersectsTriangle(triangle)){
          box.triangleCrossings++;box.crossingFrames.add(frame);
        }
      }
    }
  }
  for (const foot of Object.values(feet)) {
    const ids=foot.patch.filter(p=>p[1]<=foot.min+.002);
    foot.patch=ids.reduce((acc,p)=>acc.map((v,i)=>v+p[i]/ids.length),[0,0,0]);
    foot.gapMm=mm(foot.min-(spec.pullUp.assisted?props.at(-1).userData.spec.height:0));
    delete foot.min;
  }
  const hands={};
  for(const side of ['left','right']) {
    hands[side]=wp(v5.bones[side+'Hand']).toArray();
    grips[side].minimumMm=mm(grips[side].minimum);
    delete grips[side].minimum;
  }
  return {warm:solved.x,row:{frame,t:frame/30,elbowKneeDegrees:diag.angV5,wristSwingDegrees:diag.wrist.swing,wristTwistDegrees:diag.wrist.theta,
    wristPins: hands, feet, floorGapMm:mm(floorY), nonGripBarGapMm:mm(nonGrip),
    grips, chinOverShaftMm:mm(chinY-rodCenter.y-rodRadius), headTopMm:mm(headTop),
    headTopToLintelVerticalMm:mm(lintel.bounds.min.y-headTop),pose:{pelvis:diag.p,q:diag.q}}};
}
const result=[];
let warm=null, initialVertices, meshSeamMm;
const frameCount=Math.round(spec.timeline.duration*30);
const frames=[...new Set([...Array.from({length:Math.floor(frameCount/stride)+1},(_,i)=>i*stride),frameCount])];
const surfacesByVertexCount=new Map([[25861,'skin'],[28571,'shirt'],[39501,'pants'],[2247,'sock'],
  [13398,'skin'],[12006,'shoe'],[9414,'shoe'],[4138,'shoe']]);
function coarseRegion(name) {
  if (/^(left|right)Fist$/.test(name)) return name.replace('Fist','Hand');
  const limb=name.match(/^(left|right)(Hand|Forearm|UpperArm|Thigh|Shin|Foot)/);
  if (limb) return limb[1]+limb[2];
  return /head|neck/i.test(name)?'head':'torso';
}
function nearestSurface(region,[x,y,z]) {
  let nearest=Infinity,material;
  for (const {mesh,fistSide,regions,vertices,positions} of actualMeshes) {
    for (const vertex of vertices) {
      if (coarseRegion(regions[vertex])!==region) continue;
      const i=vertex*3,d=(positions[i]-x)**2+(positions[i+1]-y)**2+(positions[i+2]-z)**2;
      if(d<nearest){nearest=d;material=fistSide?'frozen fist':surfacesByVertexCount.get(mesh.geometry.attributes.position.count);}
    }
  }
  return {material,gapMm:mm(Math.sqrt(nearest))};
}
function selfProbe() {
  const coach=viewer.coach;
  viewer.coach={
    updateWorldMatrix:(...args)=>v5.root.updateWorldMatrix(...args),
    traverse:fn=>{
      v5.root.traverse(object=>{ if(!object.userData.__outline)fn(object); });
      for (const mesh of Object.values(fists)){
        mesh.matrixWorld.copy(v5.hubGrasp.posedMatrix(mesh,v5.bones));
        fn(mesh);
      }
    },
  };
  try {
    const pairs=measureSelfInPage({}).pairs;
    for (const [pair, data] of Object.entries(pairs)) {
      const [from,to]=pair.split('>');
      data.source=nearestSurface(from,data.at);
      data.target=nearestSurface(to,data.at);
    }
    return pairs;
  } finally { viewer.coach=coach; }
}
const selfFrames=new Set([...spec.keyFrames.map(t=>Math.round(t*30)), ...Array.from({length:Math.floor(frameCount/15)+1},(_,i)=>i*15)]);
for (const frame of frames) {
  const state=framePass(frame,warm);
  warm=state.warm;
  if (frame===0) initialVertices=actualMeshes.map(m=>new Float64Array(m.positions));
  if (frame===frameCount) {
    let max=0;
    for(let i=0;i<actualMeshes.length;i++){
      const {vertices,positions}=actualMeshes[i],initial=initialVertices[i];
      for(const vertex of vertices){
        const j=3*vertex;
        max=Math.max(max,Math.hypot(positions[j]-initial[j],positions[j+1]-initial[j+1],positions[j+2]-initial[j+2]));
      }
    }
    meshSeamMm=mm(max);
  }
  if (selfFrames.has(frame)) state.row.bodyScreen=selfProbe();
  result.push(state.row);
}
const first=result[0];
const phase=spec.pullUp;
const nearest = target=>result.reduce((a,b)=>Math.abs(b.t-target)<Math.abs(a.t-target)?b:a);
function maxDrift(values){ const a=V(...values[0]);return mm(Math.max(...values.map(v=>a.distanceTo(V(...v))))); }
const min=(map)=>Math.min(...result.map(map).filter(Number.isFinite));
const max=(map)=>Math.max(...result.map(map).filter(Number.isFinite));
const report={
  actionId:recipe.id,spec:recipe.spec,specSha256Lf:recipe.specSha256Lf,
  productionModelSha256:sha256(model),
  frozenHandSha256:Object.fromEntries(Object.entries(frozen.sourcePins.hands).map(([side,value])=>[side,value.sha256])),
  rig:setup, measuredFPS:30/stride,frames:result.length,
  sideMetrics:Object.fromEntries(['left','right'].map(side=>[side,{
    wristPinDriftMm:maxDrift(result.map(r=>r.wristPins[side])),
    gripMinMm:min(r=>r.grips[side].minimumMm),
    gripNearVerticesMin:min(r=>r.grips[side].contacts),
    footGapMm:[min(r=>r.feet[side].gapMm),max(r=>r.feet[side].gapMm)],
    footPatchDriftMm:maxDrift(result.map(r=>r.feet[side].patch)),
    wristSwingMaxDeg:max(r=>Math.abs(r.wristSwingDegrees[side])),
    wristTwistMaxDeg:max(r=>Math.abs(r.wristTwistDegrees[side])),
    elbowBottomDeg:+first.elbowKneeDegrees[side+'Elbow'].toFixed(2),
    elbowTopDeg:+nearest((phase.top+phase.lower)/2).elbowKneeDegrees[side+'Elbow'].toFixed(2),
    kneeAngleDeg:[+min(r=>r.elbowKneeDegrees[side+'Knee']).toFixed(2),
      +max(r=>r.elbowKneeDegrees[side+'Knee']).toFixed(2)],
  }])),
  floorGapMm:min(r=>r.floorGapMm),
  nonGripBarGapMm:min(r=>r.nonGripBarGapMm),
  chinOverTopOfBarMm:max(r=>r.chinOverShaftMm),
  lintelUndersideHeightMm:mm(lintel.bounds.min.y),
  headTopToLintelVerticalMinMm:min(r=>r.headTopToLintelVerticalMm),
  meshSeamMaxMm: meshSeamMm,
  selfCollisionSampledFrames: result.filter(r=>r.bodyScreen).map(r=>r.frame),
  selfCollisionCandidates: result.flatMap(r=>Object.entries(r.bodyScreen??{}).map(([pair,value])=>({frame:r.frame,pair,...value})))
    .sort((a,b)=>b.dmax-a.dmax).slice(0,25),
  fixture:boxes.map(({name,bounds,min,at,triangleCrossings,crossingFrames})=>({
    name,lower:bounds.min.toArray(),upper:bounds.max.toArray(),closestMm:mm(min),at,triangleCrossings,frames:[...crossingFrames]
  })),
  scope:'CPU resampling using production V5 pose transfer, cut for the actual frozen grasp meshes and fitted wrist transitions. Axis-aligned fixture triangle intersections plus signed vertex distances, and polygon signed vertex distance to the 32 mm rod. Chin is the minimum visible vertex in the lower central face region. Self-contact uses the existing nearest-normal screen on the V5 surface at phase checkpoints; its candidates require inspection. Floor and support geometry are not a force measurement.',
};
fs.writeFileSync(outputPath,JSON.stringify({...report,samples:result},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(report,null,2));
