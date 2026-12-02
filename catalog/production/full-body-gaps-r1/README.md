# 居家力量与拉伸 · 动作设计交接

本批在 r2-v40 基础上补 6 个独立动作。5 个可徒手完成，1 个使用家用拉伸带。各动作的制作入口是表中的 recipe，内含动作源码路径、指纹、人体版本、左右手型和镜头。每个 ID 的中英教学稿在 [v3-text](../v3-text/) 下。另有已完成设计的 [14 个俯卧撑动作](../pushup-library-r1/README.md)。

| 部位和动作 | 为什么补 | 动画里的识别点 |
| --- | --- | --- |
| 上背 · [站姿徒手自阻划船](recipes/h-self-resisted-row.json) | 原有水平划船用弹力带或哑铃。这个版本可以空手练。 | 左掌持续抵住右前臂近腕处，右肘后拉再回位；整组结束后换边。 |
| 臀部 · [双腿地面臀桥](recipes/o-floor-glute-bridge.json) | 已有单腿、交替踏步和脚踩椅面的臀桥，缺少双脚着地的基础版。 | 肩背、双脚支撑，髋部抬起后停住，再落回垫上。 |
| 腹部 · [仰卧自行车卷腹](recipes/o-bicycle-crunch.json) | 已有卷腹、死虫式和坐姿转体，缺少对侧卷肩与交替蹬腿的配合。 | 一侧肩膀抬起转向对侧屈膝，另一腿同时伸远，左右连续换边。 |
| 大腿和小腿 · [深蹲跳后站稳](recipes/o-squat-jump-stick.json) | 已有深蹲与低冲击开合步，缺少双脚起跳、双脚落地后先站稳的示范。 | 蓄力、离地、屈膝接地，定住后才起身。每个循环演示两次。 |
| 大腿后侧 · [仰卧抱腿伸膝拉伸](recipes/h-supine-active-hamstring-stretch.json) | 原有坐姿或站姿前倾、拉带向外落腿。有了这一项，仰卧时双手就能托住大腿，独立伸展膝盖。 | 右大腿保持在两手之间，小腿伸展并停留，左脚持续踩地。 |
| 大腿前侧 · [侧卧拉带大腿前侧拉伸](recipes/h-side-lying-quad-stretch.json) | 原有版本需要扶椅单脚站、半跪或靠沙发。侧卧适合希望免去平衡和跪撑的人。沿用历史计划中的 ID。 | 身体侧卧，右手通过脚上的带环牵引，膝盖朝前，脚跟靠近臀部后停留。 |

## 覆盖范围

r2-v40 共 300 个不同 ID，299 个标为可训练。256 个带居家场景标签，其中力量 141、核心 20、拉伸 49、活动度 44、有氧 2。场景标签可以重叠。筛选以实际执行说明和支撑方式为准，并检查了本地待入库配方和历史动作计划。

入选要满足两个条件。第一，能徒手或用普通家用品完成。第二，补上基础动作、以前做不了的发力路径，或一个能明显降低平衡和支撑要求的练法。肌群标签的数量只用来定位待查项。[本批 ID 与相邻动作对照](family.json)

几个没有重复制作的例子：

- 上肢推力已由 14 个新俯卧撑与原有跪姿、上斜等覆盖。上背的俯卧反向雪天使与现有 `w-prone-swimmer` 共享同一条扫臂路径。
- 颈部已有 `drill/neck-relief-r1` 分支的肩胛提肌、后颈等专项设计。肩内旋睡姿拉伸也有[历史修订与接触核验记录](../../../docs/104-repair-r1-sleeper-stretch-2026-10-22.md)。
- 脚踝已有扶椅足外翻 `o-supported-ankle-eversion`、提踵和小腿牵伸。足底扳趾拉伸留待模型能够清晰呈现前足和脚趾之间的弯曲时再做。

## 验证与接手

6 份 recipe 都指向 `training-human-v3-armfix@0.1.0-r2`。每个动作已在 CPU 上用实际骨架以 30 fps 检查完整循环。划船核对双手的相对位置；臀桥核对足底支撑、骨盆升降；自行车卷腹核对两侧交替；深蹲跳核对足底离地和落地缓冲；两种拉伸核对膝角变化、保持段和支点。以本机示范为例，臀桥髋部升高约 15 厘米，深蹲跳最高点约 27 厘米。训练者的实际幅度可以不同。

在本工作树根目录可复跑：

```sh
node tools/full-body-gaps-r1/check.mjs
python tools/action-package-v3/text.py --ids h-self-resisted-row,o-floor-glute-bridge,o-bicycle-crunch,o-squat-jump-stick,h-supine-active-hamstring-stretch,h-side-lying-quad-stretch
python drill-anim/test_portability.py
```

当前为本地动作设计交付，画面与成片由渲染组验收。仓库全量 `node drill-anim/verify.mjs` 在本批起点 `59eedbb7` 和本批均被历史文件 `_thomas-sup-wrist-r2.mjs` 的哈希不一致拦住。本批 6 个新 spec 已单独比对 recipe、源码和登记表的 LF SHA-256。
