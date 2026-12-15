// Run from the checkout: node tools/motion-review/nordic-roller.mjs dense.json [0,135]
// Geometric support test only. Rebuild the actual bench, wall, brackets
// and 32-sided roller. No forces, friction or load capacity are inferred.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
const url = p => pathToFileURL(path.resolve(p)).href;
const { setup } = await import(url('tools/motion-review/surface.mjs'));
const T = await import(url('node_modules/three/build/three.module.js'));
const [input, selection] = process.argv.slice(2);
const raw = fs.readFileSync(input);
const data = JSON.parse(raw);
const paused = data.id === 'h-anchored-nordic-eccentric-pause';
if (data.mode !== 'v6' || (!paused && data.id !== 'h-floor-nordic-hand-reset') || !data.dense) throw Error('V6 Nordic required');
const { geo, apply } = await setup();
const scene = new T.Scene();
const ctx = { window: { __toonT: T }, flareInspector: { viewer: { scene } } };
for (const file of ['props.js', 'props-chair.js']) {
  vm.runInNewContext(fs.readFileSync('drill-anim/page/' + file, 'utf8'), ctx);
}
const boxes = [];
let roller;
for (const prop of data.props) {
  // The front catch cushion is checked separately against the palm surfaces.
  if (prop.type === 'mat' || (paused && prop.type === 'wall' && prop.at[2] === .93)) continue;
  const group = ctx.window.__props.add({ props: { base: '#999999', rim: '#dddddd' } }, prop);
  group.updateMatrixWorld(true);
  group.traverse(o => {
    if (!o.isMesh) return;
    const box = new T.Box3().setFromObject(o);
    if (prop.type === 'foamRoller') roller = { prop, box };
    else boxes.push(box);
  });
}
if (boxes.length !== (paused ? 15 : 13) || !roller || roller.prop.length !== .49) throw Error('Unexpected support geometry');

// Every triangle with any vertex behind this plane is included in
// the rear envelope, with ALL three vertices. Every other triangle
// clears the equipment along Z. Positive box margins prove separation.
const cut = -.28;
const frontMargin = cut - Math.max(roller.box.max.z, ...boxes.map(b => b.max.z));
if (frontMargin <= 0) throw Error('Support extends past the split plane');
const separation = (a, b) => Math.max(...['x','y','z'].flatMap(k=>[a.min[k]-b.max[k],b.min[k]-a.max[k]]));
for (const g of geo) g.xyz = g.parts.map(() => new T.Vector3());
const lower = roller.box.min.y, mid = roller.prop.at[2], r = roller.prop.r;
function pose(f) {
  apply(f);
  const envelope = new T.Box3();
  const gaps = [Infinity,Infinity], spots = [null,null];
  for (const { mesh, parts, xyz } of geo) {
    let behind = false;
    for (let i=0; i<parts.length; i++) {
      const p = mesh.getVertexPosition(i,xyz[i]).applyMatrix4(mesh.matrixWorld);
      if (p.z >= cut) continue;
      behind = true;
      if (!parts[i].endsWith('Foot') || Math.abs(p.x) >= roller.prop.length/2) continue;
      const side = parts[i] === 'leftFoot' ? 0 : 1;
      // Distance to a point on the lowermost 32-gon facet bounds the
      // true heel gap from above. The envelope bounds it from below.
      const dz = Math.abs(p.z-mid), dy = lower-p.y;
      const a = r * Math.sin(Math.PI/16), b = r * (1-Math.cos(Math.PI/16));
      const t = Math.max(0,Math.min(1,(a*dz-b*dy)/(a*a+b*b)));
      const dist = Math.hypot(dz-t*a,dy+t*b);
      if (dist < gaps[side]) { gaps[side] = dist; spots[side] = p.toArray(); }
    }
    if (!behind) continue;
    const idx = mesh.geometry.index.array;
    for (let i=0; i<idx.length; i+=3) {
      const a = xyz[idx[i]], b = xyz[idx[i+1]], c = xyz[idx[i+2]];
      if (Math.min(a.z,b.z,c.z) >= cut) continue;
      envelope.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    }
  }
  const mm = d => +(d*1000).toFixed(4);
  if (!spots[0] || !spots[1]) throw Error('Both heels required');
  return {
    rollerLower: mm(Math.min(frontMargin, lower-envelope.max.y)),
    heelUpper: gaps.map(mm), spots: spots.map(pos=>pos.map(mm)),
    otherLower: mm(Math.min(frontMargin,...boxes.map(box=>separation(envelope,box)))),
  };
}
const memo = new Map();
const rows = (selection ? selection.split(',').map(Number) : data.frames.map(f=>f.f)).map(i=>{
  const f = data.frames[i], key = JSON.stringify([f.J,f.Q]);
  if (!memo.has(key)) memo.set(key,pose(f));
  return { f: i, ...memo.get(key) };
});
console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'), spec:data.spec,
  frames:rows.length, distinct:memo.size, unit:'mm',
  rollerLower:Math.min(...rows.map(x=>x.rollerLower)), heelUpper:Math.max(...rows.flatMap(x=>x.heelUpper)),
  otherLower:Math.min(...rows.map(x=>x.otherLower)), samples:selection ? rows : rows.filter(x=>[0,135,170].includes(x.f))},null,2));
