// Blocks contain the exact Float32 bit patterns of outline normals.
// Position and toonN are full SNORM16 GPU input values. Each temporal block
// starts from bind state and is independent of its neighbours.
export function reconstruct(raw, count, ids, base) {
  const n=ids.length, length=count*n*3;
  if(raw.length!==length*8) throw Error('Unexpected baked block size');
  const positions=new Int16Array(length), normalBits=new Int32Array(length), toon=new Int16Array(length);
  const normals=new Float32Array(normalBits.buffer);
  const normalStart=2*length, toonStart=6*length;
  const {position:bp,normal:bn,toonN:bt}=base;
  const bindBits=new Int32Array(bn.buffer);
  for(let c=0;c<3;c++)for(let v=0;v<n;v++){
    const target=ids[v]*3+c;
    let prevP=bp[target], prevN=bindBits[target], prevT=bt[target]-((bn[target]*32767)|0);
    let dp=0,dn=0,dt=0;
    for(let f=0;f<count;f++){
      const a=(c*count+f)*n+v, b=normalStart+(c*n+v)*count+f;
      const ep=raw[a]|raw[a+length]<<8, et=raw[toonStart+a]|raw[toonStart+a+length]<<8;
      const en=raw[b]|raw[b+length]<<8|raw[b+2*length]<<16|raw[b+3*length]<<24;
      if(f<2){dp=ep;dn=en;dt=et;}else{dp+=ep;dn=(dn+en)|0;dt+=et;}
      prevP=(prevP+dp)<<16>>16; prevN=(prevN+dn)|0; prevT=(prevT+dt)<<16>>16;
      const dst=3*(f*n+v)+c;
      positions[dst]=prevP;normalBits[dst]=prevN;toon[dst]=prevT+((normals[dst]*32767)|0);
    }
  }
  return {position:positions,normal:normals,toonN:toon};
}

