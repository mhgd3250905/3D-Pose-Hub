# 视频素材库 r3（vid-library-r3）

第三批：**托马斯 准备 / 发力 / 定格**（hark-qua 定稿 P0，r2 PLAN 的 r3 首项）+ **托马斯错对 2 组**（B 类 P0）。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何训练动作 / 配方 / 成片 / 线上托马斯动画。** 合并 main、tag、发 pack、切指针仍先问开哥。

- 分支 `codex/vid-library-r3`，从 `codex/vid-library-r2` @ `be7d2687` 开出（基准仍是 `codex/r2-v40-publish` `2168c283` = 线上 r2-v40 动作集）。r1 / r2 的文件一个字节都没改（produce.mjs 预检会核对）。
- 规格、命名、两层 clips.json、合成、关键点与 r1 / r2 相同（`tools/vid-library-r1/README.md`、`tools/vid-library-r2/README.md`）。
- 本批 **16 段 / 9 套母帧**，全部是 breaking 动画渲染（kind `move`，r1 渲染器 `tools/vid-library-r1/breaking/render-vid-move.mjs` 原样复用），光头、关火焰拖尾 / 星点 / 撑地圈、只留硬边投影（同 r1 `vid-d-thomas-loop`）。

## 托马斯三段怎么来的

线上托马斯 = `tools/v5/runtime/anim/flare-arm8legs-v3r3.json`（162 帧 @120 fps 一圈，换手帧 1 / 41 / 81 / 118 / 161）。循环里没有「准备」和「定格」，所以新编（`thomas/author-thomas.py` 由线上循环生成，确定性，`--check` 核对）：

| 段 | 动画帧 | 内容 | 衔接 |
|---|---|---|---|
| 准备 prep | 172 | 0–90 帧**分腿撑地站定**（上身 / 骨盆 = 循环第 0 帧原样，双手撑地；双腿伸直分开、脚掌平踩地面）；90 帧起循环相位从 0 **由静止加速**到 1 倍速（φ = (i−90)²/164），双腿从站姿融合进循环（smootherstep，160 帧完成） | 末帧相位 40，下一帧 = 循环 41 = 发力首帧 |
| 发力 drive | 238 | 循环 41→161→0→116 原样（右手单撑起，一圈半），1 倍速 | 首帧 = 循环 41；下一帧 = 循环 117 = 定格首帧 |
| 定格 hold | 240 | 从循环 117 以 1 倍速**减速**，90 帧停在 162（= 0，双手撑地）；50–120 帧双腿落回分腿撑地站姿，之后定住 | 末帧 = 准备首帧（三段可首尾相接成一条 11 秒的完整示范并循环） |

- 切点按 qua 的换手帧：准备 → 发力在 41，发力 → 定格在 117（腿张开最大 118 的前一帧；正常速度隔帧取，41 与 118 奇偶不同，取 117 才能两边都落在整帧上）。
- 上身（骨盆、脊柱、头、双臂）任何时刻都是循环在相位 φ 的姿态（相邻帧 slerp / lerp），所以撑地手与线上循环完全一致；新编的只有腿。
- 准备段甩腿时右脚（循环里贴地扫）融合会擦地：`lift_legs` 只在会低于地面 2 mm 的帧把整条腿绕髋抬起最小角度（最多 3.1°，前后 ±6 帧取最大再高斯平滑），上身不动。
- 速度：正常版 = 每 2 动画帧取 1（= App 默认 0.5x，和 r1 托马斯循环同速）；`-slow` = 每帧都取（再慢一倍）。

## 错对（side，与 r1 托马斯平视同机位同窗口）

`right` = 线上循环原样（`vr3-thomas-loop-side`，两组共用）；`wrong` = 循环 + **一个常量设定点**，逐帧只差这一点：
- **塌腰缩腿** `thomas-sagtuck`：骨盆绕自身 x 轴 −20°（腿往下塌；以腰椎根为支点并补偿骨盆位置，脊柱以上 / 双手与循环逐帧相同 < 0.01 mm）+ 双膝屈 45°。
- **髋不展** `thomas-hipclosed`：双腿在骨盆坐标系内各向中线内收 25°（腿分不开）。

## 相对 r2 的框架改动（都在 r3 目录内）

| 文件 | 说明 |
|---|---|
| `thomas/author-thomas.py`、`thomas/fk.py`、`thomas/rest.json`、`thomas/foot-points.json` | 由线上循环生成 5 个动画（`anim/`）；FK 与渲染页逐帧一致（误差 1e-15 m）；脚掌刚体模型（与蒙皮网格差 ≤ 2.6 mm）用于贴地 / 抬腿 |
| `anim/thomas-{prep,drive,hold,sagtuck,hipclosed}.json` | 生成的动画（格式同 `tools/v5/runtime/anim/*.json`） |
| `compose-vid.py` | r2 拷贝 + `loop: false` 衔接段（不要求首尾闭合）+ `next` 衔接检查（本段末帧 → 下一段首帧的像素变化不大于本段正常一步的 2 倍 + 4 px）；index.json 加 `loop` / `next` |
| `produce.mjs` | r2 拷贝：只有 move 渲染、关键点用 r2 `keypoints-move.mjs`（原样）、交付到 `qa/vid-library-r1` 的 `deliver/r3/`（只加不删）；去掉 r1 补关键点；预检加「r1 / r2 文件 = r2 head」 |
| `breaking/move-vid-r3.*`、`probe-move.mjs` | r2 关键点页拷贝 + 只读探针（关节世界坐标、各部位最低蒙皮顶点、脚掌顶点），只给沙箱自检 / 生成用，渲染不用 |
| `selfcheck-move.py`、`thomas/posecheck.py` | 沙箱自检：接地、胶囊自穿模（同 check.mjs 段与半径）、三段衔接、错对只差设定点、关键点落在剪影内 |

## 文件
| 文件 | 作用 |
|---|---|
| `clips.json` | r3 的 render + clip 定义（9 + 16） |
| `PLAN.md` | 素材库完整缺口清单（r2 起，r3 更新状态） |
| `SELFCHECK-R3.md` | 沙箱自检 |
| `cards/` | 渲染机样片卡 |
