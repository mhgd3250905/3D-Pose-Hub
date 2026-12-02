# tools/airflare-r2-v34/page — Air Flare 专用渲染页 r2-v34（定稿身体；只给 breaking-airflare 用）

依据：hark-mhgd 2026-11-29 16:00（开哥 15:26 把 AF 统筹交给 Hark）—— 成片 / 封面必须是开哥看过的定稿身体：
https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f
预览 app.js（sha256 `bb46c0ed…`）加载顺序：`model/coach-v3r3.glb`（L123，`?model=v3r3`）→ 不加载 wristfix → `toon-r5.js`（L145，`?model=v3r3&skin=toon`，
发型 `model/hair-v3r5.glb`）→ r7 `crotchfix.js`（L147）→ `crotchfix-v31.js`（L148–150，AF 动画自动开）→ `fx.js`（L160）。
r2-v30 / r2-v33 的成片用的是 `coach-v3r3-wristfix.glb` + `wristfix-r2` + `toon-r6`（写死在共用 move.js），**不是**定稿身体；本页改正。

## 拷贝来源（原字节，不要就地改；要改另起版本）— 2026-11-29 16:02 CST（08:02 UTC）curl
| 文件 | 来源 URL | 字节 | SHA-256 |
|---|---|---|---|
| model/coach-v3r3.glb | https://af-crotch-preview.294851575.workers.dev/model/coach-v3r3.glb | 1,832,216 | `ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52` |
| toon-r5.js | https://af-crotch-preview.294851575.workers.dev/toon-r5.js | 31,909 | `49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c` |
| crotchfix.js（r7） | https://af-crotch-preview.294851575.workers.dev/crotchfix.js | 15,971 | `6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434`（= r2-v33 page/ 同文件） |
| crotchfix-v31.js（v3.1） | https://af-crotch-preview.294851575.workers.dev/crotchfix-v31.js | 21,380 | `0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c`（同上） |

不拷、用仓库已有的同一字节（渲染脚本开渲前核 SHA）：
- 发型 `tools/v5/runtime/model/hair-v3r5.glb` = 预览 `model/hair-v3r5.glb`（473,200 B，`4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b`）。
  toon-r5 按页面相对路径读 `./model/hair-v3r5.glb`，渲染脚本的静态服务把 `/tools/airflare-r2-v34/page/model/hair-v3r5.glb` 映射到它。
- 特效 `tools/v5/runtime/fx.js` = 预览 `fx.js`（29,839 B，`c08ec4b6d4fe8f6b4289d2a62a6da368efe87fb40d7d9307223d8db73c295f3e`）。
AirFlare-App 分支 codex/af-3d-align（7bd9371）的 `app/scene/public/v5/coach-v3r3.glb` 同为 1,832,216 B（App 侧 3D 也已对齐这一身体）。

## 渲染页
`move-airflare.html` / `move-airflare.js` 由 `make_page.py` 按 `af-page-patches.json` 从共用渲染页 `tools/v5/breaking/move.html` / `move.js`
（LF SHA `9967108b…` / `96b00026…`，= r2-v30 / r2-v33 所用）生成：6 段 `// >>> AF-R2V34 <tag> … // <<< AF-R2V34` 标记块
（body-model、crotchfix-pants、no-wristfix、toon-r5、crotchfix-layers、fx-switch），把每块换回原行 = 共用 move.js 原字节（`make_page.py --check`、渲染脚本开渲前、test_publish 都核）。
`?fx=0` 只给静帧（阶段封面 / 首启图）用：Flare 角度封面与首启图都只有人物，没有火焰拖尾 / 星点 / 撑地圈 / 投影。成片不带（fx 开 = 预览默认）。
共用渲染页 / `tools/v5/runtime/*` / 其他 299 个动作一个字节都没改。

## 与预览仍有的差别
| 项 | 预览 | 本渲染 |
|---|---|---|
| 播放 | 实时插值 | 逐整数帧（视频帧 k = 轨道帧 2k），同 r2-v33 |
| 相机 | Pose Studio 视口 + orbit（`anim.cams.v0` 起始） | `anim.cams.v0`，方形画布，取景窗口按探测外接框（同 r2-v33） |
