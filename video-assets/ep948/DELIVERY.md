# EP.948 @cause 交付说明（DRAFT — 新做动作，等开哥验收）

## 结论
- **这一镜是新动作 `sit-slouch-A` + `sit-slouch-B`，库里没有现成动作**（全库 `git grep -i slouch` = 0）；按「铁规矩」第 7 条**先出草稿、停下来等开哥验收，未正式渲染、未放进工作台 inbox**。
- 草稿关键帧：`video-assets/ep948/drafts/cause/`（9 张 720×720 + `contact-sheet.png`）。
- 正式出片方案已备好：`specs/`（新动作） + `recipes/sit-slouch-A.json`、`-B.json`（V6 生产配方），在 GPU 渲染机上执行 `tools/v6/render-masters-v6.mjs --recipe ...` 即可出 V6-toon 母帧。

## 每镜一行

| 镜 | 用了什么 / 是否新做 | 交付文件 | 状态 / 没做成的原因 |
|---|---|---|---|
| 3 @cause | **新做动作草稿** sit-slouch-A(q34 全景) + sit-slouch-B(side 右侧近景)，同一动作同帧对齐；PoseHub 无现成动作 | `drafts/cause/A_01…A_06_*.png`、`B_04…B_06_*_side_*.png`、`contact-sheet.png` | **草稿阶段，等验收**；本机 headless 下 V6-toon 着色器编译失败（`Shader Error 1282`），无法本地出正式成片 → 草稿改用同一 PoseHub 解算引擎的默认 body 预览姿态 |

## 关键限制（正式出片前须知道）
1. V6 未在本机出片（Three.js 着色器编译失败，环境问题）。正式成片需在 GPU 渲染机用 `recipes/` 出 V6。
2. 草稿 B 是中近景，正式 B 要更紧（只框髋和腰）。
3. 肌肉高亮（b4 髋屈肌红）配色/交接方式待定：草稿用 `hip-flexors` 高亮示意。

## 待开哥定方向
A 认可动作方向 → 我在 GPU 机器出 V6 正式母帧并交 `cause.rgb-alpha.mp4`；
B 调整动作（塌腰幅度/靠背角度/手位/机位松紧）→ 改 spec 再出草稿；
C 换机体/画法 → 按对应 recipe 出。

## 复现
```
# 见 video-assets/ep948/scripts/render_draft.ps1（preview 路径）与 recipes/*.json（V6 生产路径）
```

## 分支
- 分支：`video/ep948-20261210-221410`
- 提交号：见本文件所在提交（git log -1）。
