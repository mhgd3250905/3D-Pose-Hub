import source from './o-seated-catcow.js';
const s = structuredClone(source);
s.id = source.id + '-r2';
s.revisionOf = source.id;
s.props[0].seatY = .422;
const {base,deltas} = s.pose;
delete deltas.cat.hands;
for (const [side,sign] of [['left',1],['right',-1]]) {
  base.hands[side] = {mode:'free', frame:'world', wrist:[.16*sign,.635,.29],
    elbowTwist:28*sign, finger:[-.48*sign,-.29,.82],normal:[0,-1,0],pole:[.55*sign,.8,-.2]};
  Object.assign(base.feet[side],{thighTwist:5.9*sign,kneeTwist:-.3*sign});
  for(const [phase,t,k] of [['cat',3.35,-1.1],['cow',9.83,.61]]) {
    deltas[phase].feet ??= {};
    deltas[phase].feet[side]={thighTwist:t*sign,kneeTwist:k*sign};
  }
}
export default s;
