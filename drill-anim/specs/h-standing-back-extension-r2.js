import original from './h-standing-back-extension.js';
const s=structuredClone(original);
s.id='h-standing-back-extension-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
for(const row of s.timeline.tracks.k1)row[1]+=.0003;
for(const [side,g] of [['left',1],['right',-1]]){
 const hand=s.pose.base.hands[side];
 hand.finger=[-.62*g,-.82,.08];
 hand.normal=[-.68*g,0,.78];
 hand.poleUp=[.45*g,.88,-.55];
 s.pose.base.feet[side].ankle[1]=.0843;
}
for(const k of ['k6','k9'])for(const key of s.timeline.tracks[k])key[1]-=.025;
// Follow the lower-back surface through extension. Both hands stay on
// the back of the pelvis rather than following the chest upward.
const t=s.timeline.tracks;
for(const k of ['k7','k10'])for(const [i,key] of t[k].entries()){
 const u=t.arch[i][1];
 key[1]-=.028+.0016*u+.006*4*u*(1-u);
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-105.5],[11,-108.2],[34,-123.2],[40,-125.7],[45,-126.4],[109,-126],[118,-122.1],[138,-108.7],[144,-106.3],[150,-105.5],[156,-106.3],[162,-108.7],[182,-122.1],[191,-126],[256,-126.4],[266,-123.2],[289,-108.2],[300,-105.5]],"right":[[0,105.5],[11,108.2],[34,123.2],[40,125.7],[45,126.4],[109,126],[118,122.1],[138,108.7],[144,106.3],[150,105.5],[156,106.3],[162,108.7],[182,122.1],[191,126],[256,126.4],[266,123.2],[289,108.2],[300,105.5]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
