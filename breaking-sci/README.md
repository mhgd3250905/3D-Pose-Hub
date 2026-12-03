# Breaking 科普视频工程（交接分支 video/breaking-sci）

固定分支：Hark 推工程，本机渲染机拉取出片。不合 main，只追加提交。

## 目录
每期 `epNN-<slug>/`：`src/`（中文）、`src-en/`（英文）、`media/`（素材）、`audio/zh.m4a`、`audio/en.m4a`（定稿混音，直接用，不重做音频）。

## 本轮任务（2026-12-03）：取景框四角居中重渲 8 条
改动只有 `index.html` header() 取景框：x0 70→115、x1 920→965（左右各留 115px）。

| 期 | 语言 | 工程 | 帧数 | 输出文件名 |
|---|---|---|---|---|
| EP.01 | zh | ep01-flare-hip/src | 2381 | breaking-sci-ep01-flare-hip-zh-1080x1920-v3.2.mp4 |
| EP.01 | en | ep01-flare-hip/src-en | 2129 | breaking-sci-ep01-flare-hip-en-1080x1920-v1.1.mp4 |
| EP.02 | zh | ep02-active-hip/src | 2608 | breaking-sci-ep02-active-hip-zh-1080x1920-v3.1.mp4 |
| EP.02 | en | ep02-active-hip/src-en | 2288 | breaking-sci-ep02-active-hip-en-1080x1920-v1.1.mp4 |
| EP.03 | zh | ep03-sit-fig4/src | 2540 | breaking-sci-ep03-sit-fig4-zh-1080x1920-v1.1.mp4 |
| EP.03 | en | ep03-sit-fig4/src-en | 2269 | breaking-sci-ep03-sit-fig4-en-1080x1920-v1.1.mp4 |
| EP.04 | zh | ep04-wgs/src | 2114 | breaking-sci-ep04-wgs-zh-1080x1920-v1.1.mp4 |
| EP.04 | en | ep04-wgs/src-en | 1999 | breaking-sci-ep04-wgs-en-1080x1920-v1.1.mp4 |

## 渲染方法
1. 逐帧：`node render.mjs <zh|en> <帧目录> range:0:<帧数>`（在对应 src 或 src-en 目录运行）。render.mjs 顶部写死了沙盒路径（createRequire('/workspace/work/pw148/')、chromium executablePath、--disable-gpu），本机改成你自己的 Playwright/Chromium 即可，可开 GPU、可多进程分段并行。帧为 f%04d.jpg（0 起）。时间轴 assets/tl-<lang>.json 已生成，不要重跑 timeline/voice/audio。
2. 编码：1080×1920、30fps、libx264 preset medium、crf 18、yuv420p、bt709、tv range、profile high level 4.1、bf 0（参考 make.sh 的 video 步骤）。也可整段一次编码。
3. 封装：视频流 copy + `audio/<lang>.m4a` copy，`-movflags +faststart`。
4. 自检：帧数等于上表、时长 = 帧数/30、音频长度一致、抽首/中/尾帧看四角左右对称（左右各 115px）。

## 交付
成片放本机，回报每条的本机绝对路径、帧数、时长、文件大小、SHA-256，并附 1 张 4 帧 contact sheet。不上传、不合并、不发布。
