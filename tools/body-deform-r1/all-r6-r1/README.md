# all-r6-r1 离线形变包

> **搁置：不用于健身演示**　此包及以下验收记录供历史查阅。当前人体使用规则见 [人体使用路由](https://github.com/mhgd3250905/3D-Pose-Hub/blob/codex/body-routing/docs/BODY-ROUTING.md)。

覆盖 r2-v39 的 300 个动作和 AF 的独立首页闭环，总计 301 条轨、74,319 帧。AF 的 r9g 正片和闭环跟 `af-dev-r6-r2` 使用相同的源和辅助骨字节。其余动作使用各自定稿的 V5 母帧姿态，恢复归档对应的肩胛和脊柱局部位移。25 个动作另有归档的逐帧 V5 手指或头部控制，头部姿态已计入骨轨，手指数据由原渲染桥使用。[文件清单](manifest.json) · [归档来源](source-index.json)

整个包共用一个 r6 模型和一张外观表。按动作加载描述符，`breaking-airflare` 使用 `af-r7+v3.1` 动态裆部层，其余动作使用 `pantsLayers: "off"`。逐项核对旧 V5 裆部静态权重、握持手、接触及外观兼容后再考虑替换成片。发布对象键仅作为建议。[渲染接入](render-integration.md) · [六个试点](pilots.json) · [逐动作 QA](qa/action-qa-summary.json)

300 个动作均有几何测值。按原定稿的严格门槛，18 个通过、278 个不通过、4 个因替代手部网格证据不足暂无法判定。194 个动作测到新增相交三角对或区域指标至少恶化一个百分点。Flare 与 HipLab 各有一帧近景看样，成片中的可见程度留待同机位试点核验。[判定口径](qa/README.md) · [逐动作 CSV](qa/action-qa.csv)

## 从归档复建

在仓库根执行，`$out` 使用独立输出目录。`$catalog` 指向 SHA-256 为 `9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be` 的 r2-v39 catalog，`$runs` 指向制作归档的共同父目录。源轨构建需要 Python、NumPy、SciPy、Node 24 和仓库锁定的 Three.js。

```powershell
$tool = 'tools/body-deform-r1/all-r6-r1'
New-Item -ItemType Directory -Path "$out/pack" -Force | Out-Null
python "$tool/ingest-catalog.py" --repo . --catalog $catalog --runs $runs --out "$out/input"
node "$tool/bake-tracks.mjs" $catalog "$out/input/tracks" "$out/pack"
python "$tool/build-package.py" --catalog $catalog --sources "$out/input/sources.json" --package "$out/pack" --zip "$out/all-r6-r1.zip"
```

在仓库中校验交付文件、解码两套 AF 和所有非 AF 辅助骨轨、核对非 AF 的裆部层门禁和归档控制文件时，执行 `node tools/body-deform-r1/all-r6-r1/qa/verify-package.mjs`。
