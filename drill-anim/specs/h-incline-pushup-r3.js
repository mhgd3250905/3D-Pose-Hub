import old from './h-incline-pushup-r2.js';

const candidate = structuredClone(old);
candidate.id = 'h-incline-pushup-r3';
candidate.revisionOf = old.id;
candidate.alignBendPlanes = true;
candidate.fps = 30;
candidate.props[0].width = .72;
const {base,deltas} = candidate.pose;
for (const [side,sign] of [['left',1],['right',-1]]) {
  base.hands[side] = {
    mode:'free', frame:'world', wrist:[-.05,.47978,sign*.25],
    finger:[-1,sign===1 ? 0 : -.004,-sign*.12], normal:[0,-1,0], relax:0,
    pole:[.6,.84,sign*.78], upperArmTwist:sign*9, elbowTwist:sign*35,
  };
  const pitch = 35, a = pitch*Math.PI/180;
  base.feet[side] = {
    mode:'free', frame:'world', ankle:[.95,.02073+.1457756*Math.sin(a)+.0640207653*Math.cos(a),sign*.10],
    rot:[[[1,0,0],pitch],[[0,1,0],-90]], pole:[.52,.12,sign*.09],
  };
}
deltas.down.hands = {left:{elbowTwist:65},right:{elbowTwist:-65}};
for (const i of [0,1]) {
  deltas.down.constraints[i].angle = 74;
  base.constraints[i+4].weight = 1;
}
base.constraints[6].weight = .001;
base.solve.reg = {px:.01,py:.01,h0:.01};
candidate.timeline.tracks.hinge = [[0,-35],[4,-35]];
candidate.v6 = {forefoot:{left:'hinge',right:'hinge'}};
candidate.reviewed = false;
candidate.userAccepted = false;
candidate.releaseEligible = false;
export default candidate;


