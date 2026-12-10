# 视频素材库

实物道具、人物模型、批次成片和栏目交付可从[项目总导航的「视频素材」](../../docs/project-map.md#四视频素材)查找。

[素材索引](index.json)登记编排和剪辑可用的片段。当前登记的是「世界最伟大拉伸」v11 的斜前 3/4 和正侧镜头，均以右腿在前。两段原验片通过记录来自 2026-12-02 07:26（UTC+08:00），用途为视频素材。App 训练动作继续由[动作库总表](../ai-tags/library-index.md)管理。

| 机位 | 可执行配方 | 已验收交付 |
| --- | --- | --- |
| 人物右前方 3/4 | [vr5-wgs-q34](../production/vid-library-r5/recipes/vr5-wgs-q34.json) | [q34 成片](https://github.com/mhgd3250905/3D-Pose-Hub/blob/7f34b725bc42b0702daf65ef9b03132206dcefd6/deliver/r5-wgs/clips/vid-c-worlds-greatest-stretch-q34.mp4) |
| 人物右侧正侧 | [vr5-wgs-side](../production/vid-library-r5/recipes/vr5-wgs-side.json) | [正侧成片](https://github.com/mhgd3250905/3D-Pose-Hub/blob/7f34b725bc42b0702daf65ef9b03132206dcefd6/deliver/r5-wgs/clips/vid-c-worlds-greatest-stretch-side.mp4) |

## 使用与复核

两段分别为 12 秒、360 帧、30 fps，H.264 画布 720 × 1440。上半 720 × 720 是未预乘 RGB，下半是灰度透明度。配套的 `.keypoints.json` 在同一交付目录，坐标以画布上半为准。两段成片的实际 SHA-256 与索引一致，两个关键点文件均有完整的 360 帧，7,200 组坐标全部在上半画面内。逐片 QA 记录显示循环接缝的像素最大差为 1 和 0。[交付目录](https://github.com/mhgd3250905/3D-Pose-Hub/tree/7f34b725bc42b0702daf65ef9b03132206dcefd6/deliver/r5-wgs/clips) · [逐片 QA](https://github.com/mhgd3250905/3D-Pose-Hub/blob/7f34b725bc42b0702daf65ef9b03132206dcefd6/deliver/r5-wgs/qa/selfcheck.json)

本次从两个实际交付视频各抽查 6 个画面。检查覆盖高平板、深弓步、沉肘、转体上举、后坐伸腿和收腿回平板。两个机位的对应姿势、透明度与画面边界正常。历史 v8、v10 与空批次 `deliver/r5/` 的保留位置见索引的 `archived`。

## 来源与制作

当前索引原样来自 `codex/vid-library-r5-wgs@04cc7285`，两个镜头同用[动作规格](../../drill-anim/specs/vid-c-worlds-greatest-stretch.js)，动作源与验片所用的 `8b1f066a` 相同。配方使用 armfix 求解，按[对应 V5 入口](../../tools/flare2-moves-r3/v5/render-masters-v5r2.mjs)生成姿态。整理分支配方只校正从旧训练模板继承的名称及来源说明，镜头、人体、手型和动作参数保留。索引的 `source.contentCommit`、`source.card` 指定归档任务卡和原配方所在的源码提交。按原尺寸重制时用已固定的渲染提交和任务卡。[归档任务卡](https://github.com/mhgd3250905/3D-Pose-Hub/blob/c3767d0a923d2e2d93ae177800808129bb97bf90/tools/vid-library-r5/cards/wgs-8b1f066.md)
