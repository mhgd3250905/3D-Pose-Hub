import original from './h-knee-hug-lfx5.js';
const s=structuredClone(original);
s.id='h-knee-hug-lfx7';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

import {leg} from './_home-armfix-r1.mjs';
const T=s.timeline.tracks;
for(const k of Object.keys(s.pose.deltas))if(!/^k\d+$/.test(k)){delete s.pose.deltas[k];delete T[k]}
for(const [side,g,k,b] of [['left',1,5,23],['right',-1,14,30]]){
 hands[side]={mode:'free',frame:'world',wrist:[0,0,0],finger:[0,0,0],normal:[0,0,0],pole:[-.38,.31,-.41*g],relax:.5};
 for(let j=0;j<3;j++)s.pose.deltas['k'+(k+j)].hands[side]={wrist:Array.from({length:j+1},(_,n)=>n===j?1:{})};
 for(const [i,[,u]] of T.hug.entries()){
  const {ankle,knee}=leg(side,130+8*u,131+6*u,[[[0,0,1],-g*9]]);
  const A=[-knee[1]+.963525,.119+knee[2]-.008229,-knee[0]];
  const wrist=[A[0]-.04,A[1]+.041+.0025*u,A[2]-.08*g];
  for(let j=0;j<3;j++){
   T['k'+(b+j)][i][1]=ankle[j]+(j===0?.025*g:0);
   T['k'+(b+4+j)][i][1]=knee[j];
   T['k'+(k+j)][i][1]=wrist[j];
   T['k'+(k+3+j)][i][1]=[.86,.28,.43*g][j];
   T['k'+(k+6+j)][i][1]=[0,-.85,.52*g][j];
  }
  T['k'+(b+3)][i][1]=-10;
  for(let j=0;j<5;j++)T['k'+j][i][1]=j===1?.119:j===4?1.7:0;
 }
}




for(const [side,g] of [['left',1],['right',-1]]){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 T[key]=T.hug.map(([t,u])=>[t,-g*(83+3.65*u),'linear']);
}
// Maintain a soft cupped grip while the knees approach the chest.
for(const side of ['left','right']){
 const track=s.v5r2.hands[side];
 s.v5r2.hands[side]=track.map(()=>[...track[0]]);
}
export default s;
