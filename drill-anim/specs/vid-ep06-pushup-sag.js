// vid-ep06-pushup-sag (EP.06 N2, wrong, exaggerated): frame-for-frame N1 except the top: blades retract -5 cm and elevate +2.5 cm
// (shrug toward the ears); the chest sinks between the shoulders. See _ep06-serratus.mjs.
import { pushupPlus } from './_ep06-serratus.mjs';
export default pushupPlus({ id: 'vid-ep06-pushup-sag', name: '俯卧撑顶端塌肩（错误）', nameEn: 'Push-Up Top Scapular Sag (wrong)',
  shift: [0, 0.025, -0.05], note: 'top: shoulder blades squeezed together and dropped, chest sinks between the shoulders, shoulders shrug' });
