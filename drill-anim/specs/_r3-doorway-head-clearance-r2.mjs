// Raise the header while preserving the mounted bar, support, and reviewed motion.
export function raiseDoorLintel(source) {
  const [shaft, leftJamb, rightJamb, lintel, ...fixtures] = source.props;
  const underside = 2.23;
  const rise = underside - lintel.at[1];
  const extendJamb = jamb => ({ ...jamb, size: [jamb.size[0], jamb.size[1] + rise, jamb.size[2]] });
  return {
    ...source,
    id: source.id + '-r2',
    revisionOf: source.id,
    props: [shaft, extendJamb(leftJamb), extendJamb(rightJamb),
      { ...lintel, at: [lintel.at[0], underside, lintel.at[2]] }, ...fixtures],
  };
}
