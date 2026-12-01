# 视频素材库 r5（vid-library-r5）——世界最伟大拉伸

第五批先做一个标杆动作：**世界最伟大拉伸（World's Greatest Stretch，右腿在前）**，`vid-c-worlds-greatest-stretch`，斜前 3/4（q34）+ 正侧面（side）两机位，带瑜伽垫，光头 V5 平涂同库（hark-qua 需求；开哥 2026-12-01 10:06 / 11:12 授权 hark-sk 负责素材库）。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何训练动作 / 配方 / 成片 / 共用代码。** v8 样帧已交 qua；v9 备好渲染机 `produce.mjs` + 卡片（未派、未出整段）；v10 P5 改为 qua 定稿方案 D，卡片 `cards/wgs-2be4518.md`（未派）。合并 main、tag、发 pack、切指针仍先问开哥。

- 分支 `codex/vid-library-r5-wgs`，从 `codex/vid-library-r4` @ `6a22e620` 开出；r1–r4 文件一个字节没改。
- 规格、命名、两层 clips.json 与 r2–r4 相同（720×1440 30fps 上 RGB 下 alpha，V5 日漫平涂 + 描边，光头；hub 片段取母帧 [1, N]）。本动作 12 秒 = 360 帧一整节，`loop: true`，第 360 帧 = 第 0 帧。

## 动作（spec `drill-anim/specs/vid-c-worlds-greatest-stretch.js`）
| 段 | 时间（s） | 关键帧 | 内容 |
|---|---|---|---|
| P1 高平板 | 0–0.4 + 11.8–12 | 8 | 手臂伸直、腕约在肩下（肩在腕前 2 cm），身体一条线 |
| 迈步 | 0.4–1.7 | | 右脚抬起、弧线前摆，落到右手外侧 |
| P2 深弓步 | 1.7–2.7（停 1 s） | 66 | 右脚全掌贴地、右小腿近竖直、膝在踝上；左腿伸直膝离地、脚尖撑地；髋 ≈ 右膝高；双手掌贴地 |
| P3 沉肘 | 3.7–4.7（停 1 s） | 126 | 左手撑地，右肘沿右脚内侧下沉到踝内侧附近（不触地），右膝轻外推 |
| P4 转体指天 | 6.3–7.8（停 1.5 s） | 210 | 胸椎转开约 70°，右臂伸直指天花板，两臂近一条竖直线，头随右手；骨盆朝下不翻 |
| P5 后坐（v10 方案 D） | 9.0–10.0（停 1 s） | 285 | 双手收回到前脚内侧旁、指尖与前脚尖齐平、掌全贴地；肩抬高、背平（腰不前屈）、颈顺脊柱看前方地面；左膝落垫，右腿伸直、脚跟着地勾脚，髋后坐 |
| 回程 | 10.0–11.8 | | P5→P2→P1（右手空中飞回、左手跳回原撑点；右脚弧线收回平板） |

所有段落余弦缓入缓出（慢、匀、不甩）。实现要点（全部只在这个 spec 里、按动作生效）：
- 每帧的骨盆 / 躯干 / 手脚值都由 spec 里一份 hub 引擎刚体数学的拷贝直接算出（`solve.vars = []`，不跑页面求解器，逐帧无漂移）；
- 撑地手 IK：双手都是世界坐标自由手，撑地时 = hub 地面手姿态（腕再低 2 mm、手指内收 9°），躯干俯仰每帧求解使撑地臂正好 177° 伸直；
- 胸椎分段旋转：转体绕「腰 → 左肩」轴，左肩不动、左臂不弯；骨盆朝向不参与；V5 把骨盆→胸廓的转动分摊到两节脊柱（`fitSpine`），不改骨架；
- 右臂在空中按「上臂 / 前臂方向」驱动（肘点即 IK 极点），P3→P4 经过膝前的路点（直接扫上会扫穿右膝 / 大腿）；
- v10 方案 D：7.8–10.7 s 窗口（spec `WD`）里双手换撑点（`LW5 / RW5`），右手先落、左手后跳，回程右手空中飞回、左手跳回；窗口外与 v8 逐帧相同。

## 文件
| 文件 | 作用 |
|---|---|
| `clips.json` | r5 的 render + clip 定义（`vr5-wgs-q34` / `vr5-wgs-side` 两个 render，同一 spec；clip `vid-c-worlds-greatest-stretch-q34` / `-side`，`loop: true`，`keyPoses` 关键帧） |
| `gen-recipes.py [--check]` | r4 同名脚本的拷贝（r5 路径 + r5 spec 依赖）→ `catalog/production/vid-library-r5/recipes/`（配方骨架借 `flare-warmup-r4/t-high-plank-back-kick`：瑜伽垫、V5 原生手） |
| `check-wgs.mjs` | `tools/flare2-moves-r3/check.mjs` 的拷贝，多三项逐帧量测（v10 加 `contact.tip` 手 / 脚最前点）：`contact`（手掌分掌根 / 掌指关节 / 手指三段的离地高度与 4 mm 内顶点数，脚的贴地范围）与 v9 的 `headNeck`（头相对胸椎屈伸、颈线、贴棍测试、视线落点、头↔上臂 / 前臂最小间隙、头相对手臂平面） |
| `selfcheck-wgs.py` | 由 check-wgs 输出算本动作的自检数值（手脚离地、腕在肩下、腕背伸角、前小腿竖直度、后腿直线度、躯干角、P4 胸椎相对骨盆旋转 / 两臂共线 / 骨盆侧翻、P5 前膝与躯干角、胶囊自穿模、撑地点漂移） |
| `SELFCHECK-R5.md` / `selfcheck-r5.json` | 沙箱自检结果（文字表 / selfcheck-wgs.py 原始输出） |

机位（r5 地面动作沿用 serratus-A 坐标：人物头朝 −X、俯身、左手 +Z，所以向量与站姿约定不同）：q34 = `[-0.62, 0.38, -0.69]`（人物右前方 45°、略俯，P4 胸口朝右打开时正对镜头），side = `[0, 0.1, -1]`（人物右侧正侧）。两机位都 `fitTimeline`（整节固定构图，含 P4 举手）。

## 渲染机出整段（已备，未派）
- `produce.mjs`：r4 同名脚本的拷贝，只改 r5 路径 / 批次（`clips.json` 两条 `vid-c-worlds-greatest-stretch-q34` / `-side`，720×1440 30fps 上 RGB 下 Alpha，360 帧可循环，带瑜伽垫，光头 V5，带关键点，写 `clips/index.json`），预检多一条「r1–r4 素材库文件与 `6a22e62` 逐字节一致」，交付只写 `qa/vid-library-r1` 的 `deliver/r5/`（只加不删），回报里每段带帧数与 sha256。看门狗同 r4：母帧 6 分钟无输出 / 25 分钟上限，关键点 25 分钟。
- 卡片 `cards/wgs-<RENDER>.md`（r4 卡格式）。
- **P5 = 方案 D（v10，`RENDER` = `2be4518`，卡片 `cards/wgs-2be4518.md`）**，见 `SELFCHECK-R5.md`「v10」节。旧卡 `cards/wgs-8e5f810.md`（v8 P5）留档，不要再用。再改动作：改 spec，重跑 `gen-recipes.py`，提交后重固定 `RENDER`、重生成卡片。

## 文件（v9 新增）
| 文件 | 作用 |
|---|---|
| `produce.mjs` | 渲染机整段（见上） |
| `cards/wgs-<RENDER>.md` | 渲染机任务卡 |
