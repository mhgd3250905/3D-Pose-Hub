import original from './h-open-book-r13.js';
const s=structuredClone(original);
s.id='h-open-book-r14';
s.revisionOf=original.id;

// Six-frame samples of neck lateral flexion against the existing 219.1 mm pillow.
// Mirror the opening phase on return and keep the resting angles during the hold.
const lat=[-8.364,-8.364,-8.364,-8.210,-7.785,-7.192,-6.580,-6.085,-5.842,
 -6.007,-6.654,-7.802,-8.256,-6.848,-5.345,-3.914,-2.948,-2.584];
const head=Array.from({length:240},(_,i)=>{
 const u=Math.min(lat.length-1,Math.min(i,240-i)/6),j=Math.floor(u);
 const angle=lat[j]+((lat[j+1]??lat[j])-lat[j])*(u-j);
 return [0,+angle.toFixed(4),0];
});
s.v5r2={...s.v5r2,fps:30,head};
export default s;
