# 居家动作第三批 · 动画设计交接

本批新增 7 个动作。筛选时对照了 r2-v40 的 300 个目录条目、[14 个俯卧撑](../pushup-library-r1/README.md)、[首批 6 个居家动作](../full-body-gaps-r1/README.md)、[第二批 8 个居家动作](../home-essentials-r2/README.md)，也核对了历史清单与制作分支。选择依据是家里能完成，而且动作的支撑方式、发力方向或训练用途补上了已有示范的空缺。[本批 ID 与库内相邻动作](family.json)

| 动作与配方入口 | 动画示范与入选理由 |
| --- | --- |
| [逐脚后撤立卧撑](recipes/h-step-back-squat-thrust.json) | 从站姿蹲下，双掌撑稳后依次后撤双脚，到达高平板，再逐脚收回站起。补上安静的站姿到地面支撑转换，全程双脚轮流迈步。 |
| [臀桥脚跟走出走回](recipes/h-hamstring-bridge-walkout.json) | 臀桥位右脚跟先迈，左右交替逐步走远，再逐步走回。原有臀桥踏步在原地换脚，滑盘腿弯举则是双脚一起滑动。 |
| [半蹲侧向走](recipes/h-lateral-squat-walk.json) | 保持半蹲，向右两步，再向左回到起点。支撑脚先接住体重，另一脚才移动，补上屈膝承重的连续横向移动。 |
| [扶墙徒手臂屈伸](recipes/h-wall-triceps-extension.json) | 双掌在脸前高度撑墙，前臂随屈肘贴近墙面，再伸肘推开。补上只借墙面就能练上臂后侧的做法。 |
| [仰卧左右交替摸脚跟](recipes/h-alternating-heel-touch.json) | 两脚踩稳，双肩微微离垫，右手先摸右脚跟，再换左侧。腰腹做的是左右侧屈，前一批的[自行车卷腹](../full-body-gaps-r1/recipes/o-bicycle-crunch.json)练的是转向对侧膝。 |
| [仰卧屈膝斜抱臀部拉伸](recipes/h-supine-knee-to-opposite-shoulder.json) | 骨盆贴垫，把一侧弯曲的膝盖带向对侧肩。与双手正向抱膝、把脚踝搭在另一条腿上的四字拉伸各有不同。 |
| [仰卧扶踝快乐婴儿式](recipes/h-happy-baby.json) | 两手扶住外踝附近，双膝分开靠近身体两侧，小腿近乎竖直。补上在仰卧支撑下同时屈髋、开髋的静态拉伸。 |

## 渲染组接手

配方中固定了动作源码、人体 `training-human-v3-armfix@0.1.0-r2`、左右手型和镜头。各动作的名称、教学口令、计次数或计时方式都在同名的[双语训练定义](../v3-text/)里。墙面、地垫以及拉伸时用于托头的薄垫均由动作配方和源码指定，两项仰卧拉伸的薄垫在家可用折叠毛巾代替。

脚跟走出走回和半蹲侧向走均以完整往返计一次。交替摸脚跟以左右合计一次。动画中的示范遍数和整组训练剂量分别记录。两项拉伸各在峰值停留 5 秒供动画复核，教学默认每次保持 20 秒。斜抱膝动画示范右侧，教学定义为两边分别计时。

```sh
node tools/home-essentials-r3/check.mjs
python tools/action-package-v3/text.py --ids h-step-back-squat-thrust,h-hamstring-bridge-walkout,h-lateral-squat-walk,h-wall-triceps-extension,h-alternating-heel-touch,h-supine-knee-to-opposite-shoulder,h-happy-baby --weak
python drill-anim/test_portability.py
```

动作检查按 30 fps 运行实际人体求解器，覆盖完整循环、支撑、左右顺序和首尾衔接。逐脚后撤立卧撑的 241 个采样点中始终至少有一脚着地，两手连续撑地 145 个采样点，检查覆盖掌跟、掌面与指腹。摸脚跟按指尖与鞋跟三角面的距离核对，扶墙臂屈伸按掌面贴墙和肘部弯伸核对。当前交付为制作源，画面由渲染组后续验收。仓库全量 `node drill-anim/verify.mjs` 在本批起点 `a8823133` 已被历史 `_thomas-sup-wrist-r2.mjs` 指纹失配拦住，以上批次检查直接核对新增配方的指纹。
