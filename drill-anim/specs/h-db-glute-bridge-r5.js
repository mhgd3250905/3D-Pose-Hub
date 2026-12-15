import original from './h-db-glute-bridge-r4.js';
const s=structuredClone(original);
s.id='h-db-glute-bridge-r5';
s.revisionOf=original.id;
// Millimetres along the hip normal, every 100 ms of each 4 s cycle.
// Follow the changing hip crease through the slower eccentric phase.
const seat={8:-.5,9:-2.2,10:-.7,26:1,27:.5,31:-1,32:-3.3,33:1.2,34:2,35:4.2,36:1};
for(const k of s.timeline.tracks.dbz)k[1]+=(seat[Math.round(k[0]*10)%40]??0)/100;
export default s;
