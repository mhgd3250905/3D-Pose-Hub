import original from './h-open-book-r12.js';
const s=structuredClone(original);
s.id='h-open-book-r13';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const t=k=>s.timeline.tracks['k'+k];
for(let i=0;i<t(0).length;i++){
 t(1)[i][1]+=.001;
 t(4)[i][1]+=1.5*(1-s.timeline.tracks.open[i][1]);
 t(13)[i][1]+=.006;
}
const roll={"left":[[0,-25.3],[39,-24.6],[54,-28.2],[63,-33.7],[72,-42.2],[81,-54.3],[90,-70.3],[102,-71.9],[140,-71.9],[150,-70.3],[160,-52.8],[169,-41.1],[179,-32.3],[190,-26.7],[203,-24.5],[240,-25.3]],"right":[[0,29],[16,28.8],[37,26.5],[49,28.9],[55,32.5],[62,38.7],[82,62.9],[88,69.2],[95,74.3],[102,76],[139,76],[145,74.3],[155,66.2],[173,44.2],[180,36.6],[187,31.1],[194,27.8],[204,26.5],[224,28.8],[240,29]]};
for(const side of ['left','right']){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
