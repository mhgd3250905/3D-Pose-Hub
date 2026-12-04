# 健身动作 · 第十一批（Hark 分支 `qua/fitness-b11-hark`）

基线 `origin/qua/fitness-b10-hark` `5ab49833`（含 b10 马步、v5r2 握拳、毛巾侧屈）。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`；`coach-v3r3-wristfix` 只是外观），未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单 4 个 + 余量 2 个，限时约 60 分钟：6 个都自检过（共 1740 帧）：清单 4 个各修改 1 次（分腿站另加 1 次循环收尾小改）；余量 2 个：**跪立双臂上举第 1 轮过**，**半跪双臂上举修改 2 次后过**（换腿踏步时脚尖穿垫）。

工具照 b10：`tools/fitness-b11-hark/`（check / sheet / gen-recipes / preview / v5 扩展）从 `qua/fitness-b10-hark` 复制，只改目录名；新增 `mk-actions.py`（写 actions.json）、`mk-text.py`（文案草稿，含禁词检查）、`mk-docs.py`（本文件）。共用的马步 / 手臂闭式函数放在 `drill-anim/specs/_fb11h-raise.mjs`（马步常数照抄 b10 `h-horse-stance-punch`）。

查重（2026-12-04）：拉取全部远端分支后，6 个新 id 与 6 个中文名在 234 个远端引用（含 origin/main）的 catalog / drill-anim 下 `git grep` 均无命中。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-db-horse-stance-lateral-raise` | 马步双哑铃侧平举 | 8 s（240 帧） | **自检过** · [spec](../../../drill-anim/specs/h-db-horse-stance-lateral-raise.js) · [recipe](recipes/h-db-horse-stance-lateral-raise.json) · [text](../v3-text/h-db-horse-stance-lateral-raise.json) · [sheet](previews/h-db-horse-stance-lateral-raise-sheet.png) |
| `h-db-standing-alternating-front-raise` | 站姿哑铃交替前平举 | 8 s（240 帧） | **自检过** · [spec](../../../drill-anim/specs/h-db-standing-alternating-front-raise.js) · [recipe](recipes/h-db-standing-alternating-front-raise.json) · [text](../v3-text/h-db-standing-alternating-front-raise.json) · [sheet](previews/h-db-standing-alternating-front-raise-sheet.png) |
| `h-horse-stance-twist-reach` | 马步前平举转体 | 10.667 s（320 帧） | **自检过** · [spec](../../../drill-anim/specs/h-horse-stance-twist-reach.js) · [recipe](recipes/h-horse-stance-twist-reach.json) · [text](../v3-text/h-horse-stance-twist-reach.json) · [sheet](previews/h-horse-stance-twist-reach-sheet.png) |
| `h-split-stance-overhead-reach` | 分腿站双臂上举 | 10.667 s（320 帧） | **自检过** · [spec](../../../drill-anim/specs/h-split-stance-overhead-reach.js) · [recipe](recipes/h-split-stance-overhead-reach.json) · [text](../v3-text/h-split-stance-overhead-reach.json) · [sheet](previews/h-split-stance-overhead-reach-sheet.png) |
| `h-tall-kneeling-overhead-reach` | 跪立双臂上举 | 10 s（300 帧） | **自检过** · [spec](../../../drill-anim/specs/h-tall-kneeling-overhead-reach.js) · [recipe](recipes/h-tall-kneeling-overhead-reach.json) · [text](../v3-text/h-tall-kneeling-overhead-reach.json) · [sheet](previews/h-tall-kneeling-overhead-reach-sheet.png) |
| `h-half-kneeling-overhead-reach` | 半跪双臂上举 | 10.667 s（320 帧） | **自检过** · [spec](../../../drill-anim/specs/h-half-kneeling-overhead-reach.js) · [recipe](recipes/h-half-kneeling-overhead-reach.json) · [text](../v3-text/h-half-kneeling-overhead-reach.json) · [sheet](previews/h-half-kneeling-overhead-reach-sheet.png) |

## 做法与自检（`tools/fitness-b11-hark/check.mjs`，V5 蒙皮网格，stride 6；数值见 `previews/<id>.metrics.json`）

- **马步双哑铃侧平举（2 轮，第 1 次修改后过）**：闭式，无求解器。马步照 b10 `h-horse-stance-punch`（脚踝 ±0.33 m、脚尖外开 14°、膝 118°、膝离脚尖线 −22 mm）；手臂照 `h-db-lateral`：上臂从下垂（外展 24°、前 15°）球面插值到肩高侧平（前 12°），肘微屈 7°、肘窝朝前，掌心由朝内转朝下；双哑铃 v5.grip + v5.grip2。第 1 轮下垂只外展 14°、前 22°，哑铃压进大腿 29 mm（马步大腿正在手下方），第 2 轮外移后离身体 49 mm。自检 42 帧：告警 0、位置误差 0、双脚钉点 0（hub 0）、脚 0 mm、手–大腿 / 手–躯干穿插 0，**V5 肘部比 0.852**（hub 0.995），肘 172–173°。末帧=首帧。
- **站姿哑铃交替前平举（2 轮，第 1 次修改后过）**：闭式。站姿照 b10 毛巾侧屈；上臂从大腿前（前 18°、外 3°）插值到肩高正前（外 6°），肘 6°，掌心由朝后转朝下（正握），肘窝由朝前转向身体中线。第 1 轮肘窝随前举转朝上，V5 0.842（V5 肘窝偏 86°），且手 / 哑铃压进大腿 13 / 29 mm；第 2 轮改后 **V5 0.851**（hub 0.992），手–大腿 0 mm，哑铃离身体 27 mm。告警 0、位置误差 0、钉点 0、脚 0 mm。末帧=首帧。
- **马步前平举转体（2 轮，第 1 次修改后过）**：闭式。马步同上；双臂在胸坐标固定前平举（掌心相对、肘 5°），胸连头和手臂在腰部绕世界 Y 转 35°。**方向**：右手定则绕 +Y 正转把正前方转向 +X＝身体左侧，所以先右转用 −35°；V5 关节读数确认：右转停顿 f78 左上臂根前移 105 mm、右上臂根后移 110 mm（胸朝身体右侧，约 35°），f234 对称。第 1 轮肘窝朝内上，V5 0.844（V5 肘窝偏 ±41°）；第 2 轮肘窝正对中线，**V5 0.853**（hub 0.998）。57 帧：告警 0、位置误差 0.19 mm、钉点 0、脚 0 mm、手–躯干 0。末帧=首帧。
- **分腿站双臂上举**：闭式。站姿照 `h-split-stance-single-arm-band-row`（floor 脚，左脚前 z 0.196、右脚后 z −0.26），后脚 pitch 25°（脚尖着地、脚跟抬起）。每半 5.333 s：举臂 → 停 1 s → 放下 → 踏步换腿（后脚抬 6 cm 上步到前脚旁 3.8–4.45 s，原前脚后撤 4.45–5.1 s，骨盆随双脚前后移），另一半镜像。手臂在胸坐标前屈 4°→170°（外 8°、肘 6°、掌心相对）。第 1 轮肘窝随前屈转（前→上→后），举过头 V5 0.840–0.846；第 2 轮肘窝前→朝中线→前，**V5 0.852**（hub 0.993），但 f319 落在换腿最后一步（脚离地 8.5 mm）；第 3 次只把换腿提前到 5.1 s 结束，读数不变。57 帧：告警 0、位置误差 0、钉点按落地窗口分 5 段全 0（hub 0）、脚 0 mm、手–头 0；膝最小 112°（后腿）。末帧=首帧。
- **跪立双臂上举（1 轮过，未修改）**：闭式，无求解器。跪立照 fitness-b2 `h-tall-kneeling-hip-hinge`（分支 qua/fitness-b2-hark）取铰链 0：膝固定世界点（高 54 mm、左右 ±81.5 mm）、大腿竖直、骨盆按髋关节在膝上一条大腿长解出，踝在膝后一条小腿长、脚背朝下（同一脚旋转），同一瑜伽垫；世界系同底座（前 +X）。手臂用 b11 上举函数（胸坐标）：前屈 4°→90°（前平举，停 0.3 s）→170°（过头，停 1 s）→放下，外 8°、肘 6°、掌心相对，肘窝前→中线→前（同分腿站第 2 轮）。一次 5 s，2 次 10 s（300 帧）。自检 53 帧：告警 0、位置误差 0、双膝（小腿骨）/ 双脚钉点 0 mm（hub 膝 / 脚尖 0）、脚离垫 −0.1 mm、小腿离垫 3.3–3.8 mm、膝 92°，**V5 肘部比 0.852**（hub 0.993），肘 173–175°，手–头 0；头颈不动（中立）。末帧=首帧。
- **半跪双臂上举（3 轮，第 2 次修改后过）**：闭式，无求解器。半跪照 `s-kneel-hipflex`（后膝、小腿、脚背贴垫，前脚全掌、前膝约 90°），跪地腿的膝点 / 踝高 / 脚背旋转与跪立双臂上举相同（取自 b2 `h-tall-kneeling-hip-hinge`，前 +X 世界系）；骨盆全程不动：后倾 6°（胸段反转 6° 保持上身直立），双髋都正在跪点上方一条大腿长。前脚自由踝 0.084 m 平放（前 0.40 m、外 0.12 m），膝约 84°。每半 5.333 s：举臂 0.3–1.5 s → 停 1 s → 放下到 3.7 s；3.8–4.5 s 前脚退回跪下（跪立），4.5–5.2 s 另一侧膝抬起、脚向前踩住；另一半镜像。手臂同跪立双臂上举（4°→170°，肘窝前→中线→前）。第 1 轮摆动脚脚背从平放缓到朝下（0→162°），7 cm 弧线不够，脚尖穿垫 90–105 mm，前脚高 6 mm；第 2 轮按 5 点脚模型（脚跟、前掌、脚尖、脚背）抬踝留 2 cm，仍穿 18 mm；第 3 轮（第 2 次修改）脚尖 24 cm、留 3 cm 后脚最低 −0.1 mm。自检 57 帧：告警 0、位置误差 0、跪地膝 / 脚背钉点和前脚钉点按窗口分 6 段全 0（hub 0）、小腿离垫 3.3–3.8 mm，**V5 肘部比 0.852**（hub 0.993），肘 173–175°，手–头 0；摆动腿膝最小 26°（踏步途中，抬脚过身下）。末帧=首帧。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/props.js`、drill-anim/page 其它文件、index / ai-tags / candidates 均未动；未推 main、未上传、未渲染、未切指针、未发飞书。
