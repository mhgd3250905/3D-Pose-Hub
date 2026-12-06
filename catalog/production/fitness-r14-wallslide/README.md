# 背靠墙举臂下滑蹲

健身 R14 候选，动作 ID 为 h-wall-slide-squat-overhead。器械为墙，难度 2。脚跟离墙约一脚长，与肩同宽。后脑、上背、臀和双手背贴墙，双臂保持伸直。下滑 3 秒到膝盖约成直角，停 1 秒，再上滑 2 秒回到站直。每组 10 次，做 3 组，组间休息 45 秒。

[动作配方](recipes/h-wall-slide-squat-overhead.json) · [双语文案](../v3-text/h-wall-slide-squat-overhead.json) · [标签](../../ai-tags/actions/h-wall-slide-squat-overhead.json)

## 查重

查过 `origin/main`（`9f22b132`）、`antigravity/fitness-r14-anti`、`codex/fitness-r14-chairhf`、`codex/fitness-r14-walldb`、`hark/fitness-r14`、`hark/fitness-r14-l2`、`qua/fitness-r14` 与 `qua/fitness-r14-l2`。初查清单 `all-ids.tsv` 有 1,564 个不同 ID，复查清单 `all-ids-final.tsv` 增至 1,565 个，均未找到同动作。

靠墙静蹲是保持低位的计时动作。墙天使在站立时移动手臂。这条动作保持双臂伸直举过头，手背随身体贴墙上下滑动，每次从站直下蹲再回到站直。[靠墙静蹲](../v3-text/w-wall-sit.json) · [墙天使](../v3-text/h-wall-angel.json)

复查时新增的 `h-wall-backhand-wrist-stretch` 为面向墙、双臂前伸到肩高的手腕拉伸，也没有蹲起。

## 预览核对

第二轮四视角预览取 0、1.5、3.5 和 5 秒。V5 首尾共 181 帧，求解告警为 0，循环首尾位置和旋转一致，四视角人体最小画框余量 22.8 像素。站姿两膝约 174.1°，底部约 89.8°，第 90 至 120 帧保持 1 秒，双肘全程约 174°。

浏览器捕获姿势回放到可见网格后逐帧测量，后脑距墙 0.90–0.91 毫米，上背 0.47–0.48 毫米，臀 0.68–1.45 毫米，左、右手背约 0.98、0.54 毫米。双鞋底距地 0–0.001 毫米，网格穿墙和穿地均为 0。脚跟距墙约 32.4 厘米，双脚中心相距 36.8 厘米，膝盖最靠前处仍在鞋尖后 6.83 厘米。双脚固定以及手背横向和离墙方向的漂移在求解中均为 0，浏览器回放的对应偏差均小于 0.001 毫米。31 个网格样本无异常自穿插。

双语文案及节奏、严格标签、索引、动作配方与模型指纹检查均通过。
