# 健身动作预览 B3

从 `main` 的 `9f22b1329bf7c11a153e211443f6747b6356f40e` 开出 `qua/fitness-b3`。五项候选使用 `training-human-v3-armfix@0.1.0-r2` 编排，预览用 V5 `coach-v3r3-wristfix`。虾式单腿蹲、毛毛虫手走通过首轮验收，其余三项返工后待复验。

| 动作 | 节奏 | 配方 |
| --- | --- | --- |
| 单腿坐椅站起 | 下蹲 3 秒，轻触椅面 1 秒，起身 1 秒 | [h-pistol-box-squat](recipes/h-pistol-box-squat.json) · 近似保留 |
| 虾式单腿蹲 | 下蹲 3 秒，直接用 1 秒起身 | [h-shrimp-squat](recipes/h-shrimp-squat.json) |
| 毛毛虫手走 | 左右手每步约 0.5 秒 | [h-inchworm](recipes/h-inchworm.json) |
| 熊爬前后往返 | 前进两步，后退两步，每步 1 秒 | [h-bear-crawl](recipes/h-bear-crawl.json) |
| 螃蟹步前后小走 | 前进两步，后退两步，每步 1 秒 | [t-crab-walk-in-place](recipes/t-crab-walk-in-place.json) |

按改单移除 `h-copenhagen-long`。主线 `full-body-gaps-r2` 已包含 [长杠杆哥本哈根侧撑](../full-body-gaps-r2/recipes/h-long-lever-copenhagen-hold.json)。

单腿坐椅站起（单腿坐箱深蹲）按「近似保留」列为独立候选。主线的扶门框单腿蹲 `h-doorframe-assisted-pistol-squat` 与它近似，坐椅版用椅面限定下蹲深度。

既有 r2 的 151 个 V5 采样帧均无求解警告。空脚脚跟离地 135.54–204.45 毫米，支撑鞋底贴地，第 3–4 秒触椅面的表面重叠为 0.20 毫米。循环首尾骨盆和双踝位置一致，V5 脊柱最大角差约 0.19°。本次四相位 × 四视角拼图沿用这版画面，待 mhgd 验收。

螃蟹步的返工版使用头部动作扩展。复现时用 [带头部动作扩展的 V5 渲染入口](../../../tools/neck-relief-r1/v5/render-masters-v5r2.mjs)。
