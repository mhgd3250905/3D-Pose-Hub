# 动作目录 CHANGELOG

## 发布分支（未上线）

### release/fitness-meta-r1 · 2026-12-05

- 新增 103 条健身训练动作元数据（31 个 family），剔除 9 条 toprock/uprock 与 t-quadruped-fingertip-palm-lift；通用语音补 p.di/p.set/u.sets/p.last_set。未上传、未切指针。详见 [tools/fitness-meta-r1/RELEASE.md](../tools/fitness-meta-r1/RELEASE.md)。

## App 公开 pack

### r2-v42 · 2026-12-03

- 为 r2-v41 新增的 28 项补齐 364 条中英语音，画面和动作文案沿用。两项成片验收豁免继续有效。
- dev、beta、stable 在 11:38:51、11:39:41、11:40:20 依次更新（UTC+08:00）。新增 368 个对象，13,547,737 字节。归档提交 `7be1402e`。[发布卡与回执](../release/README.md#2026-12-03)

### r2-v41 · 2026-12-03

- 新增 28 项训练动作，目录从 300 项增至 328 项。靠墙倒立分腿下放和 L 撑转团身俄挺按成片验收豁免收录。源码固定于 `milestone-2026-12-full-body-gaps-r2`。
- dev、beta、stable 在 11:16:57、11:17:46、11:18:38 依次更新（UTC+08:00）。新增 88 个对象，17,014,222 字节。归档提交 `fc0c2996`。[发布卡与回执](../release/README.md#2026-12-03)

完整目录 SHA-256、三通道回执和当前线上版本见[版本台账](../docs/version-ledger.md#当前线上)。

## 历史兼容目录

### 0.3.0 — 2026-10-20

- 新增可选字段 `rhythm`（formatVersion 仍为 1）：全部 App 动作节奏的唯一来源（决定 C），格式与 ugk_trainer `Rhythm.fromJson` 一致。
  - HipLab 46 个：取 action-kit `training`（kind、leadSeconds、相位、holdSeconds、reps），`source: hiplab`。
  - SmartFit 独有且有 `repSeconds` 的 32 个：rep_updown 单相 go，`source: repSeconds`。
  - 其余 64 个（FlareLab 49、SmartFit 计时 15）不写，SDK 按剂量缺省。
- `catalog.schema.json` 增加 `$defs/rhythm`；`validate_catalog.py` 校验节奏结构，并在 `--app-root hiplab=` 时与动作包逐项比对。
- 输入提交不变（SmartFit `6d4eb30`、HipLab `cdbb14c`、3D-Body `2be8cca`），其余字段与 0.2.0 相同。

### 0.2.0 — 2026-10-20

- 修复剂量、注意部位、素材路径、器械四类问题（PR #11 合入 main）。

### 0.1.0

- PR #11 初稿，142 个动作 id。
