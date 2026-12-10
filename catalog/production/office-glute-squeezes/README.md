# 办公室夹臀保持

2026-12-10 制作。来源是用户给出的办公室动作参考图 ① 和 ③。采用现行 V5 健身人体，配方锁定 `training-human-v3-armfix@0.1.0-r2`、双侧 native 手型和固定机位。

| 稳定 ID | 规格与配方 | 双语说明与标签 |
| --- | --- | --- |
| `o-seated-glute-squeeze` 坐姿夹臀保持 | [r2 前侧规格](../../../drill-anim/specs/o-seated-glute-squeeze-r2.js) · [recipe](recipes/o-seated-glute-squeeze.json) | [说明](../v3-text/o-seated-glute-squeeze.json) · [标签](../../ai-tags/actions/o-seated-glute-squeeze.json) |
| `o-standing-glute-squeeze` 站姿夹臀保持 | [spec](../../../drill-anim/specs/o-standing-glute-squeeze.js) · [recipe](recipes/o-standing-glute-squeeze.json) | [说明](../v3-text/o-standing-glute-squeeze.json) · [标签](../../ai-tags/actions/o-standing-glute-squeeze.json) |

两款均为双侧臀大肌静态收缩。动画 9 秒、30 fps，1.6 至 7.6 秒保持，第 138 帧用于看样。App 训练采用计时，默认两组各 6 秒，组间休息 10 秒。坐姿双脚落地、手搭大腿、臀部贴椅面。站姿双脚踩稳、膝盖微松、手搭腰侧。小幅骨盆转动提示发力，V5 成片配合文案和口令呈现保持阶段。

查重核对了主线动作库的 642 个稳定 ID。坐姿夹砖 `n-seated-squeeze` 是膝盖夹砖，扶椅站姿后踢腿 `h-chair-kickback` 是动态单腿后伸。两套新动作在主线上的现有等长动作中均无对应项。

## 审核

用 V5 渲染抽检第 0、36、48、138、228、240、269 帧。独立复核检查了坐姿的椅面和手部接触、站姿的双脚和膝腰，以及保持段和首尾姿态。单机位画面会遮挡部分远侧关节。预览和完整成片的记录归档在 `F:/PoseHub-v3/qa/office-glute-squeezes-20261210/`。

`check-motion-family` 核对了两条规格哈希、配方、双语名称、人体路由与手型。两条文案校验通过，标签和实验分支的总表校验通过，便携性测试 7 项通过。主线基线 `96263447` 的全库 `drill-anim/verify.mjs` 在本批改动前后均因 `_thomas-sup-wrist-r2.mjs` 指纹不一致而停止。

### 完整成片

两款均以 V5 渲染 271 张母帧（第 270 帧用于核验环尾），输出 270 帧的浅色、深色和透明循环，时长均为 9 秒。母帧首尾像素一致，成片首尾的平均 RGB 差值为坐姿浅色 0.220、深色 0.187，站姿浅色 0.146、深色 0.126。双语发音共 20 段通过音频技术校验，试听待确认。训练内按现有计时导引使用共用倒数词。

坐姿 r2 用偏正面的三分之四镜头，保留姿势和原椅。将用户红色手绘标注与人物预览对齐，按标注提取[坐姿箭头](effort-arrows/o-seated-glute-squeeze.json)的起点、尖端和相对距离。[站姿箭头](effort-arrows/o-standing-glute-squeeze.json)按补充标注对齐，分别从左下向右上、从右上向左下指向臀部。两款使用细尾、宽箭头和细暖红轮廓。箭头在 0.8 秒后的收紧段向内推进并淡入。1.6–7.6 秒保持期间，每 2 秒慢退、快进一次，共 3 次。每次推进到已确认的落点，放松时原位淡出，至 8.4 秒隐去。已解码两套成片核对箭头的方向、保持、消失及首尾。比较两版母帧的动作数据后确认关节姿态一致。`compose.py` 在素材清单记录箭头配置和脚本指纹。当前两款的审核素材、三次推进的解码记录和六秒循环预览，见 `F:/PoseHub-v3/qa/office-glute-squeezes-20261210/squeeze-motion-r5/`。

## 本机归档

2026-12-10，渲染2号将用户指定的 r5 运动展示版归档到 `F:/PoseHub-v3/deliveries/office-glute-squeezes-20261210-r5/`。目录内的 `README.md` 按动作链接六份成片和配方，`index.json` 记录两条稳定 ID、母帧、声画清单和逐条复核结果。六份成片、542 张母帧和配套材料均已按 `SHA256SUMS.txt` 回读，637 个文件的 SHA-256 相符。

归档中实际渲染用的源码由 `index.json` 关联至 `ca280760`。两条动作目前登记在 `drill/o-glute-squeezes` 候选分支。正式合入仍需通过全库校验，当前主线基线在既有腕部共用模块 `_thomas-sup-wrist-r2.mjs` 的指纹检查处停止。中英语音已通过技术复检，人工试听待确认。
