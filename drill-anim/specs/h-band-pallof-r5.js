import base from './h-band-pallof-r4.js';
// Keep the D-loop forward of the right wrist and toward the post.
export default {...base,id:'h-band-pallof-r5',revisionOf:base.id,
  props:base.props.map(o=>o.type==='dHandle'?{...o,angle:120}:o)};

