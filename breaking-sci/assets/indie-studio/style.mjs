import { STUDIO_LIGHT } from './props.mjs';

/**
 * Restore the same native indie branch and surface paint used in the reviewed EP948 v7.
 * Supply native-environment.glsl or the approved Pose Studio ENV_NOISE_GLSL string.
 * contact.value is [worldX, worldY, worldZ, weight] and may follow the actor.
 */
export function createIndiePaint(T, takeEnvironment, { contact } = {}) {
  if (typeof takeEnvironment !== 'string' || !takeEnvironment.includes('vec3 stylizeEnv(')) {
    throw new TypeError('The native Pose Studio environment GLSL is required');
  }
  const sceneryContact=contact ?? {value:new T.Vector4()};
  let sourceKey=2166136261;
  for (let i=0;i<takeEnvironment.length;i++) {
    sourceKey=Math.imul(sourceKey ^ takeEnvironment.charCodeAt(i),16777619);
  }
  const programKey='pose-studio-indie-2-' + (sourceKey >>> 0).toString(16);
  function indieMaterial(color, {kind=0, light=STUDIO_LIGHT.light, tint=STUDIO_LIGHT.tint,
      local=false, strength=(local ? .70 : .68), side=T.FrontSide, opacity=1}={}) {
    const paint=new T.MeshStandardMaterial({color,roughness:.965,metalness:0,side,opacity,
      transparent:opacity<1,depthWrite:opacity===1});
    paint.name='Pose Studio indie scenery';
    paint.userData={nativeStyle:2,brushCoordinates:local?'object-space':'world-space',kind};
    const wallWash={value:new T.Vector4(...light)};
    const wallTint={value:new T.Color(tint)};
    paint.userData.dressingTint=wallTint.value;
    const uPaper={value:new T.Vector3(kind,Number(local),strength)};
    paint.onBeforeCompile=shader=>{
      paint.userData.nativeProgram=true;
      shader.uniforms.uDressingLight=wallWash;
      shader.uniforms.uDressingTint=wallTint;
      shader.uniforms.uDressingPaper=uPaper;
      shader.uniforms.uDressingContact=sceneryContact;
      shader.vertexShader=`
        varying vec3 vDressingWorld;
        varying vec3 vDressingLocal;
        varying vec3 vDressingNormal;
        varying vec2 vDressingUv;
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vDressingWorld=(modelMatrix*vec4(transformed,1.0)).xyz;
        vDressingLocal=transformed;
        vDressingNormal=normalize(mat3(modelMatrix)*normal);
        vDressingUv=uv;
      `);
      shader.fragmentShader=`
        #define ART_STYLE 2
        varying vec3 vDressingWorld;
        varying vec3 vDressingLocal;
        varying vec3 vDressingNormal;
        varying vec2 vDressingUv;
        uniform vec4 uDressingLight;
        uniform vec3 uDressingTint;
        uniform vec3 uDressingPaper;
        uniform vec4 uDressingContact;
        ${takeEnvironment}
        vec3 paintSceneIndie(vec3 lit) {
          vec3 n=normalize(vDressingNormal);
          vec3 w=pow(abs(n),vec3(5.0));
          w/=max(w.x+w.y+w.z,.001);
          vec3 surface=mix(vDressingWorld,vDressingLocal,uDressingPaper.y);
          vec2 p=surface.zy*w.x+surface.xz*w.y+surface.xy*w.z;
          vec2 slant=vec2(p.x+.30*p.y,p.y-.13*p.x);
          float textile=smoothstep(1.4,2.0,uDressingPaper.x);
          float bands=efbm2(slant*mix(vec2(4.2,16.0),vec2(13.0,3.4),textile));
          float field=efbm2(p*vec2(.88,1.13));
          float grit=evn2(slant*88.0);
          float veil=smoothstep(.26,.76,efbm2(p*vec2(2.3,3.2)+vec2(5.1,11.3)));
          vec3 d=(vDressingWorld-uDressingLight.xyz)*vec3(.51,.88,1.03)/uDressingLight.w;
          float air=exp(-dot(d,d)*1.20);
          float blockLight=smoothstep(.28,.60,air+(field-.5)*.14);
          float sideLit=smoothstep(-.28,.69,dot(n,normalize(vec3(-.52,.69,.38))));
          float horizontal=smoothstep(.54,.90,n.y);
          vec2 touch=(vDressingWorld.xz-uDressingContact.xz)*vec2(1.85,1.20);
          float contact=.31*exp(-dot(touch,touch)*1.55)*horizontal*uDressingContact.w;
          vec3 base=stylizeEnv(lit,p*2.0,.18,contact,1.0);
          float stroke=((bands-.5)*.16+(veil-.5)*.055+(grit-.5)*.038)*uDressingPaper.z;
          vec3 shadeTint=mix(vec3(.73,.75,.87),vec3(.95,.91,.90),horizontal);
          vec3 mid=mix(base*shadeTint,base,mix(.28,.86,sideLit));
          if (uDressingPaper.x>2.25 && uDressingPaper.x<2.70) {
            float u=vDressingUv.x, v=vDressingUv.y;
            float fold1=1.0-smoothstep(.021,.109,abs(u-(.22+.09*sin(v*2.55))));
            float fold2=1.0-smoothstep(.030,.160,abs(u-(.72-.08*sin(v*2.50))));
            mid*=1.0-.19*fold1-.13*fold2;
            mid+=vec3(.033,.014,.025)*(1.0-fold1)*smoothstep(.20,.82,u)*.54;
          }
          float colorKey=(.045*air+.078*blockLight)*(.44+.52*sideLit);
          vec3 wash=uDressingTint*colorKey*uDressingPaper.z;
          vec3 layered=mid*(.93+stroke+.12*blockLight)+wash;
          return clamp(layered,0.0,1.0);
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight=paintSceneIndie(outgoingLight);
        if (uDressingPaper.x>2.80) {
          vec2 edge=min(vDressingUv,vec2(1.0)-vDressingUv);
          vec2 pace=smoothstep(vec2(0.0),vec2(.23,.20),edge);
          diffuseColor.a*=pace.x*pace.y;
        }
        #include <opaque_fragment>
      `);
    };
    paint.customProgramCacheKey=()=>programKey;
    return paint;
  }

  return indieMaterial;
}

/** Reapply the original indie roles when loading the companion GLB files. */
export function restoreIndieFinish(root, paint) {
  const restored=new Map();
  function forSurface(source) {
    const role=source.userData.indieProp;
    if (!role) return source;
    if (!restored.has(source)) {
      const material=paint(source.color,role);
      material.name=source.name;
      material.userData.indieProp=role;
      material.emissive.copy(source.emissive);
      material.emissiveIntensity=source.emissiveIntensity;
      restored.set(source,material);
    }
    return restored.get(source);
  }
  root.traverse(part=>{
    if (!part.isMesh) return;
    part.material=Array.isArray(part.material)?part.material.map(forSurface):forSurface(part.material);
  });
  return root;
}
