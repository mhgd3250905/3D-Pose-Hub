// All lengths below are metres in the neutral AF bind pose. The line filter
// integrates narrow marks as they approach one pixel on the distant camera.
const filters = `
float r6Line(float d, float width) {
  float aa = max(fwidth(d), 0.00012);
  return (1.0 - smoothstep(max(0.0, width - aa), width + aa, abs(d))) * min(1.0, width / aa);
}
float r6Band(float x, float lo, float hi, float fade) {
  return smoothstep(lo - fade, lo + fade, x) * (1.0 - smoothstep(hi - fade, hi + fade, x));
}
`;

const details = {
  hand: `
    float x = abs(vR6Rest.x);
    float z = vR6Rest.z;
    float palm = 1.0 - smoothstep(0.34, 0.56, vR6.w);
    float thenar = r6Line(x - 0.709 - 13.0*(z+0.008)*(z+0.008), 0.0017)
                  * r6Band(z, -0.025,0.035,0.007);
    float arch = r6Line(x - 0.745 - 0.15*z + 4.5*z*z, 0.0016)
                  * r6Band(z,-0.043,0.021,0.006);
    float knuckle = r6Line(x - 0.766 + 4.0*(z+0.014)*(z+0.014), 0.0012)
                  * r6Band(z,-0.040,0.021,0.004);
    lit = mix(lit, shc * 0.90, palm * max(thenar,arch) * 0.52 + (1.0-palm)*knuckle*0.24);
  `,
  laces: `
    // The raised lace mesh casts its own broad modelling shadow.
    lit = mix(lit, shc, 0.17 + 0.18 * vR6.x);
  `,
  upper: `
    float lateral = abs(abs(vR6Rest.x) - 0.084);
    float toe = r6Line(vR6Rest.z - 0.137 + 0.45*lateral, 0.0021)
              * smoothstep(0.020,0.042,vR6Rest.y);
    float welt = r6Line(vR6Rest.y - 0.020 - 0.006*smoothstep(0.08,0.18,vR6Rest.z),0.0021);
    lit = mix(lit, shc*0.86, max(toe*0.38,welt*0.57));
  `,
  sole: `
    float lateral = abs(abs(vR6Rest.x) - 0.084);
    float z = vR6Rest.z;
    float groove = abs(fract((z + 0.55*lateral)/0.035 + 0.5) - 0.5) * 0.035;
    float pads = max(r6Band(z,-0.063,0.006,0.007),r6Band(z,0.063,0.177,0.012));
    float mask = (1.0-smoothstep(0.18,0.46,vR6.w)) * pads * r6Band(lateral,0.006,0.041,0.005);
    lit = mix(lit, shc*0.80, mask*r6Line(groove,0.0026)*0.62);
  `,
  cloth: `
    float h = vR6.y*0.022;
    float bevel = (1.0 - smoothstep(0.0003,0.0075,h));
    float seam = r6Line(h-0.0064,0.00115);
    lit = mix(lit, alb*1.04, bevel*0.22);
    lit = mix(lit, shc*0.91, seam*0.28);
  `
};

function changed(shader, pattern, replacement) {
  if (!shader.includes(pattern)) throw Error('R6 requires the frozen toon-r5 shader: '+pattern);
  return shader.replace(pattern, replacement);
}

// Every triangle of each frozen AF primitive uses the same one-hot palette.
// Let GLSL fold the existing palette branches and discard the original vec4 input.
function fixedPalette(material, index) {
  const color = [0,1,2,3].map(i => i===index ? '1.0' : '0.0').join(',');
  material.vertexShader = changed(changed(material.vertexShader,
    'attribute vec4 toonW;', ''), 'varying vec4 vW;', '');
  material.fragmentShader = changed(material.fragmentShader, 'varying vec4 vW;',
    'const vec4 vW = vec4('+color+');');
}

export function shadeSurface(material, role, palette) {
  fixedPalette(material, palette);
  const needsRest = role==='hand' || role==='upper' || role==='sole';
  const cloth = role==='shirt' || role==='pants';
  const detail = cloth ? details.cloth : details[role] ?? '';
  const channel = {skin:'z', shirt:'yz', pants:'yz', hand:'w', sole:'w', laces:'x'}[role];
  const vary = (channel ? 'varying '+(cloth?'vec2':'float')+' vR6Part;\n' : '') +
    (needsRest ? 'varying vec3 vR6Rest;\n' : '');
  const assign = (channel ? 'vR6Part = r6Feature.'+channel+';' : '') + (needsRest ?
    '\nvR6Rest = position*0.861466 + vec3(0.000025,0.867466,0.052559);' : '');
  material.vertexShader = (channel ? 'attribute vec4 r6Feature;\n' : '') + vary +
    changed(material.vertexShader,'vW = toonW;',assign);
  const transition = cloth ? '0.008 + 0.135*vR6Part.y' : role==='skin' ? '0.008 + 0.135*vR6Part' : '0.030';
  const roleDetail = detail.replaceAll('vR6.y','vR6Part.x').replaceAll('vR6.w','vR6Part').replaceAll('vR6.x','vR6Part');
  material.fragmentShader = vary + (detail ? filters : '') +
    changed(changed(material.fragmentShader,'max(fwidth(nl), 1e-4)', 'max(fwidth(nl), '+transition+')'),
      'gl_FragColor = vec4(lit, 1.0);', roleDetail+'\ngl_FragColor = vec4(lit, 1.0);');
}

export function shadeOutline(material, role, palette) {
  fixedPalette(material, palette);
  const pressure = {
    skin: '(1.0 - 0.18*r6Feature.x*r6Feature.z)',
    shirt: '(0.97 - 0.30*r6Feature.x - 0.16*r6Feature.z)',
    pants: '(0.97 - 0.36*r6Feature.x - 0.22*r6Feature.z)',
    hand: '(0.92 - 0.28*r6Feature.x)',
    upper: '(0.95 - 0.24*r6Feature.x)',
    sole: '(0.94 - 0.11*r6Feature.x)',
    sock: '0.80'
  }[role];
  let shader = changed(material.vertexShader, 'uF * 3.0', 'uF * 2.0');
  shader = changed(shader,'l > 1e-4 ? d / l : vec2(0.0)', 'd * (smoothstep(0.035, 0.36, l) / max(l, 0.0001))');
  material.vertexShader = (role==='sock'?'':'attribute vec4 r6Feature;\n')+
    changed(changed(shader,'vW = toonW;', ''),
      shader.includes('float width = olW;') ? ', width);' : ', olW);',
      shader.includes('float width = olW;') ? ', width*'+pressure+');' : ', olW*'+pressure+');');
}

export function shadeHair(material) {
  material.fragmentShader = changed(changed(material.fragmentShader,
    'max(fwidth(ny), 1e-4)', 'max(fwidth(ny), 0.055)'),
    'ring * face * 0.6', 'ring * face * 0.38');
}

