#!/usr/bin/env node
// Video clip library r3 (2026-12-01): read-only probe of a breaking anim on the V5 page (tools/vid-library-r3/breaking/move-vid-r3.html):
//   node tools/vid-library-r3/probe-move.mjs --anim <repo-relative anim json> --out <json> [--frames all|0,4,8|a:b:step] [--rest]
// Writes {rest?, regions, meshes, frames:[{f, J:{joint:[x,y,z]}, minY:{body,handL,handR,footL,footR}, minP}]} (world metres, y up, floor y=0).
// No image is rendered. Used by author-thomas.py (rest skeleton) and selfcheck-move.py (floor / self-clip / joins).
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const ANIM=opt('--anim'),OUT=opt('--out');if(!ANIM||!OUT){console.log(JSON.stringify({ok:false,report:'usage'}));process.exit(1);}
const animJ=JSON.parse(fs.readFileSync(path.join(ROOT,ANIM),'utf8'));
const fs_=opt('--frames','all');let FR;
if(fs_==='all')FR=[...Array(animJ.count).keys()];else if(fs_.includes(':')){const [a,b,s]=fs_.split(':').map(Number);FR=[];for(let f=a;f<b;f+=s)FR.push(f);}else FR=fs_.split(',').map(Number);
const {config}=await import(pathToFileURL(path.join(ROOT,'drill-anim/lib/config.mjs')).href);const C=config();
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(ROOT,u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
if(C.playwright_browsers_path)process.env.PLAYWRIGHT_BROWSERS_PATH=C.playwright_browsers_path;
const {chromium}=await import(pathToFileURL(C.playwright_module).href);
const b=await chromium.launch({args:Array.isArray(C.chromium_args)?C.chromium_args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const errs=[];let res;
try{const p=await b.newPage({viewport:{width:64,height:64}});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/vid-library-r3/breaking/move-vid-r3.html?${new URLSearchParams({anim:'/'+ANIM,hair:'none',size:'64',fxgroup:'0'})}`);
  await p.waitForFunction(()=>window.__T?.ready,null,{timeout:170000});
  res={anim:ANIM,count:animJ.count,regions:await p.evaluate(()=>__T.regions()),...(args.includes('--rest')?{rest:await p.evaluate(()=>__T.rest()),footPts:await p.evaluate(()=>__T.footPts(0))}:{}),frames:[]};
  for(const f of FR){res.frames.push({f,...await p.evaluate(f=>__T.probe(f),f)});if(errs.length)throw Error(errs.join('|'));}
}catch(e){await b.close();srv.close();console.log(JSON.stringify({ok:false,report:String(e.message||e).slice(0,400)}));process.exit(3);}
await b.close();srv.close();
fs.mkdirSync(path.dirname(path.resolve(OUT)),{recursive:true});fs.writeFileSync(OUT,JSON.stringify(res));
console.log(JSON.stringify({ok:true,frames:res.frames.length,out:OUT}));
