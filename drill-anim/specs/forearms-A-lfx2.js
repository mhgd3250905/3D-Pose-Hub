// Four forward/back rocks per hand position, then move one hand at a time.
// +X toward the head. Knees and tucked toes stay braced throughout.
import base from './forearms-A-lfx1.js';
const s = structuredClone(base);
s.id = 'forearms-A-lfx2';
s.revisionOf = base.id;
const {base: body, deltas} = s.pose;
for (const foot of Object.values(body.feet)) {
  foot.at[0] = -.89460;
  foot.pitch = 88;
  foot.pole[1] = .058;
}
for (const c of body.constraints) if (c.type === 'mid') c.at[1] = .058;
const {PI, sin, cos} = Math;
const rep = 44, hold = 4 * rep, turn = [24, 24, 42, 38];
const blocks = turn.map((d, i) => hold * i + 2 * turn.slice(0, i).reduce((a,b) => a+b,0));
const N = blocks[3] + hold + 2 * turn[3];
// The back of the hand is 5 mm thinner than the palm. Follow that
// difference at the shoulder to keep both elbows long on landing.
s.solveShoulders = true;
body.shoulders = {left:[0,0,0], right:[0,0,0]};
deltas.adjustL = {shoulders:{left:[0,0,.005]}};
deltas.adjustR = {shoulders:{right:[0,0,.005]}};
const tracks = {};
for (const key of Object.keys(deltas)) if (/^(r5|lfx|pf)/.test(key)) delete deltas[key];
const ease = x => (1 - cos(PI * Math.max(0, Math.min(1, x)))) / 2;
for (let i = 0; i <= N; i++) {
  const b = blocks.findLastIndex(j => j <= i % N), k = i % N - blocks[b];
  function add(name, v) { (tracks[name] ??= []).push([i/30, v, 'linear']); }
  const depth = [.62,.76,.89,1][Math.floor(k / rep)];
  // Ease into the first reach and settle after the fourth return.
  const edge = Math.min(k, hold-k);
  const envelope = edge < 0 ? 0 : 1 - (1 - Math.min(1, edge/11))**3;
  const phase = 2 * PI * (k % rep) / rep;
  add('rock', k < hold ? depth * envelope * (sin(phase) * [.57,.59,.47,.4][b] + (b === 3 ? .08 : 0)) : 0);
  ['qF','qS','qB','qD'].forEach((q,j) => add(q, +(b === j && k <= hold)));
  for (const [side, tag, sign, order] of [['right','R',1,0],['left','L',-1,1]]) {
    const u = Math.min(1, Math.max(0, (k-hold)/turn[b] - order));
    const v = .77*ease(u)+.23*u, lift = sin(PI*u)**2;
    // Curl through fingers pointing down in the air, rotating the forearm
    // as the wrist passes neutral. Roll back over the same axis to reset.
    const yaw = [v, 1+v, 2*(1-v), 0][b] * PI/2;
    const ext = [1-.14*lift,1-.2*lift,1-1.91*v,-.91+1.91*v][b] * PI/2;
    const x = cos(yaw), z = sign*sin(yaw);
    const finger = [sin(ext)*x, -cos(ext), sin(ext)*z];
    const normal = [-cos(ext)*x, -sin(ext), -cos(ext)*z];
    const back = [0,0,ease(u),1-ease(u)][b];
    add('adjust'+tag,back);
    const wrist = [-(b < 2 ? .065 : .22)*lift, .031-.005*back+(b < 2 ? .054 : .165)*lift, sign*(.19+.045*lift)];
    const h = body.hands[side].free;
    add('w'+tag,1);
    add('k'+tag,+(u === 0 || u === 1));
    add('x'+tag,0);
    for (const [name, vec] of Object.entries({finger, normal, wrist}))
      vec.forEach((a,j) => add('f'+name[0]+j+tag, a-h[name][j]));
    // r5's existing humerus/forearm split, driven by palm direction.
    add('ht1_'+side, side === 'right' ? 24 + 251*yaw/PI : 35 - 204*yaw/PI);
  }
}
s.timeline = {duration:N/30,tracks};
s.highlight.pulseAt = blocks.flatMap(i => [0,1,2,3].map(j => (i+(j+.25)*rep)/30));
s.keyFrames = blocks.map(i => (i+3.25*rep)/30);
export default s;
