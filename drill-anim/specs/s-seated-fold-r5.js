import original from './s-seated-fold-lfx1.js';
const s=structuredClone(original);
s.id='s-seated-fold-r5';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {keys} from './_home-armfix-r1.mjs';
import {bodyX,TH,SH,reach} from './_fb4a-body.mjs';
const baseY=0.151;
const x=.083,ankleY=.0645,ankleZ=.814;
const hinge=u=>({up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],6+32*u]]});
function pelvis(u){
 const y=baseY-0.0095*u;
 const [hx,hy,hz]=bodyX([0,y,0],hinge(u),[]).hip('left');
 return [0,y,ankleZ-hz-Math.sqrt(reach(TH,SH,177.4)**2-(ankleY-hy)**2-(x-hx)**2)];
}
const foot=g=>({mode:'free',frame:'world',ankle:[g*x,ankleY,ankleZ],
 rot:[[[1,0,0],-78]],pole:[g*x,1,.4]});
const hand=g=>({mode:'free',frame:'world',wrist:[g*.091,.193,.235],
 finger:[0,-.28,1],normal:[0,-1,-.28],pole:[g*.235,.15,-.02]});
s.pose.base={pelvis:pelvis(0),hips:hinge(0),chest:{waist:[[[1,0,0],0]]},
 hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
 constraints:[],solve:{vars:[],reg:{}}};
s.pose.deltas={open:{hips:hinge(1),chest:{waist:[[[1,0,0],10]]},
 pelvis:pelvis(1),hands:{left:{wrist:[.091,.174,.593],pole:[.35,.32,.02]},right:{wrist:[-.091,.174,.593],pole:[-.35,.32,.02]}}}};
s.timeline.tracks={open:s.timeline.tracks.open};
// Retract the hip sockets as the pelvis tips, retaining a small, steady knee bend.
const fold=keys(s.timeline.tracks.open,8);
const frames=Array.from({length:241},(_,i)=>i/30);
const track=f=>frames.map(t=>[t,f(fold(t)),'linear']);
s.pose.deltas.path={pelvis:[0,baseY,pelvis(0)[2]+1]};
s.timeline.tracks.path=track(u=>pelvis(u)[2]-pelvis(0)[2]*(1-u)-pelvis(1)[2]*u);
// Wrist height corrections in mm for the V6 thigh, kneecap and shin.
// Mirror the outward slide on the return. Both feet remain stationary.
const offsets=[
 [21.109,20.368],[21.064,20.317],[20.945,20.203],[20.749,19.872],[20.468,19.464],[19.947,18.891],
 [19.391,18.29],[18.784,17.656],[18.217,16.852],[17.361,15.721],[15.616,14.259],[13.947,12.985],
 [13.098,12.175],[12.063,11.597],[11.138,10.625],[9.805,9.574],[8.503,8.805],[6.993,7.35],
 [5.193,5.856],[3.515,3.248],[1.082,0.461],[-2.254,-2.41],[-2.059,-2.875],[-2.723,-3.369],
 [-3.342,-4.152],[-3.725,-4.692],[-4.695,-5.548],[-5.146,-5.964],[-5.979,-6.851],[-6.583,-7.595],
 [-7.582,-8.553],[-8.188,-9.254],[-9.397,-10.282],[-10.109,-10.751],[-10.745,-11.331],[-11.312,-12.024],
 [-11.623,-12.432],[-12.272,-13.013],[-12.829,-13.546],[-13.02,-13.796],[-12.973,-13.88],[-12.984,-13.901],
 [-12.994,-13.901],[-12.995,-13.897],[-12.998,-13.89],[-13.004,-13.887],[-13.011,-13.884],[-13.02,-13.88],
 [-13.032,-13.875],[-13.045,-13.869],[-13.048,-13.862],[-13.093,-13.855],[-13.1,-13.774],[-13.124,-13.879],
 [-13.224,-13.869],[-13.271,-13.963],[-13.305,-14.07],[-13.341,-14.184],[-13.658,-14.303],[-13.742,-14.43],
 [-13.903,-14.579],[-13.986,-14.735],[-14.048,-14.894],[-14.045,-15.011],[-14.042,-15.064],[-14.036,-15.079],
 [-14.025,-14.966],[-13.888,-14.826],[-13.853,-14.712],[-13.634,-14.596],[-13.441,-14.405],[-13.247,-14.098],
 [-12.92,-13.804],[-12.631,-13.508],[-12.354,-13.261],[-12.082,-13.018],[-11.765,-12.807],[-11.483,-12.575],
 [-11.28,-12.431],[-11.132,-12.301],[-11.071,-12.173],[-10.977,-11.991],[-10.914,-11.917],[-11.024,-11.98],
 [-10.948,-11.949],[-11.044,-11.921],[-11.142,-11.894],[-11.135,-11.87],[-11.124,-11.848],[-11.115,-11.835],
 [-11.107,-11.858],[-11.1,-11.882],[-11.094,-11.901],[-11.089,-11.916],[-11.081,-11.927],[-11.077,-11.933],
 [-11.076,-11.935]
];
for(const [j,side] of ['left','right'].entries()){
 const k=side+'Contact';
 const wrist=[...s.pose.base.hands[side].wrist];
 wrist[1]+=.001;
 s.pose.deltas[k]={hands:{[side]:{wrist}}};
 s.timeline.tracks[k]=frames.map((t,i)=>[t,offsets[Math.max(0,96-Math.abs(114-i))][j],'linear']);
}
// Distribute palm rotation over the forearm while preserving the elbow hinge.
const roll={"left":[[0,67],[45,67.5],[114,64.9],[183,67.5],[240,67]],"right":[[0,-66.9],[45,-67.4],[114,-64.9],[183,-67.4],[240,-66.9]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
