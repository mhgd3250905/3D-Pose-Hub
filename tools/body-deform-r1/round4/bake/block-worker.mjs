import {reconstruct} from './block-codec.mjs';

let decoder, ids, base;
self.onmessage=async ({data})=>{
  const {id}=data;
  try{
    if(data.setup){
      const {ZSTDDecoder}=await import(data.decoderUrl);
      decoder=new ZSTDDecoder();
      await decoder.init();
      ids=data.ids;base=data.base;
      self.postMessage({id});
    }else{
      const raw=decoder.decode(data.compressed,data.rawBytes);
      if(raw.byteLength!==data.rawBytes)throw Error('Invalid expanded cloth block');
      const result=reconstruct(raw,data.count,ids,base);
      self.postMessage({id,result},Object.values(result).map(a=>a.buffer));
    }
  }catch(e){self.postMessage({id,error:String(e)});}
};
