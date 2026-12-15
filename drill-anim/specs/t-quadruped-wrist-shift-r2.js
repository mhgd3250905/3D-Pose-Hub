import original from './t-quadruped-wrist-shift.js';
const s=structuredClone(original);
s.id='t-quadruped-wrist-shift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// The shoulder offset also drives the forearm roll. Leave the palms on their original marks.
const {base,deltas}=s.pose;
for (const [side,g] of [['left',1],['right',-1]]){
  const roll=g*67.7;
  base.hands[side].elbowTwist=roll;
  deltas.k0.hands??={};
  deltas.k1.hands??={};
  deltas.k0.hands[side]={elbowTwist:roll-g*23};
  deltas.k1.hands[side]={elbowTwist:roll-33};
}
// Allow for the left kneecap thickness at maximum forward load.
base.constraints[0].at[1]=.0426;
export default s;
