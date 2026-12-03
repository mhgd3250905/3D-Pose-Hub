# Air Flare（breaking-airflare）r2-v34：定稿身体重渲 + 阶段封面 + 首启图 + AF 计划包（只切 dev）

本页记录 r2-v34 制作及独立 AF 计划 dev 的首次创建。[当前线上](../../docs/version-ledger.md#当前线上)保留各渠道的实际回读结果。

依据：hark-mhgd 2026-11-29 16:00 与 16:18（开哥 15:26 把 AF 统筹交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权，开哥本人 2026-11-27 23:42）。

- **身体**：r2-v33 成片用的是 coach-v3r3-wristfix + toon-r6（共用 move.js 写死），不是开哥看过的预览。r2-v34 改用定稿身体 = 预览
  `?model=v3r3&skin=toon&hair=spiky`：coach-v3r3.glb（ce9b7f1f…）+ toon-r5（49e49946…）+ 刺猬头 hair-v3r5（4ddb1edf…）+ 裆部两层 r7（6236b03d…）/ v3.1（0eabfa49…）+ fx，
  无 wristfix；r9f 轨道、13 个标记、分段**不变**（轨道仍是 r2-v33 上传的对象，不重传）。来源与 SHA 见 `page/SOURCE.md`。
- **静帧**（`render-airflare-r2v34.mjs` 成片后同一脚本出，`make_stills.py` 排版）：5 张阶段透明封面（start1 f122 / start2 f178 / loop1 f348 / loop2 f368 / loop3 f426）
  + 1 张首启透明人物图（f368，hark-sk 选 = 成片封面帧，mhgd 未指定）。规格 = Flare（3D-Body）：角度封面 `app/assets/angles/v5-phase-{9..16}.webp` 900×1000 RGBA，
  人物外接框缩放放进居中 792×880 框；首启图 `app/assets/public_posters/flare-v5-cutout.webp` 900×1000 RGBA，框 (132,104)–(790,813)；只有人物（?fx=0）。
- **目录字段**（16:18 mhgd：字段名由 AirFlare-App 定死）：`motionTrack.phaseCovers = {"122": 文件描述, "178", "348", "368", "426"}`（值 = 与 `files.cover`
  同一套收据键 path / bytes / sha256 / width / height / alpha / assetName / downloadUrl / status）；`motionTrack.onboardingFigure`（同一套键 + trackFrame）。
  与 Flare 不同：Flare 的角度封面是 App 内置资源（按 phase.source 编号命名，另有 459×510 png 给「上次训练」卡），不在目录里；AF 只出 webp。
- **AF 计划包**（16:18；17:00 来源换新）：AirFlare-App `codex/af-home-hub-r3` @cad2a39a `app/assets/data/af-local-plans.json` 原样（96 个计划，热身三档 af-warmup-t1 / af-warmup / af-warmup-t3 都在 plans，没有 pendingWarmupTiers；111,351 B，650c5621…） → `publish/af-plans-r1/af-plans.json`
  （`make_af_plans.py`；schema 1 / app af-plans / version af-plans-r1 / min_catalog_pack r2-v34 / voice_manifest = flare-plan-voice-r4），
  对象 `pack/r2-v1/plans/af-plans-r1/af-plans.json`；AF App 读自己的渠道指针 `pack/channels/af-plans/<渠道>.json`（本批创建独立 dev 前，该 dev 入口返回 404，App 当时回退到共享指针），
  本批新建 `pack/channels/af-plans/dev.json` = 新共享 dev 指针原样、只把 plans 换成 AF 描述（没有新键）。共享 dev 的 plans 仍是 flare-plans-r5。
- **卡**（依次）：`publish/RENDER-AIRFLARE-R2V34.md` → `publish/PUBLISH-R2-V34.md`（导出 → build → 本地预检 → 上传 14 个对象 → 线上核对；不切指针）
  → `publish/POINTER-R2-V34-DEV.md`（只切共享 dev + 新建 AF dev；beta / stable 都不动）。
