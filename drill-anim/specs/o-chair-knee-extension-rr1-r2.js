import source from './o-chair-knee-extension-rr1.js';
import {build,keys,DEG} from '../lib/home-anim.mjs';

const s = structuredClone(source);
s.id = source.id + '-r2';
s.revisionOf = source.id;
const b = s.pose.base;
const extend = keys([[0,0],[.5,0],[2.2,1],[5.2,1],[7.3,0]],8);
// V6 hip at the original seat pose. Rotate the shin around a fixed knee.
const knee = [-.081543,.508,.020467 + Math.sqrt(.40974**2 - (.556196-.508)**2)];
const shin = t => (-6.755 + 72 * extend(t)) * DEG;
b.feet.right = {
  mode:'free', frame:'world', pole:knee,
  ankle:t=>[knee[0],knee[1]-.41677*Math.cos(shin(t)),knee[2]+.41677*Math.sin(shin(t))],
  rot:[[[1,0,0],t=>-55*extend(t)]]
};
b.feet.left = {mode:'floor', at:[.125,.425], thighTwist:-3.2, kneeTwist:-4.65, heading:5, pitch:0, pole:[.163,.5,1]};
s.props[0].height = .45;
const {base,deltas,tracks} = build(8,b,{extend});
s.timeline.tracks = tracks;
s.pose = {base,deltas};
export default s;
