// legacy-audit-r2: evaluate each spec module (node) and dump the hand-relevant config: v5 opts, props (with hand attachments), pose hand modes.
import fs from 'fs'; import path from 'path'; import {pathToFileURL} from 'url';
const man=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const out={};
const end=e=>typeof e==='string'?e:(e&&(e.bone||e.attach||e.hand))||undefined;
for(const a of man){
  try{ const m=await import(pathToFileURL(path.resolve(a.spec)).href); const s=m.default||m.spec||m;
    const props=(s.props||[]).map(p=>({type:p.type,side:p.side,attach:p.attach,from:end(p.from),to:end(p.to),hand:p.hand}));
    const hands={}; for(const k of ['left','right']){const h=s.pose?.base?.hands?.[k]; if(h) hands[k]={mode:h.mode,relax:h.relax}; }
    out[a.id]={v5:s.v5||null,props,hands,modelProfile:s.modelProfile||null,nameEn:s.nameEn||null};
  }catch(e){ out[a.id]={err:String(e).slice(0,200)}; }
}
fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
