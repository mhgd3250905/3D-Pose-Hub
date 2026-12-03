# 居家全身补全 r3 审样汇总

基线为 main 9a2e159464bed2b12e3e87d2db5abb82e6e5235d。本地制作分支为 drill/full-body-gaps-r3。本批保留原序号。第 1、3、6、8、10、11、12 项通过统一审样。第 2、4、5 项按反馈返工，各交付底点与最高点的 1080 × 1080 PNG。第 7、9 项由 Antigravity 制作。

[语义候选](semantic-candidates.json) 与 [AI 标签总表](../../ai-tags/library-index.md) 对齐。单杠动作的剂量为 3 组 × 3–6 次、组休 90 秒。其他计数力量动作为 3 组 × 8–12 次，活动动作为 2 组 × 6–8 次，组休 60 秒，单侧动作按每侧计。颈部动作是静止抗阻，每方向一组 8 秒，5 秒用于换方向。反手引体的候选难度为 L4，语义的 trainingLevel 与 AI 标签记录 L4，兼容目录字段 level 为 3。语义条目保留前 3 条提示，完整中英文案保存在逐项 v3 定义。

## 十项自查

| 原序号 | 动作与配方 | 关键帧 / 测量帧数 | 指标 |
| --- | --- | --- | --- |
| 1 | [坐椅弹力带踝外翻](recipes/h-seated-band-ankle-eversion.json) · L2 | F56 / 241 帧 | 踝外翻 17°，膝踝支点固定。自由带段离身体 ≥6.22 mm，前脚掌绕带间隙 0.16 mm，座面偏差 −0.20 mm。骨架首尾一致。 |
| 2 | [扶栏台阶单腿全幅提踵](recipes/h-stair-single-leg-full-range-calf-raise.json) · L3 | [最低点 F0](samples/02-stair-calf-raise-bottom.png)、[最高点 F57](samples/02-stair-calf-raise-top.png) / 241 帧 | 鞋跟底点低于踏面 47.24 mm、最高点高于踏面 79.84 mm。鞋跟行程 127.08 mm，同一鞋跟网格顶点的最大行程 133.31 mm。最高点踝跖屈 6.07°。前掌离踏面 0.61–1.47 mm，支点水平漂移 0.006 mm。面朝上楼，鞋跟后悬 122.41–136.32 mm，握栏手在身体侧前 225.45–278.13 mm。 |
| 3 | [坐椅弹力带髋外旋](recipes/h-seated-band-hip-external-rotation.json) · L2 | F56 / 241 帧 | 股骨绕固定髋膝轴旋转 22°，膝点漂移 <0.012 mm，踝带净空 ≥1.30 mm，带长 432→550 mm，椅面偏差 −0.47 mm。骨架首尾一致。 |
| 4 | [门框脚辅助全程正手引体](recipes/h-doorway-bar-foot-assisted-full-pull-up.json) · L3 | [底点 F0](samples/04-foot-assisted-pull-up-bottom.png)、[最高点 F80](samples/04-foot-assisted-pull-up-top.png) / 181 帧 | 门楣底面 2230 mm，头顶垂直余量 ≥60.57 mm，头部网格到门楣实际最短距离 108.51 mm。踏面净空 0.40 mm，鞋水平漂移为 0，握点漂移 0.191 mm，器材网格交叉 0。 |
| 5 | [门框完整反手引体](recipes/h-doorway-bar-full-chin-up.json) · L4 | [底点 F0](samples/05-full-chin-up-bottom.png)、[最高点 F90](samples/05-full-chin-up-top.png) / 211 帧 | 门楣底面 2230 mm，头顶垂直余量 ≥60.57 mm，头部网格到门楣实际最短距离 95.49 mm。鞋底离地 ≥40.09 mm，握点漂移 0.188 mm，器材网格交叉 0。 |
| 6 | [前臂支撑轻哑铃腕尺偏](recipes/h-supported-dumbbell-wrist-ulnar-deviation.json) · L3 | F57 / 241 帧 | 腕尺偏 22°，工作肘腕支点固定。前臂与台面接触偏差 −0.16 mm，铃离台面 ≥40.60 mm，握持最大穿入 0.18 mm。骨架首尾一致。 |
| 8 | [面墙前臂滑举顶端离墙](recipes/h-wall-forearm-slide-lift-off.json) · L3 | F89 / 181 帧 | 墙面最大穿入 1.07 mm，顶点双前臂离墙 11.07–11.32 mm，肘角 78.64–113.64°。地面穿入和首尾网格差为 0。 |
| 10 | [俯卧手背离腰](recipes/h-prone-hand-behind-back-lift-off.json) · L2 | F65 / 151 帧 | 手背起点间隙 −0.09 mm，最高离腰 59.18 mm，另一掌离垫 1.21 mm，工作肘角 106.39–109.92°。首尾网格差 0。 |
| 11 | [分腿坐主动前屈](recipes/n-seated-straddle-active-fold.json) · L2 | F66 / 166 帧 | 近坐骨区域离地 0.03–1.75 mm，双脚零漂移，双手离地 ≥326.08 mm，膝角 ≥174.83°。首尾网格最大差 0.394 mm。 |
| 12 | [站姿颈部静止抗阻](recipes/t-standing-neck-isometric.json) · L2 | F270 / 721 帧 | 四向保持段手头间最小间隙 1.07–1.78 mm。头部角度变化、双脚漂移及首尾网格差均为 0。 |

## 检查记录

- 画面使用固定的 V5 coach-v3r3-wristfix.glb，样帧逐张核对配方、动作、人体和文件指纹。逐帧数值以对应动作的重点接触、身体与器材净空及首尾为范围。另在关键阶段对非相邻部位做表面自穿筛查，未检出超过 2 mm 的候选。
- 初审回执在 F:/PoseHub-v3/qa/full-body-gaps-r3/review-evidence.json。返工的两项引体逐帧对照和渲染回执在 pullups/door-clearance-r2，提踵完整几何回执在 review-r2/stair。返工的六张关键帧随本分支提交，当前等待复审。
- 动作族、语义、10 项双语文案和口令、AI 标签、索引及 7 项可移植性测试通过。AI 校验对脚踝绑带和哑铃给出默认场景提示，两项均按实际家用器材标注。全库 drill-anim/verify.mjs 在基线即因历史辅助文件 _thomas-sup-wrist-r2.mjs 指纹不符而退出。
