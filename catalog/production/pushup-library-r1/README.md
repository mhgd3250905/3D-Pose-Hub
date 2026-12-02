# 俯卧撑动作库 · 第一批

这一批向通用动作库加入 14 个独立 ID。系列目录同时索引 r2-v40 已有的跪姿、上斜、派克、窄距等动作，按 ID 区分新增项、沿用项和直臂辅助练习。[系列目录](family.json)

| 练习重点 | 新动作 |
| --- | --- |
| 调整负荷 | 靠墙、标准、脚抬高 |
| 改变支撑 | 宽距、钻石、前后错位、单腿 |
| 控制下放与启动 | 底部停顿、慢速、离手 |
| 左右移重与提膝 | 弓箭手、蜘蛛侠 |
| 爆发力与连续动作 | 击掌、印度式 |

前后错位示范左手在前，下一组交换前后手。单腿、蜘蛛侠、弓箭手在一段循环里展示两侧。离手在胸口落垫后短暂抬起双掌。击掌在推离地面后合掌、张开双手落地并屈肘缓冲。

每项配方位于 `recipes/`，随附动作源的 LF SHA-256、人体版本、手型、固定机位和关节修正。动作名称、用途、操作要点、常见错误及训练计数存放在 [v3 中英文动作定义](../v3-text/)。人体源采用 `training-human-v3-armfix/0.1.0-r2`，成片沿用 r2-v40 的 V5 外观。

## 本地复核

在仓库根目录运行以下检查。第三条命令的 ID 可替换为这一批的其他动作，多项用逗号分隔。

```sh
node tools/pushup-library-r1/check.mjs
python drill-anim/test_portability.py
python tools/action-package-v3/text.py --ids h-standard-pushup,h-clap-pushup
```

`tools/pushup-library-r1/render.mjs` 复用现有 V5 生产入口。渲染命令需要已启动的项目 Vite 服务和本机 `drill-anim/config.json`。为单项先生成预览，检查手掌、脚尖、头部和动作幅度后，在新输出目录生成完整母帧。两个目录均保存在仓库外，目录中的同一 ID 只能写入一次。

```sh
node tools/pushup-library-r1/render.mjs --recipe catalog/production/pushup-library-r1/recipes/h-standard-pushup.json --root <preview-root> --frames 0,39,65,104 --size 720
node tools/pushup-library-r1/render.mjs --recipe catalog/production/pushup-library-r1/recipes/h-standard-pushup.json --root <output-root> --frames all --size 1080
python tools/action-package-v3/compose.py --root <output-root> --id h-standard-pushup --profile tools/v5/profile-v5.json
python tools/action-package-v3/definition.py --root <output-root> --id h-standard-pushup
python tools/pushup-library-r1/check-media.py --root <output-root> --ids h-standard-pushup
```

完整母帧暂存于 `masters/<id>/`，包括 240 张循环帧和一张首尾核对帧。深浅背景的 H.264、透明 VP9、封面和中英文定义位于 `packages/<id>/`。所有动作的包就绪后，可用 `tools/pushup-library-r1/review.py --root <output-root> --font <中文字体路径>` 生成审片页、总览图和连续播放视频。

`reviewed` 与 `releaseEligible` 保留为 `false`，由人工验收与后续发布流程分别更新。
