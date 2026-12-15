import original from './h-forearm-plank-r2.js';

// Keep the original 183 cm mat. Centre it under both palms and toe pads.
export function onMat(spec,id) {
  const [mat]=spec.props;
  return {...spec,id,revisionOf:spec.id,props:[{...mat,at:[.48,0,0]}]};
}
export default onMat(original,'h-forearm-plank-r3');
