// Let the relaxed wrists follow the actual shoulders. Retain the soft
// knee correction and give the head a small release during the hold.
import source from './h-close-stance-forward-fold-native-kn1.js';
import { bodyX, sg } from './_fb4a-body.mjs';
const s = structuredClone(source);
s.id = 'h-close-stance-forward-fold-native-r3';
s.revisionOf = source.id;
s.fps = 30;
const b = s.pose.base, tr = s.timeline.tracks;
// Take up part of the rotation in the forearms as the chest rolls forward.
b.hands.left.elbowTwist = -39;
b.hands.right.elbowTwist = 39;
const head = [];
b.chest.waist = [[[1,0,0],0]];
s.pose.deltas.roundBack = { chest:{ waist:[[{},1]] } };
tr.roundBack = [];
for (const [i,[t,u]] of tr.fold.entries()) {
  const exhale = t<2.6 || t>4.6 ? 0 : Math.sin(Math.PI * (t-2.6) / 2) ** 2;
  const spine = 10*u + 3*exhale;
  head.push([19*u + 6*exhale, 0, 0]);
  tr.roundBack.push([t,spine,'linear']);
  const hips = {...b.hips,rot:[[[1,0,0],tr.k3[i][1]]]};
  const pelvis = [0,tr.k1[i][1]+tr.kn1y[i][1],tr.k2[i][1]];
  const body = bodyX(pelvis,hips,[[[1,0,0],spine]]);
  for (const [side,offset] of [['left',4],['right',10]]) {
    const sign = sg(side), [x,y,z] = body.shoulder(side);
    const targets = [x + sign*.012, y - .479 - .003*exhale, z + .008,
                     x + sign*.07, y - .22, z - .22];
    targets.forEach((v,j) => {tr['k'+(offset+j)][i][1] = v;});
  }
}
s.v5r2 = {fps:30,head};
export default s;
