// vid-d-bboy-sanjiaocheng  Breaking 三角撑（= baby freeze）。开哥 2026-12-02 22:02：「保留之前做的那个 babyfreeze 改名为三角撑，保留这一个」。
// Alias of vid-d-baby-freeze-v7 (pose unchanged, same knobs / cameras / framing); only id and display name differ.
// 国内 b-boy 术语里「三角撑」即 baby freeze；之前的 vid-d-bboy-tripod（92a30c34，实为头手倒立收腿）不采用，文件保留未删。
import { BF, makeSpec, makePose } from './vid-d-baby-freeze-v7.js';

export const DUR = 1;
export { BF, makeSpec, makePose };
export const geo = (K = BF) => makePose(K).G;

export default makeSpec(BF, { id: 'vid-d-bboy-sanjiaocheng', name: 'Breaking 定格：三角撑（baby freeze）', nameEn: 'Breaking freeze: baby freeze (三角撑)' });
