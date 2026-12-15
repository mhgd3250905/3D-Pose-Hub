import original from './h-db-sit-up-press-r2.js';
const s=structuredClone(original);
s.id='h-db-sit-up-press-r3';
s.revisionOf=original.id;
// Match the resting spine split at both ends of the curl without changing
// the rib-cage trajectory or either hand during the overhead press.
const T=s.timeline.tracks;
for(let i=0;i<T.up.length;i++){
  const neutral=7.33939631*T.thorax[i][1]/-5.878108;
  const u=T.up[i][1];
  T.k1[i][1]+=.0025*Math.exp(-((u-.14)**2)/.006)-.0025*Math.max(0,2*u-1)**2;
  T.k3[i][1]+=neutral;
  T.thorax[i][1]-=neutral;
}
export default s;
