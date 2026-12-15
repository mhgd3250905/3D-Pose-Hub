import original from './s-figure4-lfx3.js';
const s=structuredClone(original);
s.id='s-figure4-lfx6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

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

for(const [i,[,u]] of T.grip.entries()){
 T.k25[i][1]+=1.1*u**10;
 T.k19[i][1]-=.92*u**3;
 T.k20[i][1]+=.9*u**3;
 T.k16[i][1]+=.028*u**4;
 T.k18[i][1]-=.024*Math.sin(Math.PI*u)*(1-u);
 T.k26[i][1]+=.1*Math.sin(Math.PI*u);
 T.k25[i][1]+=-.72*Math.sin(Math.PI*u**3);
 const ease=Math.max(0,1-Math.abs(i-177)/4);
 T.k18[i][1]-=.006*ease*ease*(3-2*ease);
}
const roll={"left":[[0,0.2],[63,0.2],[66,-0.4],[69,-2.4],[72,-7.1],[75,-16.1],[78,-29.8],[85,-67.4],[87,-76.1],[89,-83.3],[91,-89],[94,-94.9],[96,-97.2],[99,-98.4],[156,-98.3],[158,-97.5],[161,-92.6],[164,-82.7],[167,-66.8],[172,-31.2],[174,-18.8],[176,-9.9],[177,-6.8],[179,-2.7],[181,-0.8],[184,0],[240,0.2]],"right":[[0,-0.8],[60,-1],[62,-0.2],[65,4.7],[68,14.1],[71,28.2],[75,52.9],[76,58.2],[77,62],[78,63.8],[79,63.5],[80,61.3],[83,51.1],[88,39.3],[90,29.6],[92,16.6],[94,5.9],[96,-0.4],[98,-3.3],[157,-3.1],[159,1.7],[160,6.5],[161,13.3],[163,30.1],[164,36.9],[165,41.4],[168,48.8],[171,59.2],[172,60.4],[173,58.5],[174,53.7],[178,24.7],[180,13.2],[182,5.2],[183,2.4],[185,-0.7],[240,-0.8]]};
for(const [k,side] of [[14,'left'],[28,'right']])T['k'+k]=roll[side].map(([i,v])=>[i/30,v,'linear']);
// Start curling only after lift-off. Reopen the hands before landing.
for(const side of ['left','right']){
 s.v5r2.hands[side]=s.v5r2.hands[side].map((row,i)=>{
  const u=Math.max(0,Math.min(1,(i-60)/18,(186-i)/20));
  return row.map(v=>v*u*u*(3-2*u));
 });
}
export default s;
