import previous from './h-overhead-triceps-stretch-vfix2.js';

const spec = structuredClone(previous);
spec.id = 'h-overhead-triceps-stretch-vfix3';
spec.revisionOf = previous.id;

// Author the elbow first, then reconstruct the wrist on the second bone.
// Giving the two-bone solver its own elbow point fixes the bend plane even
// while the working forearm changes from pointing up to pointing down.
const upperLength = 0.25678;
const lowerLength = 0.22805;
const unit = v => {
  const n = Math.hypot(...v);
  return v.map(x => x / n);
};
const plus = (a, b) => a.map((x, i) => x + b[i]);
const scaled = (v, k) => v.map(x => k * x);
const blend = (a, b, w) => a.map((x, i) => x + w * (b[i] - x));
const smooth = t => t * t * (3 - 2 * t);
function sample(keys, frame, normalise = false) {
  const n = keys.findIndex(k => k[0] >= frame);
  if (n <= 0) return n === 0 ? keys[0][1] : keys.at(-1)[1];
  const [start, a] = keys[n - 1], [end, b] = keys[n];
  const v = blend(a, b, (frame - start) / (end - start));
  return normalise ? unit(v) : v;
}
const polar = (elevation, outward, front) => {
  const a = elevation * Math.PI / 180, h = Math.hypot(outward, front);
  return [Math.sin(a) * outward / h, -Math.cos(a), Math.sin(a) * front / h];
};
const rightUpper = [
  [0, unit([-.0479,-.2519,-.0122])], [14,polar(43,-1,-.08)],
  [30,polar(80,-1,.12)], [46,polar(118,-1,.15)],
  [60,polar(152,-1,.20)], [67,polar(168,-1,.34)],
  [74,unit([-.004,.255,.025])],
];
const leftUpper = [
  [0,unit([.0548,-.2506,-.0108])], [14,polar(44,1,.06)],
  [30,polar(83,1,.11)], [45,polar(120,1,.16)],
  [58,polar(153,1,.16)], [65,polar(170,1,.25)],
  [72,unit([-.01335,.256,.01427])], [74,unit([-.01335,.256,.01427])],
];
const rightLower = [
  [0,unit([.0138,-.2247,.0366])],[18,unit([-.72,-.62,.31])],
  [36,unit([-.88,.32,.34])],[50,unit([-.42,.84,.25])],
  [57,unit([-.35,.87,.22])],[62,unit([-.56,.62,-.55])],
  [66,unit([-.45,.08,-.89])],[70,unit([-.20,-.48,-.85])],
  [74,unit([.12,-.63,-.77])],[90,unit([.03846,-.19033,-.11958])],
];
const leftLower = [
  [0,unit([.0123,-.225,.0352])],[19,unit([.74,-.60,.32])],
  [36,unit([.65,.69,.32])],[51,unit([.26,.94,.20])],
  [58,unit([.02,.99,.10])],[64,unit([-.38,.92,.08])],
  [69,unit([-.78,.62,.07])],[74,unit([-.22372,.04077,.01716])],
];
const rightFinger = [[0,[.12,-.99,.03]],[35,[-.9,.25,.2]],[55,[-.2,.95,.16]],
  [62,[-.64,.36,-.70]],[67,[-.28,-.55,-.78]],[74,[.43,-.90,.045]]];
const rightNormal = [[0,[.99,.12,0]],[35,[.19,-.19,.96]],[55,[.25,.15,.95]],
  [62,[.40,.84,.20]],[67,[.44,-.35,.82]],[74,[0,0,1]]];
const leftFinger = [[0,[-.12,-.99,.03]],[34,[.70,.45,.55]],[53,[.17,.95,.27]],
  [62,[-.30,.66,-.68]],[69,[-.61,-.24,-.75]],[74,[-.529,-1.165,-.600]]];
const leftNormal = [[0,[-.99,.12,0]],[34,[-.78,.12,.60]],[53,[-.92,.05,.38]],
  [62,[-.65,.58,.49]],[69,[.30,-.95,-.12]],[74,[.835,-.600,-.784]]];
const rightRest = [-.1879072,1.3626316,-.0064247];
const leftRest = [.1879072,1.3626318,-.0064247];
const rightLift = [.025,.058,.010];
const leftLift = [-.0469,.1615,.0264];
const finalRight = [.02945,.25470,-.01400];
const assistStart = [-.03345,0,.0390];
function at(frame) {
  const raise = Math.min(frame / 68, 1);
  const settle = smooth(Math.max(0, Math.min(1, (frame - 74) / 16)));
  const lead = scaled(assistStart, (1 - settle) * smooth(Math.max(0,Math.min(1,(frame-53)/19))));
  const rightShift = scaled(rightLift, raise);
  const leftShift = plus(scaled(leftLift, raise), lead);
  const rightS = plus(rightRest,rightShift), leftS = plus(leftRest,leftShift);
  // The assist brings the right elbow medially (+X) and posteriorly (-Z).
  const dx = -.004 + (finalRight[0] + .004) * settle;
  const dz = .025 + (finalRight[2] - .025) * settle;
  const workUpper = frame < 74 ? sample(rightUpper, frame, true)
    : [dx,Math.sqrt(upperLength**2-dx**2-dz**2),dz].map(x=>x/upperLength);
  const limb = (shoulder, upper, lower, finger, normal) => {
    const elbow = plus(shoulder,scaled(upper,upperLength));
    return {mode:'free',frame:'world',wrist:plus(elbow,scaled(lower,lowerLength)),
      pole:elbow,finger:sample(finger,frame,true),normal:sample(normal,frame,true),relax:.85};
  };
  return {shoulders:{right:rightShift,left:leftShift},hands:{
    right:limb(rightS, workUpper, sample(rightLower,frame,true),rightFinger,rightNormal),
    left:limb(leftS, sample(leftUpper,frame,true), sample(leftLower,frame,true),leftFinger,leftNormal),
  }};
}
// The two elbows travel different distances when the helper reaches over the
// crown. Sample its authored arc by distance to keep its motion even.
const arc = [{t:0, length:0, elbow:at(0).hands.left.pole}];
for (let t=.25; t<=74; t+=.25) {
  const elbow=at(t).hands.left.pole, prev=arc.at(-1);
  const step=Math.hypot(...elbow.map((x,i)=>x-prev.elbow[i]));
  arc.push({t, length:prev.length+step, elbow});
}
function poseAt(f) {
  const p=at(f);
  if (f<=0 || f>=74) return p;
  const easeDistance = f<2 ? f*f/4 : f>72 ? 72-(74-f)**2/4 : f-1;
  const length=arc.at(-1).length*easeDistance/72;
  const end=arc.findIndex(v=>v.length>=length);
  const a=arc[end-1], b=arc[end];
  const helper=at(a.t+(b.t-a.t)*(length-a.length)/(b.length-a.length));
  const direction = p.hands.left.wrist.map((x,i)=>x-p.hands.left.pole[i]);
  p.hands.left.pole=helper.hands.left.pole;
  p.hands.left.wrist=plus(helper.hands.left.pole,direction);
  p.shoulders.left=helper.shoulders.left;
  return p;
}
const rest = poseAt(0);
Object.assign(spec.pose.base, rest);
spec.pose.deltas = {kn1y:previous.pose.deltas.kn1y};
spec.timeline.tracks = {stretch:previous.timeline.tracks.stretch,kn1y:previous.timeline.tracks.kn1y};
for (let f=1;f<=90;f++) {
  const name = 'reach' + f;
  spec.pose.deltas[name] = poseAt(f);
  const keys = [[(f-1)/30,0,'linear'],[f/30,1,'linear']];
  if (f < 90) keys.push([(f+1)/30,0,'linear'],[8,0,'linear']);
  else keys.push([8,0,'hold']); // Hold the final pose until the loop restarts.
  spec.timeline.tracks[name] = keys;
}
export default spec;
