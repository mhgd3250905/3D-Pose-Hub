// Signed X separation of points from triangles projected onto the YZ plane, in mm.
export function cast(points,faces,sign) {
  const buckets = new Map();
  for (const face of faces) {
    const y = face.map(v=>Math.floor(v.y/8)), z = face.map(v=>Math.floor(v.z/8));
    for (let i=Math.min(...y);i<=Math.max(...y);i++) {
      for (let j=Math.min(...z);j<=Math.max(...z);j++) {
        const key=i*1024+j;
        if (!buckets.has(key)) buckets.set(key,[]);
        buckets.get(key).push(face);
      }
    }
  }
  let gap=Infinity, lateral=null;
  for (const p of points) {
    const key=Math.floor(p.y/8)*1024+Math.floor(p.z/8);
    for (const [a,b,c] of buckets.get(key)??[]) {
      const by=b.y-a.y,bz=b.z-a.z,cy=c.y-a.y,cz=c.z-a.z,d=by*cz-bz*cy;
      if (Math.abs(d)<1e-10) continue;
      const u=((p.y-a.y)*cz-(p.z-a.z)*cy)/d,v=(by*(p.z-a.z)-bz*(p.y-a.y))/d;
      if (u<0 || v<0 || u+v>1) continue;
      const diff=sign*(p.x-a.x-u*(b.x-a.x)-v*(c.x-a.x));
      if (diff<gap) { gap=diff; lateral=p.z; }
    }
  }
  return {gap,lateral};
}
