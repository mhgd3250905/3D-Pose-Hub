import { floorPushup } from './_floor-pushup-r1.mjs';

// The inner envelopes of the V5 index and thumb both reach the midline at
// 39.6° of inward yaw and 102.1 mm of wrist offset. Their contacts are
// 64 mm apart along the mat, leaving an opening between the two fingers.
export default floorPushup({
  id: 'h-diamond-pushup-r2', name: '钻石俯卧撑', nameEn: 'Diamond Push-Up',
  halfWidth: 0.1021, fingerIn: 0.8273, elbowFlare: 0.17,
  view: [-0.98, 0.82, 0.64],
});
