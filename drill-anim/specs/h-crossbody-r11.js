import original from './h-crossbody-r10.js';
const s=structuredClone(original);
s.id='h-crossbody-r11';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Reach across at shoulder height. Preserve the original hang, catch, hold and release times.
const H=s.pose.base.hands,T=s.timeline.tracks;
const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);
const blend=(a,b,u)=>a.map((v,j)=>v+(b[j]-v)*u);
const set=(prefix,idx,vec)=>vec.forEach((v,j)=>T[prefix+j][idx][1]=v);
H.left={mode:'free',frame:'world',wrist:[0,0,0],normal:[0,0,0],finger:[0,0,0],poleUp:[.36,1.03,0]};
// The free elbow starts beside the ribs, then clears the torso before contact.
s.pose.deltas.assistPole={hands:{left:{poleUp:[{}, {}, 1]}}};
T.assistPole=[[0,-.035,'linear'],[.6,-.035,'linear'],[.85,.10,'linear'],[1.14,.42,'linear'],[6.15,.42,'linear'],[6.51,.10,'linear'],[6.8,-.035,'linear'],[8,-.035,'linear']];
H.right.poleUp=[-.3,1.05,.02];
for(const [i,[t]] of T.contact_wrist0.entries()){
 const a=Math.atan2(T.k6[i][1],T.k8[i][1]);
 const u=(a*180/Math.PI-5)/33;
 const phi=(5+41*u)*Math.PI/180;
 const x=Math.sin(phi),z=Math.cos(phi);
 const dir=[x,-.10,z];
 for(let j=0;j<3;j++){
  T['k'+(3+j)][i][1]+=.4805*(dir[j]-T['k'+(6+j)][i][1]);
  T['k'+(6+j)][i][1]=dir[j];
 }
 const g=smooth((t-.6)/1.0)*smooth((6.8-t)/1.2);
 const w=blend([.228,.91,.03],[-.188+.202*x+.06*z,1.235,.202*z+.158*x],g);
 // Depth offsets in metres keep the palm outside the upper arm as it moves.
 const correction=[[0,0],[33,0],[39,.07],[42,.08],[44,.073],[46,.064],[48,.051],[51,.031],[54,.015],[57,.002],[60,-.007],[63,-.015],[66,-.021],[69,-.024],[72,-.025],[117,-.031],[162,-.025],[168,-.021],[171,-.018],[174,-.008],[177,0],[240,0]];
 const f=t*30,j=Math.max(1,correction.findIndex(([frame])=>frame>=f));
 const [a0,z0]=correction[j-1],[a1,z1]=correction[j];
 w[2]+=z0+(z1-z0)*(f-a0)/(a1-a0);
 w[2]+=.10*Math.sin(Math.PI*g);
 set('contact_wrist',i,w);
 set('contact_finger',i,blend([-.18,-1,.13],[-.79,.61,.05],g));
 set('contact_normal',i,blend([-1,0,.18],[-.1,-.03,-1],g));
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-87.3],[18,-87.3],[20,-97.6],[22,-104],[23,-105.5],[25,-104.9],[27,-106.9],[28,-106.3],[29,-103.7],[30,-99],[31,-92.1],[33,-74.3],[35,-59.4],[36,-55.2],[37,-53.5],[39,-54.7],[44,-62],[47,-63.5],[69,-59.1],[117,-58.4],[169,-59.3],[173,-58],[180,-52.7],[182,-54.2],[183,-56.9],[185,-67.5],[188,-89.2],[190,-100.9],[191,-104.7],[193,-107.9],[195,-106],[197,-106.5],[199,-105],[201,-100.1],[204,-87.3],[240,-87.3]],"right":[[0,-62.1],[30,-63],[67,-69.4],[115,-70],[166,-69.5],[205,-62.9],[240,-62.1]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
