import original from './h-band-bent-over-row.js';

// Keep the grip axis and exit at the front rim of each fist. The foot
// bone is at ankle height, so the return section runs under both soles.
const s = structuredClone(original);
s.id = 'h-band-bent-over-row-r2';
s.revisionOf = original.id;
const [left, right, bridge] = s.props;
s.props = [left, right].flatMap((p, i) => {
  const exit = { ...p.from, offset: [...p.from.offset.slice(0, 2), .058] };
  p.to.offset = [i ? -.062 : .062, -.078, .06];
  return [{ ...p, to: exit }, { ...p, from: exit }];
});
s.props.push({ ...bridge, from: left.to, to: right.to });
export default s;
