// Per-vertex correction in the same bind coordinates as crotchfix-v31.js.
// aV31{L,R} stores normalized thigh weight, twist taper, swing share and swing mask.
export const declarations = /* glsl */ `
attribute vec4 aV31L;
attribute vec4 aV31R;
uniform mat4 uV31C[2];
uniform mat4 uV31G[2];
uniform mat4 uV31Pelvis;
uniform vec4 uV31Axis[2]; // output-space swing axis and sin(theta/2)
uniform vec4 uV31Hip[2];  // output-space joint center and cos(theta/2)
uniform vec4 uV31Factors; // twist angles, then swing-volume gates
uniform float uV31On;

vec3 v31Rod(vec3 v, vec3 axis, float cosine, float sine) {
  return cosine*v + sine*cross(axis,v) + ((1.0-cosine)*dot(axis,v))*axis;
}

void v31Side(vec4 weights, mat4 c, mat4 g, vec4 axis, vec4 hip, float angle, float volume,
             vec3 p, vec3 n, vec3 pelvisP, vec3 pelvisN, inout vec3 dp, inout vec3 dn) {
  float beta = angle*weights.y;
  if (weights.x > 0.0 && beta != 0.0) {
    float cm = cos(beta)-1.0, sn = sin(beta);
    vec2 vp = (c*vec4(p,1.0)).xz;
    vec2 vn = (mat3(c)*n).xz;
    vec2 rp = weights.x*vec2(cm*vp.x+sn*vp.y,-sn*vp.x+cm*vp.y);
    vec2 rn = weights.x*vec2(cm*vn.x+sn*vn.y,-sn*vn.x+cm*vn.y);
    dp += g[0].xyz*rp.x + g[2].xyz*rp.y;
    dn += g[0].xyz*rn.x + g[2].xyz*rn.y;
  }
  float share = weights.z;
  if (share > 0.0 && volume > 0.0) {
    float w = 1.0-share+share*hip.w, h = share*axis.w, norm = w*w+h*h;
    float cPart = (w*w-h*h)/norm, sPart = 2.0*w*h/norm;
    float cFull = hip.w*hip.w-axis.w*axis.w, sFull = 2.0*hip.w*axis.w;
    vec3 pv = pelvisP-hip.xyz;
    vec3 radial = v31Rod(pv,axis.xyz,cPart,sPart);
    vec3 delta = radial - (1.0-share)*pv - share*v31Rod(pv,axis.xyz,cFull,sFull);
    float factor = weights.w*volume;
    dp += factor*radial*(max(0.0,dot(delta,radial))/max(1e-30,dot(radial,radial)));
    dn += factor*(v31Rod(pelvisN,axis.xyz,cPart,sPart) - (1.0-share)*pelvisN
                  - share*v31Rod(pelvisN,axis.xyz,cFull,sFull));
  }
}

void v31Correct(mat3 blend, vec3 p, vec3 n, out vec3 correctedP, out vec3 correctedN) {
  correctedP = p;
  correctedN = n;
  if (uV31On == 0.0 || aV31L.x+aV31R.x == 0.0) return;
  vec3 dp=vec3(0.0), dn=vec3(0.0);
  vec3 pelvisP = (uV31Pelvis*vec4(p,1.0)).xyz, pelvisN = mat3(uV31Pelvis)*n;
  v31Side(aV31L,uV31C[0],uV31G[0],uV31Axis[0],uV31Hip[0],uV31Factors.x,uV31Factors.z,p,n,pelvisP,pelvisN,dp,dn);
  v31Side(aV31R,uV31C[1],uV31G[1],uV31Axis[1],uV31Hip[1],uV31Factors.y,uV31Factors.w,p,n,pelvisP,pelvisN,dp,dn);
  mat3 inv = inverse(blend);
  correctedP = p + inv*dp;
  vec3 fixedN = n + inv*dn;
  float len = length(fixedN);
  correctedN = len > 0.0 ? fixedN/len : fixedN;
}
`;

export function patchV31(vertexShader) {
  for (const tag of ['#include <skinbase_vertex>', '#include <skinnormal_vertex>', '#include <begin_vertex>']) {
    if (!vertexShader.includes(tag)) throw Error('Unsupported V3R3 pants shader, missing ' + tag);
  }
  return declarations + vertexShader
    .replace('#include <skinbase_vertex>', `#include <skinbase_vertex>
      mat4 v31Bones = skinWeight.x*boneMatX + skinWeight.y*boneMatY + skinWeight.z*boneMatZ + skinWeight.w*boneMatW;
      vec3 v31BindPosition;
      vec3 v31BindNormal;
      v31Correct(mat3(bindMatrixInverse*v31Bones*bindMatrix),position,objectNormal,v31BindPosition,v31BindNormal);
      objectNormal=v31BindNormal;`)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = v31BindPosition;');
}

