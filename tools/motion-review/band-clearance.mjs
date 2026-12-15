// Offline V6 straight-band audit. Run from the Pose-Hub worktree.
// node tools/motion-review/band-clearance.mjs <dense/...-v6.json> <surface/...-band.json>
// Foot or shin anchors, or a fixed chair attachment. Reads the dense file without editing it.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const here = file => pathToFileURL(path.resolve(file)).href;
const T = await import(here('node_modules/three/build/three.module.js'));
const { setup } = await import(here('tools/motion-review/surface.mjs'));
const [, , input, output] = process.argv;
const data = fs.readFileSync(input), record = JSON.parse(data);
const singleKnee=record.id==='quadriceps-B';
const chair=record.id==='h-band-hip-ir';
const post=record.id==='t-spanish-squat';
if (!record.dense || record.mode !== 'v6' || (!chair && !post && !singleKnee && record.id !== 'glute-max-B')) throw Error('Expected a supported dense V6 action');
const bands = record.props.filter(p => p.type === 'band');
if(singleKnee) {
  if (![4,8].includes(bands.length) || bands.some(p=>p.sag || !p.r))
    throw Error('Expected four knee strands or one continuous knee loop');
} else if(post) {
  if(bands.length<8 || bands.length%2 || bands.some(p=>p.sag || !p.r)) throw Error('Expected paired knee loops');
} else if (bands.length !== 2 || bands.some(p => p.sag || (chair ? !Array.isArray(p.from) : !p.from.bone) || !p.to.bone)) throw Error('Expected two straight anchored strands');
if(chair){
  const seat=record.props.find(p=>p.type==='chair');
  if(!seat || seat.yaw)throw Error('Expected a forward-facing chair');
  // Local front left leg, matching drill-anim/page/props-chair.js.
  const x=seat.at[0]+seat.width/2-.027, z=seat.at[2]+seat.depth/2-.027;
  for(const {from:[a,b,c]} of bands){
    if(Math.abs(a-x)>.017||Math.abs(c-z)>.017||b<0||b>seat.height-.045)throw Error('Detached chair anchor');
  }
}
const { apply, geo } = await setup();
const V = p => new T.Vector3(...p);
const q = p => new T.Quaternion(...p).normalize();
const mesh = geo.map(({mesh,parts}) => {
  const target = parts.map(k => /Shin|Foot|Toe|Thigh|Knee|Patella/.test(k));
  const g = mesh.geometry, index = g.index?.array ?? Array.from(parts.keys());
  const triangles = [], points = new Map();
  for (let i=0; i<index.length; i+=3) {
    const a=index[i], b=index[i+1], c=index[i+2];
    if (!target[a] && !target[b] && !target[c]) continue;
    for (const j of [a,b,c]) if (!points.has(j)) points.set(j, new T.Vector3());
    triangles.push(new T.Triangle(points.get(a),points.get(b),points.get(c)));
  }
  return {mesh,points,triangles};
}).filter(g => g.triangles.length);
const toHub = n => n.replace('Foot','Ankle').replace('Shin','Knee');
function pt(f,p) {
  if (Array.isArray(p) && (chair || post || singleKnee)) return V(p);
  if (!/^(left|right)(Foot|Shin)$/.test(p.bone)) throw Error('Unknown band anchor ' + p.bone);
  // props.js P.pt reads the original Hub coach. Its shin and foot rotations pass through both pose drivers.
  return V(p.offset).applyQuaternion(q(f.Q[p.bone])).add(V(f.H[toHub(p.bone)]));
}
function measure(f) {
  apply(f);
  for (const {mesh:m,points} of mesh) for (const [i,v] of points) m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
  const lines = bands.map(s => new T.Line3(pt(f,s.from),pt(f,s.to)));
  const readings = lines.map((line,i) => {
    const r = bands[i].r || .008, len = line.distance(), dir = line.delta(new T.Vector3()).normalize();
    const ray = new T.Ray(line.start,dir);
    const mid = line.getCenter(new T.Vector3());
    const curve = new T.QuadraticBezierCurve3(line.start,mid,line.end);
    const tube = new T.TubeGeometry(curve,24,r,8), pos = tube.attributes.position;
    const ends = [line.start,line.end];
    const samples = [];
    for (const [k,p] of ends.entries()) {
      samples.push({k,p,j:-1,d:Infinity});
      for(let j=0; j<8; j++) samples.push({k,j,p:new T.Vector3().fromBufferAttribute(pos,k*24*9+j),d:Infinity});
    }
    const z = new T.Vector3(), normal = new T.Vector3(), diff = new T.Vector3();
    // Check the cylinder axis and all eight longitudinal edges, including both rims.
    const paths = [ray,...samples.slice(1,9).map(v => new T.Ray(v.p,dir))];
    let closest=Infinity;
    const hit=new T.Vector3();
    const edge=(a,b)=>{
      const d=ray.distanceSqToSegment(a,b,hit);
      const along=hit.distanceTo(ray.origin);
      if (along<len && d<closest) closest=Math.max(0,d);
    };
    const hits = paths.map(() => 0);
    for (const {triangles} of mesh) for (const tri of triangles) {
      const {a,b,c}=tri;
      const x0=Math.min(a.x,b.x,c.x), y0=Math.min(a.y,b.y,c.y), z0=Math.min(a.z,b.z,c.z);
      const x1=Math.max(a.x,b.x,c.x), y1=Math.max(a.y,b.y,c.y), z1=Math.max(a.z,b.z,c.z);
      for (let k=0;k<2;k++) {
        const p=ends[k], reach=Math.sqrt(samples[k*9].d)+2*r+.001;
        if (p.x<x0-reach || p.x>x1+reach || p.y<y0-reach || p.y>y1+reach || p.z<z0-reach || p.z>z1+reach) continue;
        for (let n=k*9;n<k*9+9;n++) {
          const v=samples[n], d=tri.closestPointToPoint(v.p,z).distanceToSquared(v.p);
          if (d>=v.d) continue;
          v.d=d;
          v.side=diff.subVectors(v.p,z).dot(tri.getNormal(normal))<0?-1:1;
        }
      }
      // Bound the distance to the whole segment, not just the rim vertices.
      // A nearest point lies on an end face, on a triangle edge, or at an intersection.
      const limit=Math.max(r,Math.sqrt(Math.min(closest,samples[0].d,samples[9].d)));
      if (x1<Math.min(line.start.x,line.end.x)-limit || x0>Math.max(line.start.x,line.end.x)+limit ||
          y1<Math.min(line.start.y,line.end.y)-limit || y0>Math.max(line.start.y,line.end.y)+limit ||
          z1<Math.min(line.start.z,line.end.z)-limit || z0>Math.max(line.start.z,line.end.z)+limit) continue;
      edge(a,b);edge(b,c);edge(c,a);
      for (let j=0;j<paths.length;j++) if (paths[j].intersectTriangle(a,b,c,false,z) && z.distanceTo(paths[j].origin)<len) hits[j]++;
    }
    const mm = s => Math.sqrt(s.d)*1000*s.side;
    const rim = k => Math.min(...samples.filter(s=>s.k===k && s.j>=0).map(mm));
    tube.dispose();
    const minAxis=hits[0] ? 0 : Math.sqrt(Math.min(closest,samples[0].d,samples[9].d));
    return {
      gap:1000*(minAxis-r), length:len*1000, from:mm(samples[0]), to:mm(samples[9]),
      fromRim:rim(0), toRim:rim(1), axisCross:hits[0], edgeCross:hits.slice(1).reduce((a,b)=>a+b),
    };
  });
  if(singleKnee) return {
    gaps:readings.map(r=>r.gap),
    pull:[readings[0].length,readings.at(readings.length===4 ? 1 : -1).length],
  };
  // Minimum distance between the strand axes, including a possible interior minimum.
  if (post) {
    const half=lines.length/2;
    const gaps=lines.slice(0,half).flatMap(a=>lines.slice(half).map(b=>spacing(a,b)));
    return {bands:readings,axisSpacing:1000*Math.min(...gaps)};
  }
  return {bands:readings,axisSpacing:1000*spacing(...lines)};
}
function spacing(a,b) {
  const lines=[a,b], u=a.delta(new T.Vector3()), v=b.delta(new T.Vector3()), w=a.start.clone().sub(b.start);
  const A=u.dot(u), B=u.dot(v), C=v.dot(v), D=u.dot(w), E=v.dot(w), det=A*C-B*B;
  const h=(B*E-C*D)/det, t=(A*E-B*D)/det;
  const interior=h>=0&&h<=1&&t>=0&&t<=1 ? w.addScaledVector(u,h).addScaledVector(v,-t).length() : Infinity;
  const ends=lines.flatMap((line,k)=>[line.start,line.end].map(p=>lines[1-k].closestPointToPoint(p,true,new T.Vector3()).distanceTo(p)));
  return Math.min(interior,...ends);
}
const source=createHash('sha256').update(data).digest('hex');
const cache=new Map();
if(record.frames.length!==record.N+1) throw Error('Incomplete band cycle');
const frames=record.frames.map((f,index)=>{
  if(f.f!==index) throw Error('Band frame sequence');
  for(const s of ['left','right']){
    const toe=V([0,0,.18]).applyQuaternion(q(f.Q[s+'Foot'])).add(V(f.H[s+'Ankle']));
    if(toe.distanceTo(V(f.H[s+'Toe']))>1e-5 ||
       V(f.J[s+'Foot']).distanceTo(V(f.H[s+'Ankle']))>1e-5 ||
       V(f.J[s+'Shin']).distanceTo(V(f.H[s+'Knee']))>1e-5) throw Error('Hub and V6 leg transforms diverged');
  }
  const key=JSON.stringify([f.J,f.Q,f.H.leftKnee,f.H.rightKnee,f.H.leftAnkle,f.H.rightAnkle]);
  if(!cache.has(key)) cache.set(key,measure(f));
  return {f:f.f,...cache.get(key)};
});
fs.writeFileSync(output,JSON.stringify({source,frames},(_,v)=>{
  if(typeof v!=='number') return v;
  if(!Number.isFinite(v)) throw Error('Non-finite band result');
  return +v.toFixed(5);
}),{flag:'wx'});
console.log(frames.length,'frames including endpoint,',cache.size,'distinct poses');
