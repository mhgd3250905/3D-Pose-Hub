# EP.947 @cause 素材草稿（draft — 等开哥验收，未正式渲染）

> 本目录只是**概念草稿**，不是正式成片。按任务书「铁规矩」第 7 条：库里没有能直接覆盖这一镜的现成动作，需要新做，所以先出草稿、**停下来等开哥验收**，不直接正式渲染、不往工作台 inbox 放。

## 这一镜要什么（分镜 v002 原文）

@cause · 约 11.1 s · 333 帧 · side 正侧面：

| 拍 | 画面 |
|---|---|
| 拍1 | 髋屈 90° 坐姿 |
| 拍2 | 髋屈肌缩短处红高亮 |
| 拍3 | 臀大肌变灰弱闪 |
| 拍4 | 站起髋伸不动、箭头下弯，小字「使不上劲」 |

口播：久坐的时候，髋一直弯着。前侧的髋屈肌，长时间缩短、变紧。后侧的臀大肌，一直被拉长。前紧后松，站起来跳，臀大肌就使不上劲。

## PoseHub 素材盘点（只读，未改动任何原文件）

| 素材 | 位置/版本 | 能否直接用 |
|---|---|---|
| `o-seated-glute-squeeze`（坐姿等长夹臀）| `drill-anim/specs/o-seated-glute-squeeze-r2.js`，`training-human-v3-armfix@0.1.0-r2`，V5-toon 成品母帧 271 帧 @ `F:\PoseHub-v3\deliveries\office-glute-squeezes-20261210-r5\...` | **角色与 hook 完全同款**（光头、蓝 V 领、深裤、白鞋）、坐办公室椅子。**但是三分之四前机位、静态等长夹臀**，不是正侧面、也不是坐→站。可作拍1「坐姿」参考/底子。 |
| `o-standing-glute-squeeze`（站姿等长夹臀）| 同上，271 帧 V5-toon 母帧 | 同款角色，站立、手叉腰、背三分之四机位（能看到臀部）。可作拍3「臀区」和拍4「站」的参考。 |
| `vid-a-desk-standup-backache`（久坐起身扶腰）| `drill-anim/specs/vid-a-desk-standup-backache.js`，**training-human-v2plus**，8s 循环 | 动作最贴：坐→前倾→撑腿起身→站→扶腰→坐回。**但是 v2plus 另一套人体外观（非 hook 的 V5-toon），且为 3/4 机位、8s 循环（<11.1s）。** |
| `h-chair-sit-to-stand`、`hip-flexors-A/B/C`、`glute-max-A/B/C`、`o-chair-knee-extension` 等 | drill-anim/specs | 是训练向单动作（正面/3-4 机位），不是这镜要的「侧视坐→站连续 + 高亮讲解」。 |

**关键冲突（决定了这一镜必须新做）：**
- hook 镜用的是 **PoseHub V5-toon（Pose Studio v3r7 定版三渲二）** 外观。但 `tools/v5/RENDER-V5.md` 明确写「V5 没有肌肉高亮」——**V5 画法做不出「髋屈肌红高亮 / 臀大肌变灰」**。
- 能做肌肉高亮的是 **hub / training-human-v2plus（v3-armfix）** 那套渲染器（spec 的 `highlight.groups`），但那套人体外观和 hook 的 V5-toon 不是同一套，拼在同一期里角色会不一致。

也就是说：**「和 hook 同款角色」「侧视连续坐→站」「肌肉红/灰高亮」三点目前不能由任一现成管线一次产出**，必须新做/组合，所以按规矩先草稿、等定方向。

## 草稿内容（`video-assets/ep947/drafts/cause/`）

- `key-01_seated.png` … `key-04_stand.png`：4 拍概念关键帧（720×720，暖白底，来自 V5-toon 成品母帧 m-0138 的合法复用；高亮/箭头/文字为**示意**，非最终画面）。
- `cause.draft-animatic.rgb-alpha.mp4`：按工作台交付格式（720×1440，上半 RGB / 下半 alpha，30 fps，336 帧 ≈ 11.2 s）拼的**分镜动画预览（animatic）**，四拍轮播，只用于看结构，不是真动作。
- `../scripts/make_draft.py`：生成上述草稿的脚本（可复现）。
- 母帧来源：`F:\PoseHub-v3\deliveries\office-glute-squeezes-20261210-r5\masters\{o-seated-glute-squeeze,o-standing-glute-squeeze}\v5-toon\body\m-0138.png`（只读）。

## 请开哥定方向（三条路，选一条我再正式做）

1. **A｜保持 V5-toon（和 hook 同角色），高亮/箭头/文字交给工作台叠加**
   我用 V5 管线新渲一版「侧视坐→站」11s 连续动作（V5 无高亮，画面干净透明），红高亮/变灰/箭头/小字由工作台后期加。
   - 优点：角色与 hook 完全一致，最省事。缺点：依赖工作台能做肌肉高亮（需确认工作台能力）。

2. **B｜用 hub/v2plus（v3-armfix）渲一版自带肌肉高亮的** 
   侧视坐→站 + `highlight.groups`（髋屈肌红、臀大肌灰/弱）+ 可加箭头/文字（2D 叠加）。
   - 优点：一次成片就能带高亮。缺点：人体外观与 hook 的 V5-toon 不同款，需要接受画风差异。

3. **C｜只用现有 `o-seated-glute-squeeze` 成品**（不新渲）
   把已渲染的坐姿夹臀循环接长到 ≥333 帧，交付 720×1440 rgb-alpha，工作台补高亮/箭头/文字。
   - 优点：完全复用现成成品、零新渲。缺点：只有「坐」没有「站」，拍4缺失；机位是 3/4 非正侧。

（我的建议：先确认工作台能不能做肌肉高亮——能就选 A（画风统一）；不能就选 B。）

## 正式渲染还差什么

- 渲染环境：V5 / hub 渲染都要 Playwright + Chromium + 本机 Vite（本工作树无 `config.json` 与 `node_modules`，需按 `drill-anim/config.windows.example.json` 准备）。
- 新做一段**侧视、坐→站、约 11s 可循环**的动作（可基于 `vid-a-desk-standup-backache` 的动作或 `o-seated/standing-glute-squeeze` 的姿态重编）。
- 高亮/箭头/小字按上面选定方案落地。一次只跑一个渲染。
