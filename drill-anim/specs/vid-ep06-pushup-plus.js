// vid-ep06-pushup-plus (EP.06 N1, correct): see _ep06-serratus.mjs. Top: blades protract along the chest front axis, upper back domes (r2).
import { pushupPlus } from './_ep06-serratus.mjs';
export default pushupPlus({ id: 'vid-ep06-pushup-plus', name: '俯卧撑+（顶端推开）', nameEn: 'Push-Up Plus',
  shift: [0, 0, 0.085], arch: { bodyDeg: -32, press: 0.005, headDeg: -38 },
  note: 'top: shoulder blades spread around the ribs, upper back domes between the blades (thoracic flexion), gaze on the floor ahead' });
