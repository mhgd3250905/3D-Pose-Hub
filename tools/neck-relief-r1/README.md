# 颈肩放松备用动作 r1（neck-relief-r1）

用户 2026-12-01 要求：补脖子和斜方肌、肩胛提肌一带的放松动作（B-boy 头顶、支撑后颈部常抽筋），做 5 个，**存进 Pose-Hub 备用，不接入任何 App，渲染以后统一规划**。

状态：spec、配方、文案草稿、动作标准已完成；沙箱 V5 自检全部通过；**未渲染成片、未经用户看样、未发布**。所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 要点 |
|---|---|---|---|
| `t-standing-levator-stretch` | 站姿肩胛提肌拉伸 | 16 s | 脸转向对侧约 37°、低头约 23°，对侧手轻搭后脑，被拉侧肩下沉 22 mm；左右各一次 |
| `t-standing-neck-extensor-stretch` | 站姿抱头低头 | 12 s | 双手搭后脑两侧，低头 38°，手不往下按 |
| `t-standing-chin-tuck` | 站姿收下巴 | 12 s | 头往后平移约 23 mm，脸保持水平；每循环 3 次 |
| `t-standing-shrug-release` | 耸肩-沉肩放松 | 12 s | 耸起 55 mm 停住，放下再下沉 20 mm；每循环 2 次 |
| `t-standing-neck-isometric` | 颈部等长抗阻 | 24 s | 额头、右侧、左侧、后脑四个方向，手抵头、头不动 |

全部站姿、徒手、无道具，不做仰头后伸和整圈绕头。各动作的阶段、数值和自检结果见 `standards/<id>.md`。

## 文件

| 内容 | 位置 |
|---|---|
| 动作规格 | `drill-anim/specs/<id>.js`，共用 `drill-anim/lib/neck-relief-r1.mjs`（头部接触点、手放头上的轨迹、站姿身体） |
| 配方 | `catalog/production/neck-relief-r1/recipes/<id>.json`（`gen-recipes.py` 生成） |
| 文案草稿 | `catalog/production/neck-relief-r1/text/<id>.json`（AI 草稿，剂量和措辞待用户审） |
| 动作标准 | `standards/<id>.json`（机器可读）、`standards/<id>.md` |
| 计划 | `actions.json`（相机、阶段窗口、自检项） |
| spec 哈希登记 | `drill-anim/data/home-pr-candidates.json`，状态 `neck-relief-r1-backlog-not-in-app` |

## 和 Flare 2.0 r3 工具的关系

`check.mjs`、`precision.py`、`gen-recipes.py`、`review-sheet.py`、`v5/render-masters-v5r2.mjs`、`v5/v5r2-ext.js` 复制自 `tools/flare2-moves-r3/`，只改了指向本目录的路径。r3 的文件一字未改，旧动作不受影响。实际改动只有三处：

- `v5/v5r2-ext.js`：`v5r2.head` 每帧可写 5 个数 `[flex, lat, rot, neckFlex, headFlex]`，给颈、头各加一个额外屈伸角，用来画收下巴。写 3 个数时行为与原文件完全相同。
- `precision.py`：新增 `headFwdMm`（躯干坐标系下头支点在颈支点前方的距离），用来量收下巴的后移量。
- `gen-recipes.py`：依赖登记改为 `drill-anim/lib/neck-relief-r1.mjs`，状态改为 `neck-relief-r1-backlog`。

## 自检（不渲染成片）

需要从本仓库根目录起一个 Vite（端口为 `drill-anim/config.json` 的 `app_port`），然后：

```powershell
node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort   # 另开一个窗口
$id = 't-standing-levator-stretch'
node tools/neck-relief-r1/check.mjs --recipe catalog/production/neck-relief-r1/recipes/$id.json --stride 3 --gap handL:head:auto,handR:head:auto --out output/neck-relief/$id.check.json
python tools/neck-relief-r1/precision.py output/neck-relief/$id.check.json --table
python tools/neck-relief-r1/gen-recipes.py --check     # 改过 spec 后先不带 --check 跑一次，配方里的 spec 哈希才会更新
```

Vite 第一次启动后依赖还在预构建，第一次自检可能报 `Failed to fetch dynamically imported module` 或 504。重启一次 Vite 再跑即可。

## 已知情况

- 本分支（`codex/body-routing@b15d716c`）的 `node drill-anim/verify.mjs` 在改动前就失败：`_thomas-sup-wrist-r2.mjs` 哈希不符，另有 553 份历史 spec 未登记。5 个新 spec 已登记，并按 verify 同样的口径单独核对过：哈希、id、时间轴都合法，配方哈希一致。
- 手放在头上的位置是按 V5 头部网格量的接触点，掌心离头表面的距离按每个接触点单独校准（`off` 字段）。换人体模型后要重新量。
- 头部转动只在 V5 上画（求解骨架的头不动），和现有的颈侧拉伸做法相同。
- 渲染方法见 `RENDER-CARD.md`。
