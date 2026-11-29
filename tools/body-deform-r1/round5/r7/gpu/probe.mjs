// An explicit offscreen WebGL2 solver experiment. Does not patch playback.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare,applySample} from '../../../rig.mjs';
import {loadAirFlare} from '../../../round3/playback.mjs';

async function referenceInputs(){
  const refUrl=new URL('../../../reference/crotchfix.js',import.meta.url);
  let source=await (await fetch(refUrl)).text();
  const a='    // 合成：B 只补 A 沿 D 未提供的部分';
  const b='    // 平滑 + 限幅';
  if(!source.includes(a)||!source.includes(b))throw Error('Reference instrumentation marker missing');
  source=source.replace("'three'",JSON.stringify(import.meta.resolve('three')))
    .replace('  let dirty = false','  const currentProbe={}; let dirty = false')
    .replace(a,'    currentProbe.rowShift=Float32Array.from(dv);\n'+a)
    .replace(b,'    currentProbe.seed=Float32Array.from(dv);\n'+b)
    .replace('return { stats: st, params: P, update };','return {stats:st,update, currentProbe, inputs:{NBo,NBi,hN,cN,D,dv,S}};');
  const objectUrl=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  let install;
  try{({applyCrotchFix:install}=await import(objectUrl));}finally{URL.revokeObjectURL(objectUrl);}
  const glb=new URL('../../../round3/r3/assets/coach-v4-candidate-r3.glb',import.meta.url);
  const [file,track]=await Promise.all([fetch(glb).then(r=>r.arrayBuffer()),loadAirFlare()]);
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file,'');
  const rig=prepare(scene);
  return {rig,track,layer:install({scene,mesh:rig.pants})};
}

const vs=`#version 300 es
void main(){
  vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(xy*2.-1.,0.,1.);
}`;
const fs=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
uniform sampler2D state,parameters,rowShift,seed,older;
uniform usampler2D edgeStart,edges;
uniform vec3 direction;
uniform int passId;
uniform float coefficient, chebScale;
layout(location=0) out vec4 value;
ivec2 vertex(int i) {return ivec2(i&127,i>>7);}
vec2 splitSum(float a,float b){
  float hi=a+b, v=hi-a;
  return vec2(hi,(a-(hi-v))+(b-v));
}
vec2 addPair(vec2 a,vec2 b){
  vec2 s=splitSum(a.x,b.x);
  return splitSum(s.x,s.y+a.y+b.y);
}
vec2 mulPair(vec2 a,vec2 b){
  float ah=uintBitsToFloat(floatBitsToUint(a.x)&0xfffff000u);
  float bh=uintBitsToFloat(floatBitsToUint(b.x)&0xfffff000u);
  float al=a.x-ah,bl=b.x-bh;
  float hi=a.x*b.x;
  float lo=((ah*bh-hi)+ah*bl+al*bh)+al*bl;
  return splitSum(hi,lo+a.x*b.y+a.y*b.x);
}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  int i=p.y*128+p.x;
  if(i>=4909){value=vec4(0);return;}
  vec4 current=texelFetch(state,p,0);
  vec2 param=texelFetch(parameters,p,0).xy;
  if((passId==0 || passId==5) && param.y<=0.){value=vec4(param.x,0.,0.,0.);return;}
  if(passId==1){
    vec3 shift=texelFetch(rowShift,p,0).xyz;
    float height=max(0.,current.x-param.x);
    if(height>0.)shift += max(0.,height-dot(shift,direction))*direction;
    value=vec4(shift,0.);return;
  }
  if(passId==3){value=texelFetch(seed,p,0)*coefficient;return;}
  uvec2 se=texelFetch(edgeStart,p,0).xy;
  if(passId==5){
    vec2 acc=vec2(0.);
    for(uint j=se.x;j<se.x+se.y;j++){
      int idx=int(texelFetch(edges,ivec2(j&255u,j>>8),0).r);
      acc=addPair(acc,vec2(texelFetch(state,vertex(idx),0).x,0.));
    }
    vec2 avg=vec2(current.x,0.);
    if(se.y>0u){
      float n=float(se.y), q=acc.x/n;
      vec2 rem=addPair(acc,-mulPair(vec2(q,0.),vec2(n,0.)));
      avg=splitSum(q,(rem.x+rem.y)/n);
    }
    vec2 right=mulPair(vec2(param.y,0.),avg);
    vec2 left=mulPair(splitSum(1.,-param.y),vec2(param.x,0.));
    vec2 v=addPair(left,right);
    value=vec4(v.x+v.y,0.,0.,0.);return;
  }
  vec4 avg=current;
  if(se.y>0u){
    vec4 total=vec4(0);
    for(uint j=se.x;j<se.x+se.y;j++){
      int idx=int(texelFetch(edges,ivec2(j&255u,j>>8),0).r);
      total+=texelFetch(state,vertex(idx),0);
    }
    avg=total/float(se.y);
  }
  if(passId==0)value=vec4((1.-param.y)*param.x+param.y*avg.x,0.,0.,0.);
  else if(passId==2)value=.5*current+.5*avg;
  else value=texelFetch(seed,p,0)*coefficient+chebScale*avg-texelFetch(older,p,0);
}`;

const width=128,height=39,texels=width*height;
export function createKernel(inputs,suppliedGL){
  const gl=suppliedGL||document.createElement('canvas').getContext('webgl2',{antialias:false,depth:false,stencil:false});
  if(!gl || !gl.getExtension('EXT_color_buffer_float'))throw Error('RGBA32F render targets unavailable');
  const dbg=gl.getExtension('WEBGL_debug_renderer_info');
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const renderer=dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  function texture(data,internal=gl.RGBA32F,format=gl.RGBA,type=gl.FLOAT,w=width,h=height){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,type,data);
    return t;
  }
  const params=texture(null), row=texture(null), seed=texture(null), zero=texture(null);
  const neighbors=new Uint16Array(256*Math.ceil(inputs.NBi.length/256));
  neighbors.set(inputs.NBi);
  const spans=new Uint16Array(2*texels);
  for(let i=0;i<4909;i++){spans[2*i]=inputs.NBo[i];spans[2*i+1]=inputs.NBo[i+1]-inputs.NBo[i];}
  const starts=texture(spans,gl.RG16UI,gl.RG_INTEGER,gl.UNSIGNED_SHORT);
  const edges=texture(neighbors,gl.R16UI,gl.RED_INTEGER,gl.UNSIGNED_SHORT,256,neighbors.length/256);
  const buffers=[0,1,2].map(()=>{
    const tex=texture(null), fb=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('RGBA32F framebuffer incomplete');
    return {tex,fb};
  });
  const uniform=name=>gl.getUniformLocation(program,name);
  const loc=Object.fromEntries(['direction','passId','coefficient','chebScale'].map(k=>[k,uniform(k)]));
  const units=['state','parameters','rowShift','seed','older','edgeStart','edges'];
  units.forEach((name,i)=>gl.uniform1i(uniform(name),i));
  const vao=gl.createVertexArray();
  function bind(i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);}
  function upload(t,data){
    bind(0,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,width,height,gl.RGBA,gl.FLOAT,data);
  }
  function prepareFrame(layer){
    const {hN,cN,D}=layer.inputs;
    const par=new Float32Array(texels*4),rows=new Float32Array(texels*4),initial=new Float32Array(texels*4);
    for(let i=0;i<4909;i++){
      par[i*4]=hN[i];par[i*4+1]=cN[i];
      for(let j=0;j<3;j++){rows[i*4+j]=layer.currentProbe.rowShift[3*i+j];initial[i*4+j]=layer.currentProbe.seed[3*i+j];}
    }
    uploadPacked(par,rows,initial,D);
  }
  function uploadPacked(par,rows,initial,D){
    gl.useProgram(program);gl.bindVertexArray(vao);
    gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);gl.disable(gl.STENCIL_TEST);
    gl.colorMask(true,true,true,true);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
    if(par)upload(params,par);
    if(rows)upload(row,rows);
    if(initial)upload(seed,initial);
    bind(1,params);bind(2,row);bind(3,seed);bind(4,zero);bind(5,starts);bind(6,edges);
    gl.uniform3f(loc.direction,D.x,D.y,D.z);gl.viewport(0,0,width,height);
  }
  const weights=[];
  let c=1;for(let i=1;i<=70;i++)c*=(70+i)/(4*i);
  weights.push(c);
  for(let k=1;k<=26;k++){c*=(71-k)/(70+k);weights.push(2*c);}
  weights[0]+=1-weights.reduce((a,b)=>a+b,0);
  function execute(mode,destination,measure){
    bind(4,zero);
    const full=mode==='full190'||mode==='accurate190';
    let state=full?params:seed, idx=0, old=zero;
    const gpuQuery=timer&&measure?gl.createQuery():null;
    if(measure)gl.finish();
    const t=performance.now();
    if(gpuQuery)gl.beginQuery(timer.TIME_ELAPSED_EXT,gpuQuery);
    function step(pass,polyWeight,scale){
      const buf=buffers[idx];
      gl.bindFramebuffer(gl.FRAMEBUFFER,buf.fb);
      bind(0,state);bind(4,old);
      gl.uniform1i(loc.passId,pass);
      if(polyWeight!=null){gl.uniform1f(loc.coefficient,polyWeight);gl.uniform1f(loc.chebScale,scale);}
      gl.drawArrays(gl.TRIANGLES,0,3);
      old=mode==='hybrid26'?state:zero;state=buf.tex;idx=(idx+1)%buffers.length;
    }
    if(full){
      for(let i=0;i<120;i++)step(mode==='full190'?0:5);
      step(1);
    }
    if(mode==='hybrid26'){
      step(3,weights[26],0);old=zero;
      for(let j=25;j>=0;j--)step(4,weights[j],j?2:1);
    }else for(let i=0;i<70;i++)step(2);
    if(gpuQuery)gl.endQuery(timer.TIME_ELAPSED_EXT);
    const submitMs=performance.now()-t;
    if(measure)gl.finish();
    const finishedMs=performance.now()-t;
    const result=destination||new Float32Array(texels*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.FLOAT,result);
    const readMs=performance.now()-t;
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL command error in '+mode);
    return {result,submitMs,finishedMs,withReadbackMs:readMs,gpuQuery};
  }
  async function run(mode){
    const {gpuQuery,...record}=execute(mode,null,true);
    let gpuMs=null;
    if(gpuQuery){
      for(let i=0;i<100;i++){
        await new Promise(resolve=>setTimeout(resolve,1));
        if(gl.getQueryParameter(gpuQuery,gl.QUERY_RESULT_AVAILABLE)){
          if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpuMs=gl.getQueryParameter(gpuQuery,gl.QUERY_RESULT)*1e-6;
          break;
        }
      }
      gl.deleteQuery(gpuQuery);
    }
    return {...record,gpuMs};
  }
  return {renderer,timer:!!timer,prepareFrame,uploadPacked,run,
    runSync(mode,destination){execute(mode,destination,false);},
    dispose(){
      for(const b of buffers){gl.deleteTexture(b.tex);gl.deleteFramebuffer(b.fb);}
      for(const t of [params,row,seed,zero,starts,edges])gl.deleteTexture(t);
      gl.deleteVertexArray(vao);gl.deleteProgram(program);
      if(!suppliedGL)gl.getExtension('WEBGL_lose_context')?.loseContext();
    }};
}

function scaled(x,y,z,s){
  const l=s*Math.hypot(x,y,z);
  const k=l<1e-5?0:l>.07?s*.07/l:s;
  return [k*x,k*y,k*z];
}
function stats(values){
  values=values.filter(x=>x!=null).sort((a,b)=>a-b);
  if(!values.length)return null;
  return {p50:values[Math.floor((values.length-1)*.5)],p95:values[Math.floor((values.length-1)*.95)],max:values.at(-1)};
}
export async function measure({frames=[76,100,112,165,185,191,201,220,271,300,370,408,450,487,516,517,536,564,607,630,650,660],warmup=2}={}){
  const {rig,track,layer}=await referenceInputs();
  const trials=['full190','accurate190','hybrid70','hybrid26'];
  const gpu=createKernel(layer.inputs);
  const rows=[];
  try{
    for(const f of [...Array(warmup).fill(185),...frames]){
      applySample(rig,track.frames[f]);layer.update();
      if(layer.stats.s<=1e-4)continue;
      gpu.prepareFrame(layer);
      for(const mode of trials){
        const {result,...times}=await gpu.run(mode);
        let peak=0,id=-1,over=0;
        for(let i=0;i<4909;i++){
          const dv=layer.inputs.dv,s=layer.stats.s;
          const p=scaled(dv[3*i],dv[3*i+1],dv[3*i+2],s);
          const q=scaled(result[4*i],result[4*i+1],result[4*i+2],s);
          const mm=1000*Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
          if(!Number.isFinite(mm))throw Error('Nonfinite GPU offset for '+mode+' at '+i);
          if(mm>peak){peak=mm;id=layer.inputs.S[i];}
          if(mm>.1)over++;
        }
        rows.push({frame:f,mode,mm:peak,index:id,over,...times});
      }
    }
    const retained=rows.slice(warmup*trials.length);
    const summary=Object.fromEntries(trials.map(mode=>{
      const r=retained.filter(x=>x.mode===mode);
      const worst=r.reduce((a,b)=>a.mm>b.mm?a:b);
      return [mode,{frames:r.length,worst,over01:r.reduce((a,b)=>a+b.over,0),
        ...Object.fromEntries(['submitMs','finishedMs','withReadbackMs','gpuMs'].map(k=>[k,stats(r.map(v=>v[k]))]))}];
    }));
    return {renderer:gpu.renderer,timerQuery:gpu.timer,userAgent:navigator.userAgent,summary,rows:retained};
  }finally{gpu.dispose();}
}
