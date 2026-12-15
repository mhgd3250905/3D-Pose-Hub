import original from './h-side-lying-triceps-press.js';
const s=structuredClone(original);
s.id='h-side-lying-triceps-press-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
hands.right.wrist=[.33,.029,.355];
hands.right.finger=[.98,0,-.18];
hands.left.wrist=[-.075,1.10,0.22];
hands.left.poleUp=[-.04,1.32,.46];
hands.left.finger=[-.57,-.18,-.802];
hands.left.normal=[.802,-.1,-.57];
feet.left.ankle[1]-=.004;
for(const k of [6,7,8])for(const row of s.timeline.tracks['k'+k])row[1]=[-.02,.37,.9][k-6];
for(const r of s.timeline.tracks.k4)r[1]*=.94;
for(const r of s.timeline.tracks.k5)r[1]=41;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-75.1],[240,-75.1]],"right":[[0,-20.6],[30,-20.3],[37,-17.5],[50,-9.5],[54,-8.4],[74,-8.7],[91,-18.6],[101,-21],[148,-20.7],[155,-18.6],[169,-10],[174,-8.4],[194,-8.7],[210,-18.1],[217,-20.5],[240,-20.6]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
