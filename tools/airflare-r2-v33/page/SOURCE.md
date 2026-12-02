# tools/airflare-r2-v33/page — Air Flare 专用渲染页 + 裆部两层（只给 breaking-airflare r9f 用）

依据：hark-mhgd 2026-11-29 13:04 —— AF 成片要与开哥看过的预览一致：
https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f
该预览默认开两层裆部修正（app.js L147–150）：r7 `crotchfix.js`（`?cf=0` 才关）与 `crotchfix-v31.js`（crotchfix-v3.1，只对 anim 含 airflare 自动开，`?cf2=0` 才关）。

## 拷贝来源（原字节，不要就地改；要改另起版本）
| 文件 | 来源 URL | 字节 | SHA-256 | 取得 |
|---|---|---|---|---|
| crotchfix.js（r7 裆部/臀部绷平） | https://af-crotch-preview.294851575.workers.dev/crotchfix.js | 15,971 | `6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434` | 2026-11-29 13:08 CST（05:08 UTC）curl |
| crotchfix-v31.js（v3.1 大腿扭转分配 + 大摆动角胯根体积补偿） | https://af-crotch-preview.294851575.workers.dev/crotchfix-v31.js | 21,380 | `0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c` | 同上 |

同时读过（只核对，不拷）：预览 `index.html` sha256 `c6de61b5…`、`app.js` sha256 `bb46c0ed0b419efaf44074ec6d445192dcef418462e1451068622d7eb3cfd7cd`（加载顺序 L144–160）、
`fx.js` = 仓库 `tools/v5/runtime/fx.js`（同 SHA `c08ec4b6…`）、`toon-r5.js`（`49e49946…`；仓库 toon-r6 = toon-r5 + 腕弯描边折算，其余逐字相同）。

## 渲染页
`move-airflare.html` / `move-airflare.js` = 共用渲染页 `tools/v5/breaking/move.html` / `move.js`（r2-v30 所用，@091e9057，
LF SHA-256 分别 `9967108b…` / `96b00026…`）原样 + 两段 `// >>> AF-CROTCHFIX … // <<< AF-CROTCHFIX` 标记块，html 只把 `./move.js` 换成 `./move-airflare.js`：
1. 第 1 块（toon 之前）：按 glb 材质名 `pants` 取裤子网格（= 预览 app.js L129；toon 会换掉材质，所以要先取）；
2. 第 2 块（toon-r6 + 头发就绪之后、fx.js 之前）：依次 `applyCrotchFix`（r7）→ `applyCrotchFixV31`（v3.1），参数全用默认（预览 URL 没带任何 cf 参数）；
   两层都挂在 `scene.onBeforeRender`（世界矩阵已更新、蒙皮之前），顺序 = 预览 toon → r7 → v3.1 → fx。`?cf=0` / `?cf2=0` 只给对照图用，正式渲染不带。
   `window.__AFCF` 暴露两层句柄与逐帧统计，渲染脚本据此核「两层都在、无报错」并把生效统计写进母帧清单 `v5.crotchfix`。

`render-airflare-r9f.mjs` 开渲前核：两层 SHA、AF 页去掉标记块后 = 共用页 SHA、共用页 SHA 未变；任何一项不对退出码 1、不渲染。
共用渲染页 / `tools/v5/runtime/*` / 其他 299 个动作 / 托马斯与健身展示一个字节都没改。

## 与预览的差别（保留 r2-v30 的样子）
| 项 | 预览 | 本渲染 | 处理 |
|---|---|---|---|
| 模型 | `model/coach-v3r3.glb` | `coach-v3r3-wristfix.glb`（+16 根腕部辅助骨，前 22 根骨顺序相同；裤子网格 39,501 顶点 / 235,092 索引，两者相同） | 不是渲染页参数（路径写死在共用 move.js），保留 r2-v30 |
| 皮肤 | toon-r5 | toon-r6（= r5 + 腕弯描边折算） + wristfix-r2 | 同上，保留 r2-v30 |
| 发型 | `hair=spiky` | `hair=spiky`（渲染脚本本来就带） | 一致 |
| 特效 | fx.js | 同一 fx.js | 一致 |
| 播放 | 实时插值 | 逐整数帧（视频帧 k = 轨道帧 2k），`window.__cfHoldKey` 不存在 → 每帧都重算 | 对单帧结果无影响 |
