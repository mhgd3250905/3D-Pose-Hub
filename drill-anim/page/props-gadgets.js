// drill-anim props: everyday gadgets for promo scenes (phone, Bluetooth speaker). Same toon shading + rim as props.js / the body.
// Loaded after props.js by lib/boot.mjs (props-*.js). Not used by any training drill; added 2026-12-03 for the volume-booster promo.
// spec: {type:'phone', at:[x,y,z], yaw:deg, rot:[[axis,deg]..], attach:'rightHand'|..., size:[w,h,d] (0.074,0.158,0.0085),
//        colour:'#2c2e34', screen:'#10131a' | an image url (texture shown on the screen, portrait), screenOn:true}
//   local frame: screen faces +Z, long axis +Y, centred on the body.
// spec: {type:'btSpeaker', at:[x,0,z], yaw:deg, length:0.19, r:0.037, colour:'#2c2e34', accent:'#e8462a', pump:0..1}
//   local frame: lying on the floor (y=0 = bottom of the rubber foot), long axis X, logo strip faces +Z.
//   o.userData.radiators = the two end passive-radiator cones; set o.userData.setPump(k) (k 0..1) per frame to make them pump.
(function(){
const P = window.__props; if (!P) return;
const T = () => window.__toonT;
const add0 = P.add;
function roundRect(t, w, h, r) { const s = new t.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function slab(t, w, h, d, r, mat, bevel) { const b = bevel ?? Math.min(d * 0.35, r * 0.6);
  const g = new t.ExtrudeGeometry(roundRect(t, w - 2 * b, h - 2 * b, Math.max(r - b, 0.0005)), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 10 });
  g.translate(0, 0, -(d - 2 * b) / 2); g.computeVertexNormals(); return new t.Mesh(g, mat); }
function flat(t, mat) { mat.toneMapped = false; return mat; }
const MY = {
  phone(th, s) { const t = T(); const g = new t.Group(); const [W, H, D] = s.size || [0.074, 0.158, 0.0085];
    const body = P.mat(th, { base: s.colour || th.base, rimK: 0.9 }), trim = P.mat(th, { base: s.trim || th.edge || '#3a3d44', rimK: 1.0 });
    g.add(slab(t, W, H, D, 0.011, body));
    // side buttons (right: power; left: volume up / down)
    const btn = (x, y, len) => { const m = new t.Mesh(new t.BoxGeometry(0.0016, len, D * 0.42), trim); m.position.set(x, y, 0); g.add(m); };
    btn(W / 2 + 0.0004, H * 0.16, 0.016); btn(-W / 2 - 0.0004, H * 0.24, 0.011); btn(-W / 2 - 0.0004, H * 0.12, 0.011);
    // screen: inset glass, flat-lit (unaffected by the toon ramp, like a lit display)
    const sw = W - 0.0052, sh = H - 0.0052, z = D / 2 + 0.0002;
    let smat; if (typeof s.screen === 'string' && /^(https?:|data:)|\.(png|jpe?g|webp)$/i.test(s.screen)) { const tex = new t.TextureLoader().load(s.screen); tex.colorSpace = t.SRGBColorSpace; smat = flat(t, new t.MeshBasicMaterial({ map: tex })); }
    else smat = flat(t, new t.MeshBasicMaterial({ color: new t.Color(s.screenOn === false ? '#07080b' : (s.screen || '#10131a')) }));
    const sgeo = new t.ShapeGeometry(roundRect(t, sw, sh, 0.009), 10); const uv = sgeo.attributes.uv, pos = sgeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / sw + 0.5, pos.getY(i) / sh + 0.5);
    const scr = new t.Mesh(sgeo, smat); scr.position.z = z; scr.name = 'phoneScreen'; g.add(scr);
    const cam = new t.Mesh(new t.CircleGeometry(0.0022, 16), flat(t, new t.MeshBasicMaterial({ color: '#000000' }))); cam.position.set(0, sh / 2 - 0.0055, z + 0.0001); g.add(cam);
    // back camera island + two lenses
    const isl = slab(t, 0.026, 0.026, 0.0024, 0.006, trim, 0.0007); isl.position.set(-W / 2 + 0.019, H / 2 - 0.019, -D / 2 - 0.0009); g.add(isl);
    for (const dy of [0.0055, -0.0055]) { const l = new t.Mesh(new t.CylinderGeometry(0.0042, 0.0042, 0.0016, 24), P.mat(th, { base: '#121318', rimK: 1.2 })); l.rotation.x = Math.PI / 2;
      l.position.set(-W / 2 + 0.019, H / 2 - 0.019 + dy, -D / 2 - 0.0028); g.add(l); }
    g.userData.screen = scr; return g; },
  btSpeaker(th, s) { const t = T(); const g = new t.Group(); const L = s.length || 0.19, R = s.r || 0.037, foot = 0.004;
    const shell = P.mat(th, { base: s.colour || th.base, rimK: 0.8 }), grille = P.mat(th, { base: s.grille || th.edge || '#3a3d44', rimK: 0.6 }),
      rubber = P.mat(th, { base: '#1d1f24', rimK: 0.9 }), accent = P.mat(th, { base: s.accent || '#e8462a', rimK: 0.4 });
    const ax = new t.Group(); ax.position.y = R + foot; g.add(ax);
    // fabric grille body + raised ribs
    const bodyM = new t.Mesh(new t.CylinderGeometry(R, R, L * 0.86, 48, 1, true), grille); bodyM.rotation.z = Math.PI / 2; ax.add(bodyM);
    for (const i of [-1, 1]) { const rib = new t.Mesh(new t.TorusGeometry(R + 0.0005, 0.0012, 6, 48), rubber); rib.rotation.y = Math.PI / 2; rib.position.x = i * L * 0.41; ax.add(rib); }
    // rubber end caps with passive radiators
    const rads = [];
    for (const e of [-1, 1]) { const cap = new t.Mesh(new t.CylinderGeometry(R * 1.04, R * 1.04, L * 0.07, 48), rubber); cap.rotation.z = Math.PI / 2; cap.position.x = e * L * 0.465; ax.add(cap);
      const rim = new t.Mesh(new t.TorusGeometry(R * 0.86, R * 0.07, 10, 48), rubber); rim.rotation.y = Math.PI / 2; rim.position.x = e * L * 0.5; ax.add(rim);
      const rad = new t.Group(); rad.position.x = e * L * 0.5; ax.add(rad);
      const cone = new t.Mesh(new t.SphereGeometry(R * 0.8, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.28), shell); cone.rotation.z = -e * Math.PI / 2; cone.scale.y = 0.45; cone.position.x = -e * R * 0.62; rad.add(cone);
      const hub = new t.Mesh(new t.CircleGeometry(R * 0.3, 32), accent); hub.rotation.y = e * Math.PI / 2; hub.position.x = e * R * 0.0006 + e * 0.0001; rad.add(hub);
      rad.userData.e = e; rads.push(rad); }
    // logo strip on the front, control buttons on top, rubber foot underneath
    const strip = slab(t, L * 0.3, 0.012, 0.004, 0.006, accent, 0.0012); strip.position.set(0, 0, R + 0.0004); ax.add(strip);
    const btns = [-0.03, -0.01, 0.01, 0.03].map(x => { const b = new t.Mesh(new t.CylinderGeometry(0.0045, 0.0045, 0.003, 20), rubber); b.position.set(x * L / 0.19, R + 0.0006, 0); ax.add(b); return b; });
    const ft = slab(t, L * 0.7, 0.012, 0.008, 0.005, rubber, 0.002); ft.rotation.x = Math.PI / 2; ft.position.y = -R - foot * 0.2; ax.add(ft);
    // carry strap loop at the +X end
    const strap = new t.Mesh(new t.TorusGeometry(0.014, 0.0026, 8, 24, Math.PI), rubber); strap.rotation.z = -Math.PI / 2; strap.position.set(L * 0.5 + 0.002, R * 0.55, 0); ax.add(strap);
    g.userData.radiators = rads; g.userData.buttons = btns;
    g.userData.setPump = k => { for (const r of rads) r.position.x = r.userData.e * (L * 0.5 + R * 0.12 * k); };
    if (s.pump) g.userData.setPump(s.pump);
    return g; },
};
P.gadgets = MY;
P.add = function(theme, s) { if (!MY[s.type]) return add0(theme, s);
  const v = flareInspector.viewer; const o = MY[s.type](theme.props, s); o.name = 'prop_' + s.type; o.userData.spec = s; o.frustumCulled = false; o.traverse(c => { c.frustumCulled = false; });
  v.scene.add(o); P.list.push(o); P.place(o); return o; };
P.types = [...new Set([...(P.types || []), ...Object.keys(MY)])];
})();
