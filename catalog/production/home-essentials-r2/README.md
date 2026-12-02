# 居家动作第二批 · 骨架动画交接

本批补了 8 个动作，覆盖原地有氧、单脚平衡、腿部力量、核心和拉伸。动作按家中能否完成、与已有示范的实际差别筛选。对照范围为 r2-v40 的 300 个 ID、[前一批 6 个居家动作](../full-body-gaps-r1/README.md)、[14 个俯卧撑](../pushup-library-r1/README.md)，并复查历史清单和本地制作分支。比如后撤弓步、侧弓步、徒手早安式和毛巾滑腿弯举均已有对应动作，本批沿用这些原有条目。[新增和相邻动作 ID 对照](family.json)

| 动作与制作配方 | 家中所需 | 新动画的识别点 |
| --- | --- | --- |
| [原地踏步摆臂](recipes/h-march-in-place.json) | 空地 | 一脚踩稳时抬另一膝，对侧手臂向前摆。补上扶椅抬膝以外的连续徒手热身。 |
| [标准开合跳](recipes/h-jumping-jack.json) | 空地 | 双脚同时跳开、同时跳回。已有的低冲击开合采用左右轮流侧迈。 |
| [徒手单脚静站](recipes/h-single-leg-balance-hold.json) | 空地 | 先把重量移到右脚，再抬左脚连续站稳，适合练习三向点地前的基础平衡。 |
| [低台阶单腿下蹲点跟](recipes/h-step-down-heel-tap.json) | 一层牢固的低台阶 | 左脚始终踩在台阶上，右跟轻触地面后抬回。支撑腿完成下降和回升。 |
| [滑冰侧跳](recipes/h-skater-bound.json) | 可横向移动的空地 | 从一只脚横向蹬出，换另一只脚屈膝接住，再向相反方向跳。 |
| [仰卧交叉手膝对推](recipes/h-supine-cross-knee-press.json) | 地垫 | 一脚落地，另一腿屈膝抬起，让对侧手掌抵住膝部。用力时头、肩和髋停在原位。 |
| [俯卧单臂开胸拉伸](recipes/h-prone-pec-stretch.json) | 地垫 | 右臂侧伸贴地，左手撑垫让胸口轻轻转开。沿用历史清单中待制作的 ID。 |
| [坐姿毛巾小腿拉伸](recipes/h-seated-towel-calf-stretch.json) | 地垫、长毛巾 | 坐稳后用毛巾绕住前脚掌，保持膝伸展，通过勾脚拉伸小腿后侧，可在不站立承重时完成。 |

## 交付和复核

每一行的 recipe 选定了可执行的动作 spec、左右手型、镜头和人体 `training-human-v3-armfix@0.1.0-r2`。中英双语名称、教学口令和训练计量按同名 ID 存在 [v3-text](../v3-text/) 目录。当前状态为本地设计候选，渲染人员可按 recipe 接手，视觉验收由后续工序完成。

在这个工作树的根目录运行以下命令，可复查源码指纹、模型路由、整段骨架与双语文案。

```sh
node tools/home-essentials-r2/check.mjs
python tools/action-package-v3/text.py --ids h-march-in-place,h-jumping-jack,h-single-leg-balance-hold,h-step-down-heel-tap,h-skater-bound,h-supine-cross-knee-press,h-prone-pec-stretch,h-seated-towel-calf-stretch --weak
python drill-anim/test_portability.py
```

骨架检查以 30 fps 采样各动作全段。它区分踏步和跳跃时的足底接触，检查落地屈膝、台阶是否托住整只支撑脚，以及等长对推、开胸和牵伸时的关键接触。示范中的台阶高 16.5 厘米，开合跳示范有 5 次完整开合，单脚静站示范在单足上保持 5 秒。这些数值用于识别动画，训练剂量见各动作的双语定义。

渲染组可重点看两处贴合。坐姿拉小腿时，毛巾绕鞋底处的模型表面重叠约 0.8 毫米，人物最低采样点约在地面下 1.2 毫米；俯卧开胸的最低采样点约在地面下 0.3 毫米。两项均在此批骨架检查的 2 毫米贴地容差内。

全库 `node drill-anim/verify.mjs` 在本批起点 `a675c783` 已受历史 `_thomas-sup-wrist-r2.mjs` 指纹不一致影响。本批逐项比对了 recipe、源码和登记表。
