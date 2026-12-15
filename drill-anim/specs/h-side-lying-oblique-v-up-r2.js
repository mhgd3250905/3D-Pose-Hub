import original from './h-side-lying-oblique-v-up.js';
const s=structuredClone(original);
s.id='h-side-lying-oblique-v-up-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

t.lift.forEach(([,u],i)=>{
 t.k4[i][1]+=4*(1-u);
 t.k6[i][1]+=.016;
});
const support=[[0,0],[.04,.006],[.12,.007],[.2,.001],[.35,-.009],[.55,-.016],[.8,-.021],[1,-.022]];
t.lift.forEach(([,u],i)=>{
 const j=support.findIndex(([x],j)=>j&&x>=u);
 const [x,y]=support[j-1],[X,Y]=support[j];
 const dy=y+(Y-y)*(u-x)/(X-x);
 for(const k of [1,21,25,28,32])t['k'+k][i][1]+=dy;
 t.k4[i][1]+=3.5*u;
});
const roll={"left":[[0,-6.2],[14,-6.1],[26,-3],[30,-0.7],[33,1.9],[49,18.6],[53,21.3],[57,22.2],[75,22.2],[79,21.3],[84,17.7],[96,4.8],[102,-0.7],[108,-3.8],[110,-3.8],[116,-5.7],[120,-6.2],[134,-6.1],[146,-3],[150,-0.7],[154,2.9],[168,17.7],[174,21.7],[177,22.2],[196,22.2],[200,20.7],[204,17.7],[216,4.8],[222,-0.7],[228,-3.8],[230,-3.8],[236,-5.7],[240,-6.2]],"right":[[0,12.4],[240,12.4]]};
for(const side of ['left','right']){
 const key=side+'ForearmRoll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 t[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
