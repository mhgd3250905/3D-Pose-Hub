# Air Flare（breaking-airflare）r2-v39：主轨道 r9f → r9g、循环轨道 r9f-loop-r1 → r9g-loop-r1、形变包 af-dev-r6-r1 → af-dev-r6-r2（motionTrack 三个描述换值，追加上传 38 个对象，只切 dev）

依据：hark-mhgd 2026-11-30 派给 hark-sk（AF 相关由 hark-mhgd 派的要求视同开哥授权，开哥 2026-11-27 23:42）。本批只到 dev；beta / stable 仍 r2-v32（另定）。**只准备，不上传、不切指针、不合并、不打 tag。**

- **r9g 主轨道**（`track/breaking-airflare-r9g.json`，687,330 B，`2d2a4011…`，md5 `c38ee12d…`）：hark-mhgd 飞书交付原字节，原样提交（`.gitattributes` `*.json -text`）。
  与 r9f（r2-v33 对象 `5cdead11…`）只差 `name` / `source` / `frames`；帧差恰在 f270–314、f394–438、f518–562（左手接撑直线落地，开哥 2026-11-30 07:29 确认）；`lock`、`phases`、`cams`、`count` 不变。
- **r9g-loop-r1**（`loop/breaking-airflare-r9g-loop.json`，262,903 B，`31441f4b…`）：`tools/airflare-loop/make_loop.py`（8dc6163 的算法与参数：周期 = 轨道帧 246–493、腾空内绕竖直轴刚体闭合、接缝 ±12 帧 quintic slerp 融合）从 r9g 派生。
  本分支给 `make_loop.py` 加了 `--src-sha / --src-label / --version / --src-path` 四个参数（只换输入身份与出处标签，算法一行不改；默认值 = r9f 样片，**重跑 r9f 逐字节 = 线上 r2-v35 循环 a9226989…**）。
  r9g 用法：`python tools/airflare-loop/make_loop.py --src tools/airflare-r2-v39/track/breaking-airflare-r9g.json --out <out> --src-sha 2d2a4011… --src-label r9g --version airflare-r9g-loop-r1 --src-path assets/breaking-airflare-r9g-r5.source.json`。
  - 拟合窗口（f238–254、f486–502）与融合源帧（f234–245、f494–505）都不在 r9g 改动窗口里 → α=33.6392°、枢轴、腾空段与 r9f 循环完全相同；
  - 与 r9f 循环逐帧比：只差循环帧 24–68、148–192（= 270–314 / 394–438 减 246；518–562 在 246–493 之外），接缝帧 0 / 247 与融合窗口 0–11、236–247 逐值不变；锁地标记逐帧相同；
  - `loop.segments` 的 6 个边界（18 / 58 / 102 / 142 / 180 / 226）两侧锁地标记不变；
  - = PoseHub af-dev-r6-r2 的 `assets/breaking-airflare-r9g-loop-r1-r5.source.json` 逐字节（PoseHub 的 `qa/rebuild-home-loop.py` 用同一配方、同一组标签）；两个辅助骨轨的 `trackContentSha256`（`sha256(JSON.stringify(track))`，AF 读取器的核法）= 本批两条轨道。
  - 核对：`python tools/airflare-r2-v39/loop/test_loop_r9g.py`（17 项）。
- **形变包 af-dev-r6-r2**：PoseHub `codex/af-dev-r6-r2` @ `98a97b50`，`tools/body-deform-r1/af-dev-r6-r2/`（`manifest.json` 15,533 B `38ca3ba8…`，36 个文件 8,359,166 B；`SHA256SUMS` `f1b06f54…`）。
  build 用 `git cat-file blob 98a97b50:<路径>` 取原字节，四方互核；manifest 建议前缀就是 `pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/`，`catalogExample` 原值 = 目录描述；描述只含包内相对路径。
  与 r6-r1：27 个同字节（模型 / 头发 / 描边 / solver / topology / R6 外观表 / runtime 大部分），3 个改了（af-r6-deformation.json、integration.md、runtime/resources.mjs），6 个新增（r9g full / loop 源轨与辅助骨轨），6 个 r9f 文件不再在包里。
- **目录改动**：只有 `breaking-airflare` → `motionTrack` 的 35 个字段（清单、旧值、新值、原因在 `publish/airflare-r2v39-fields.json` 的 `fieldChanges`），键与顺序不变；
  强核：fieldChanges 换回旧值、顶层 6 项换回 → 字节 = 线上 r2-v38 `catalog.json`（`2a913e33…`，6,319,357 B）。semantic catalog（`562bdf67…`）沿用。
- **不改的（有意）**：成片 / 封面 / 缩略图（r2-v35 循环成片，按 r9f-loop-r1 渲染）、阶段封面 / 首启图（r2-v34）、AF 顶层 `source` / `sourceRevision` / `revision` / `mediaRevision` / `packRevision` / `trainingSemantics` / `repairReason`（描述成片），
  `motionTrack.markers / segments（revision "r9f"）/ phaseCovers / onboardingFigure / phases / videoMapping`，`loop.segments（revision "r9f-loop-r1"）/ videoMapping / phases / approval / closure 数值`。**未重渲染**：
  成片与 r9g-loop-r1 在循环帧 24–68 / 148–192（视频帧 12–34 / 74–96）不一致；阶段封面 426 落在 f394–438 内（画的是 r9f 姿态）；成片封面帧 = 视频帧 61 = 循环帧 122 = 轨道 f368，不在改动窗口内。
- **上传**（只追加，存在性检查）：r9g 轨道、r9g-loop-r1、形变包 36 个（`af-r6-deformation.json` 最后）+ `pack/r2-v39/` 4 个目录文件 = 42。Content-Type 用条目值，全是 r2-v38 已在线上正确返回过的 8 种类型。
- **指针**（`publish/POINTER-R2-V39-DEV.md`）：共享 `pack/channels/dev.json`（`9e7906bf…`，r2-v38 + flare-plans-r5）与 `pack/channels/af-plans/dev.json`（`6b82099c…`，r2-v38 + af-plans-r1）依次 If-Match 覆盖，只换 5 个键；beta / stable（`ed8e6443…`）与 af-plans/beta、stable（404）不动。
- **SDK 兼容**：`publish/af39_catalog_check.dart` 在六版 SDK（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）解析 r2-v38 基线与 r2-v39：全部 300 / 300、只 AF 变且只 motionTrack 的 8 个键 / loop 的 10 个键变、typed 字段不变、
  `PoseHubPackFile.fromJson` 读主轨道 / 循环 / 形变描述都对、本地 38 个新对象字节对、形变包 full / loop 源轨 = 目录轨道、problems []。三个 flutter 预检文件在 SDK bc1055e8 下 `dart analyze` 无问题（flutter test 在渲染机跑）。
- **AF App 注意**：形变读取器按 `version` 精确分派；integration.md：当前 AF 分支 `0187e7b` 仍只认 `af-dev-r6-r1`，没有 r6-r2 读取器的构建读到新描述会走既有降级。何时切 dev 由 hark-mhgd 定。
