# 第六轮原色对照帧

| 审阅板 | 全身对照 | 同机位局部 |
| --- | --- | --- |
| [AF 与健身](evidence/r5-r6-01.jpg) | AF 五帧、健身三帧 | 俯卧撑鞋底、AF 双掌、深蹲鞋头鞋带、深蹲膝部阴影与衣摆 |
| [Flare 与中立站姿](evidence/r5-r6-02.jpg) | Flare 六帧、中立三面 | 开胯暗面、领口袖肩、脸颈眉眼与发束、衣摆裤腰、撑地腕掌、鞋踝 |

可直接查看[逐帧 PNG 与矩阵证据](evidence/capture-evidence.json)、[两次 R6 的 17 帧与 10 处局部对比](evidence/optimization-comparison.json)、[17 帧 R5/R6 像素表](evidence/visual-pixels.csv)及[六处原始裁框像素表](evidence/visual-regions.csv)。新冻结版的 34 张原始 PNG 保存在仓外审计目录的 `visual-optimized-87148e41/visual/r5`、`visual-optimized-87148e41/visual/r6`。首版 R6 的原帧和证据另存为 `visual-archive/r6-shader-989890a7`。

用独立的桌面 Chrome WebGL 页面调用已冻结 AF R5 包的 `loadAFModel`、`installToon` 和 `createAFPlayback`。R6 在同一演员上安装可选外观。画布为 900 × 900、DPR 1、sRGB；灯光来自 toon-r5 材质。PNG 来自 WebGL 画布。图板只从原帧等比裁切、排列和加标签。

- AF 使用已发布 r9f 完整 661 帧源轨及同版 64 根辅助骨。读取原编号 122、178、348、368、426 与固定机位 v0。f122 的右鞋被发布画面右边缘局部截断。
- Flare 读取 0、41、62、81、121、161。健身三帧使用站姿哑铃推举 f48、跪姿俯卧撑 f63、深蹲 f57。姿态取自已冻结的 42 姿套件，双边共用 fixture 的辅助骨、根位移和脊柱位移。`h-db-press-lfx1.js` 继承的基础动作 `h-db-press.js` 明确为站姿肩推。本轮渲染统一人物，动作用于姿态验证。
- 正、侧、背面采用单帧中立 T 姿。22 个主骨取绑定位置及单位旋转，64 根辅助骨由同一掌根驱动计算。生成可校验的一帧源轨和 helper；正常执行 `setTrack`、`setFrame(0)` 之后才截图。
- 两版所有机位、关节的屏幕投影、发型节点、基础资源哈希均由 `compare.py` 比对。各张基础 PNG 保留完整 900 × 900 画面。成对图板用 R5/R6 前景并集生成相同裁框，两侧适用同样的放大倍率。

## 重建与核验

在 Windows 桌面安装仓库 Node 依赖、Chrome、Python 3.14、Playwright、NumPy、Pillow 与微软雅黑。从 `round6/visual` 执行下列命令。输出写入独立目录，可以将 `$reviewRoot` 换成新位置。

```powershell
$reviewRoot = "F:/PoseHub-v3/audit/body-deform-round6/visual-optimized-reproduction"
python ../qa/geometry-fixture.py "$reviewRoot/geometry/fixtures"
python capture.py r5 --audit "$reviewRoot"
python capture.py r6 --audit "$reviewRoot"
python compare.py --root "$reviewRoot/visual" --expect evidence/capture-evidence.json
python boards.py final --path "$reviewRoot/visual"
```

`r5/manifest.json`、`r6/manifest.json` 记录 Chrome 版本、GPU、基础依赖与模型 SHA-256、每帧相机矩阵、22 关节投影和对应 PNG 的 SHA-256。仓内紧凑证据逐帧列出两张 PNG 哈希、16 个小端 Float64 投影视图矩阵元素的 SHA-256，以及矩阵和 22 关节投影相等的检查结果。

新冻结版的两次采样在独立空目录中分别运行同一版 `geometry-fixture.py`。两份 42 姿源轨和 26,880 个辅助骨 Float32 分量全部相同。两次桌面 Chrome 产出的 34 张原始 PNG、两张审阅板和两份像素 CSV 的 SHA-256 逐件一致。

与优化前 R6 对照，17 帧共 13,770,000 个像素仅 1 个像素有变化。AF f348 左上角坐标系的 (366, 354) 处绿色通道由 112 变为 111。两张审阅板对应的 10 处原帧局部逐像素相同。原 R5 的 17 张 PNG 也与优化前留档逐件一致。另有一份仓外 `optimization-crops.jpg` 供检查 10 处细节的旧 R6 / 新 R6 并排画面。使用已留档的首版目录可重建这份表与并排图。

```powershell
$previous = "F:/PoseHub-v3/audit/body-deform-round6/visual-archive/r6-shader-989890a7/visual"
python compare-optimization.py "$previous" "$reviewRoot/visual" --out "$reviewRoot/optimization-comparison.json" --sheet "$reviewRoot/optimization-crops.jpg"
```

## 冻结图板判读

17 对 PNG 的相机矩阵与 22 个关节投影逐值一致。桌面 Chrome 158.0.8127.88，ANGLE D3D11，RTX 4080 Laptop GPU。冻结资源的 SHA-256 前八位分别为外观入口 `4cf13829`、着色器 `87148e41`、表面数据 `935e9708` 和表面布局 `610513cb`。

| 原色局部 | 同一裁框中可见的变化 |
| --- | --- |
| 跪姿俯卧撑 f63、Flare f62/f81、深蹲 f57 | 原来连成一片的浅色鞋底可见底边和浅沟槽。鞋舌的细碎灰线减少，深蹲侧鞋可见鞋头接线。 |
| Flare f81、AF f178/f426 | 开胯时大腿内侧与裆部的硬阴影边缘变柔。髋部仍保留原姿态的深色块。 |
| AF f178/f426、Flare f0/f161 | 放大可见掌根与指缘描线变细，原支撑姿势和指尖重叠仍可见。 |
| 中立正面/侧面 | 袖肩和发梢的变化较轻，常规全身尺寸下脸部、发型、主衣色仍容易辨认。 |

前景并集按与背景任一通道色差大于 18 估算。17 帧中，任一通道变化大于 8 的前景像素比例为 5.185%（中立背面）至 7.9592%（Flare f81）。六处预选原图裁框和逐帧统计分别见审计目录的 `visual-regions.csv` 和 `visual-pixels.csv`。

| 产物 | 字节 | SHA-256 |
| --- | ---: | --- |
| `r5-baseline-17.jpg` | 386505 | `615307e03b5e45f8cb1a18158daf7b42c0ad1c731eb406336cfa28552c357ccb` |
| `evidence/r5-r6-01.jpg` | 494741 | `90612d2faf3cce52e2ea4e9e18633beef8a0244c6e6f949f14783fd84edaee45` |
| `evidence/r5-r6-02.jpg` | 594359 | `eb01352bf3d7b992fece3c1015dfe6a94461a133c957718c1ff8652f2661b19f` |
| `evidence/visual-pixels.csv` | 2971 | `26bc10c456b24deadc9e22a443535e87d0c55ccc0e851b9e0bd8ef4406d0ebaf` |
| `evidence/visual-regions.csv` | 462 | `c88730e8e48b4571d178a709d87ef83aae31527a57040329acf7bdf46f215cfd` |
| `evidence/capture-evidence.json` | 10357 | `e864a09c12bf78b672c2bc068a0ea796010daf0e34cdec57e3afcb3e38e84892` |
| `evidence/optimization-comparison.json` | 12827 | `6f230ab2c5c910144f6233bb3a427bea9084e46067fd609316dac160c929d03a` |
