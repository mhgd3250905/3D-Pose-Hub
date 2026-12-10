# EP.948 @cause · sit-slouch 新动作草稿（draft — 等开哥验收，未正式渲染）

> 本目录只是**动作草稿**，不是成片，也没有放进工作台 inbox。按任务书「铁规矩」第 7 条：
> 库里没有能直接覆盖这一镜的现成动作，需要新做，所以先出草稿、**停下来等开哥验收**，不直接正式渲染。

## 这一镜要什么（任务书 @cause 原文摘要）

新画面 `sit-slouch-A`（q34 斜前全景 150 帧）+ `sit-slouch-B`（side 右侧正侧面近景 180 帧，与 A 同帧对齐，从「塌腰」段起），共 11s 330 帧。
状态：站到椅子前 → 坐下 → 靠回椅背 → 坐定 → 慢慢塌腰（髋屈≈90°、骨盆后倾、含胸，躯干从直立前塌≈25°，双手放大腿；两脚与髋同宽；椅子不动）。

## PoseHub 现状盘点（只读；未改动任何已有文件）

| 检查 | 结论 |
|---|---|
| `git grep -i slouch` 全库 | **0 命中**，库里没有 sit-slouch 相关动作/规格 |
| 近期坐姿/椅子动作 | `h-chair-sit-to-stand`（坐站）、`o-seated-catcow`（坐姿猫牛，'cat'=骨盆后倾+圆背≈塌腰末态）、`o-seated-glute-squeeze` 等 | 都只是坐姿/坐站单动作，机位是 3/4 或正面，**没有「站→坐→靠背→塌腰」的连续侧视动作** |
| 结论 | **@cause 必须新做动作**（铁规矩 7）→ 先出草稿、等验收 |

## 草稿做了什么（`video-assets/ep948/`）

- `specs/sit-slouch-pose.mjs`：新动作的姿态/时间线（共用）。站(0–0.3s)→坐下(0.3–1.8s)→靠回椅背(1.8–2.8s)→坐定(2.8–5.0s)→慢慢塌腰(5.0–10.5s)→尾静(10.5–11s)。
  骨盆后倾≈16°、腰背前塌≈26°（合躯干≈25–30°）、髋屈≈90°、双手扶大腿、椅子 static 凳/带靠背 `chair` 道具（back=0.42）。
- `specs/sit-slouch-A.js` / `sit-slouch-B.js`：同一动作，两个机位（A q34 全景 / B 右侧正侧面近景）。
- `recipes/sit-slouch-A.json` / `-B.json`：**V6 生产配方脚手架**（按 docs/BODY-ROUTING.md 2026-12-10 新健身动作走 V6）。
- `scripts/render_draft.ps1`：复现草稿预览的脚本；`scripts/assemble_draft.py`：拼关键帧与接触表。
- `drafts/cause/`：9 张关键帧 + `contact-sheet.png`（A 6 拍 / B 3 拍：坐定→塌腰）。

## 关键限制（需要开哥知道）

1. **本机 V6 出不了片**：`node tools/v6/render-masters-v6.mjs` 在本机 headless 下 Three.js 着色器编译失败（`Shader Error 1282 VALIDATE_STATUS false`，SwiftShader/ANGLE 环境问题），跑不通。所以草稿用**同一套 PoseHub 解算引擎**的 drill-anim 预览路径出图（姿态一致，仅人物外观是默认 body，不是 V6-toon）。**正式成片请在 GPU 渲染机上用 recipes/ 出 V6。**
2. 草稿的 B 机位是「中近景」；正式 B 要更紧（只框髋和腰）。
3. 肌肉高亮：草稿用了 `hip-flexors` 高亮示意（b4 髋屈肌变红）。高亮配色/圈径/是否交给工作台后期叠加，请一并定。

## 请开哥定方向

- **A｜认可动作方向**：我在 GPU 渲染机上用 V6 出 sit-slouch-A/B 正式母帧，按 b0–b5 交给工作台叠加文字/提示环/盖章，交付 `cause.rgb-alpha.mp4`。
- **B｜调整动作**：指出哪一拍（如塌腰幅度、靠背角度、手位、机位松紧）要改，我改 spec/recipe 再出草稿。
- **C｜换机体/画法**：若这期不用 V6、要与其它镜统一成某套外观，告诉我，我按对应 recipe 出。

（我的建议：先确认这期统一用 V6-toon（和 hook/hook2 同款）。确认后我在有 GPU 的机器上正式出片。）
