import original from './s-figure4-lfx3.js';
const s=structuredClone(original);
s.id='s-figure4-lfx4';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
export default s;
feet.right.thighTwist=0;
const T=s.timeline.tracks;
for(let i=0;i<T.k0.length;i++){
 T.k0[i][1]=-1.7;
 T.k14[i][1]=T.k28[i][1]=0;
}
s.pose.base.pelvis[1]=.126;
for(const [i,[,u]] of T.grip.entries()){
 T.k31[i][1]-=.0001;
 T.k30[i][1]+=.0003;
 T.k4[i][1]-=.018*u;
 T.k18[i][1]-=.035*u;
 T.k17[i][1]-=.02*u;
 T.k26[i][1]=-.1+.26*u;
 T.k27[i][1]=-.1*u;
 T.k12[i][1]+=.008*(1-u); T.k3[i][1]-=.021*(1-u);
 T.k17[i][1]-=.021*(1-u);
}
for(const [i,[,u]] of T.grip.entries()){
 T.k25[i][1]=-1+1.12*u;
 T.k26[i][1]=-.1-.9*u;
 T.k27[i][1]=.1*u-.35*Math.sin(Math.PI*u);
 T.k2[i][1]-=.022*u;
 T.k16[i][1]-=.018*u;
}
for(const [i,[,u]] of T.grip.entries()){
 T.k26[i][1]+=.94*Math.sin(Math.PI*u)*(1-u);
 T.k16[i][1]-=.028*Math.sin(Math.PI*u**3);
 T.k2[i][1]-=.007*u;
}
for(const [i,[,u]] of T.grip.entries()){
 T.k18[i][1]-=.075*Math.sin(Math.PI*u)*(1-u);
 T.k20[i][1]+=.32*Math.sin(Math.PI*u); T.k17[i][1]-=.040*Math.sin(Math.PI*u**3);
 T.k16[i][1]-=.017*Math.sin(Math.PI*u**5);
}
for(const [i,[,u]] of T.grip.entries()){
 T.k2[i][1]+=.066*u**5;
 T.k16[i][1]-=.051*u**10;
}
for(const [i,[,u]] of T.grip.entries()){
 T.k17[i][1]+=.025*Math.sin(Math.PI*u**8);
 T.k16[i][1]-=.005*Math.sin(Math.PI*u**8);
}


for(const key of Object.keys(T).filter(k=>k.startsWith('lfxOff'))){
 const src=T[key];
 function at(t){
  const j=src.findIndex(r=>r[0]>=t);
  if(j<0)return src.at(-1)[1];
  if(j===0)return src[0][1];
  const [a,x]=src[j-1], [b,y]=src[j];
  return x+(y-x)*(t-a)/(b-a);
 }
 T[key]=T.grip.map(([t,u])=>[t,at(t)*(1-u**6)+at(4.3)*u**6,'linear']);
}
const roll={"left":[[0,0.2],[63,0.2],[66,-0.4],[69,-2.4],[72,-7.1],[75,-16.1],[78,-29.8],[85,-67.4],[87,-76.1],[89,-83.3],[91,-89],[94,-94.9],[96,-97.2],[99,-98.4],[156,-98.3],[158,-97.5],[161,-92.6],[164,-82.7],[167,-66.8],[172,-31.2],[174,-18.8],[176,-9.9],[177,-6.8],[179,-2.7],[181,-0.8],[184,0],[240,0.2]],"right":[[0,-0.8],[62,-0.3],[65,3.8],[68,11.5],[71,23.4],[75,44.5],[76,48.4],[77,50],[78,48.1],[79,41.8],[81,21.5],[82,13.8],[83,9.4],[84,7.6],[85,7.3],[90,9],[98,3.1],[156,3],[158,3.7],[163,8.1],[167,6.6],[168,7.8],[169,12.4],[170,22],[171,34.7],[172,44.3],[173,47.2],[174,44.8],[178,20.3],[180,10.8],[183,1.8],[185,-0.8],[240,-0.8]]};
for(const [k,side] of [[14,'left'],[28,'right']])T['k'+k]=roll[side].map(([i,v])=>[i/30,v,'linear']);
