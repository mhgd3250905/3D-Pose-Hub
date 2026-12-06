# 侧坐椅边胯前拉伸

健身 R14 候选，动作 ID `h-chair-side-sit-hip-flexor-stretch`，难度 1。靠椅的大腿坐在椅边，一手扶椅背。另一条腿向后伸，膝盖朝地，脚尖轻点地。上身挺直，胯向前送。每侧 3 组，每组保持 30 秒，组间休 15 秒。适用于居家、健身房和酒店的稳固椅子。

[动作配方](recipes/h-chair-side-sit-hip-flexor-stretch.json) · [双语文案](../v3-text/h-chair-side-sit-hip-flexor-stretch.json) · [标签](../../ai-tags/actions/h-chair-side-sit-hip-flexor-stretch.json)

## 查重

起点为 `origin/main` 的 `9f22b1329bf7c11a153e211443f6747b6356f40e`。核对了 `qua/fitness-r14`、`qua/fitness-r14-l2`、`hark/fitness-r14`、`hark/fitness-r14-l2` 和 `antigravity/fitness-r14-anti`。根据六个远端引用重建 `all-ids.tsv`，并核对动作名、描述和规格，未找到同动作。

最接近的是 [跪姿胯前拉伸](../v3-text/s-kneel-hipflex.json)。跪姿版以后膝为支点，侧坐版由椅面承重，后膝悬空，膝盖不便跪地时也能采用这个姿势。素材库的 `vr-chair-lunge-side` 则是扶椅站姿弓步。

## V5 预览复核

第 2 轮完成四相位 × 四视角拼图。使用现有 V5 分段脊柱选项，保持躯干连接点和四肢动作一致。完整循环核对 181 帧，求解告警 0，双脚和扶椅手的固定点漂移 0 毫米。首尾骨盆位置、骨骼角度一致。四机位在 400 像素画面内的最小边距为 67.8 像素。

- 背部偏离竖直 0.5–1.5°，胯向前移 46 毫米。后腿相对胯向后伸 10.70–16.87°，后膝夹角 82.31–89.95°。
- 椅面接触深度 0.32–0.81 毫米，扶椅手与椅背接触深度 0.06 毫米。后脚尖贴地，后膝最低离地 67.37 毫米。25 个姿势抽查未检出非预期网格穿插。
