# r2 腕部候选

r2 从定稿 `coach-v3r3.glb` 生成，保留 22 根原骨的静止变换和原来的动作接口。135,136 个原顶点中，只有 2,029 个顶点的骨索引或权重改变，均在两腕附近的皮肤表面。原三角索引、量化坐标、法线、顶点色、材质分区和五套材质沿用源数据。拓扑与定稿一一对应，便于逐顶点比较。

## 生成

从仓库根目录运行。先用随库的 meshopt 解码器展开源 GLB，再用 Blender 4.5.15 LTS 的 Python 处理绑定。解码前 SHA-256 以 `ce9b7f1f` 开头，解码后以 `f0603741` 开头，两个步骤分别校验完整摘要。输出目录里会有模型、规则及记录两者完整摘要的制作收据。

```powershell
$tool = 'tools/body-deform-r1'
$work = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ('coach-wrist-' + [guid]::NewGuid()))
$blender = 'F:/codex-tools/blender-4.5.15-posehub/blender-4.5.15-windows-x64/blender.exe'
node "$tool/candidate-decode.mjs" "$tool/model/coach-v3r3.glb" "$work/source.glb"
& $blender -b --factory-startup -t 2 --python-exit-code 1 --python "$tool/r2/build.py" -- "$work/source.glb" "$work/result"
```

## 权重与驱动

使用 toon-r5 的页面还需加载 `assets/toon-r5-outline.bin` 并调用 `applyApprovedOutline`。1,834 个顶点保留美术定稿的原描边宽度。离线生成命令与预览接线顺序见[原色说明](evidence/visual.md)。

每侧前臂与手骨之间有 13 根辅助骨，枢轴均在腕关节。沿原前臂轴从腕前 34 mm 到向掌侧 50 mm，将衣体上完全属于前臂和手的皮肤顶点分配给最近的两个旋转档位，共 14 段。前臂与手分别是两端点。区间内两档线性插值，8 位权重之和为 255，区间外保留原权重。模型共 48 根骨，每顶点最多 4 骨。

每帧将手相对前臂的旋转分解为摆动和绕前臂轴的扭转，在腕部逐段施加。扭转不超过 30° 时，进入掌侧 20 mm 就跟足原手骨，让承重时掌底保留定稿姿态。从 30° 到 85°，驱动通过三次平滑插值把这个端点延伸至 50 mm，让极限扭转能分散到更多截面。左右手使用相同规则，输入只有骨骼旋转。连续播放沿用上一帧的扭转圈数，切动作或跳帧时重置。

体积补偿沿骨列呈半个正弦波，在两端为零。放大强度由摆动和扭转的半角正弦平方和控制，上限为 1.8%。扭转在 30° 以内时补偿关闭，30° 到 100° 时平滑增加至全强，避免小角度动作中掌部额外膨胀。规则 JSON 内的 `volumeGain`、`volumeTwistDegrees` 和 `palmDrive` 分别控制放大量、补偿角度范围与掌侧过渡端点。

预览或测量时用 V5 适配器恢复原主骨关系，初始化 `createCandidateDriver(THREE, root, rules)`，同时装入定稿 r7、v3.1 裤装修正。每帧依次应用原轨道、调用 `driver.update({discontinuity})`、刷新世界矩阵，再按定稿顺序应用两层修正，然后渲染或读取蒙皮顶点。模型使用定稿的 toon-r5 与 hair-v3r5。

固定 42 帧同时用于调参和验收。首版未加体积补偿，右腕在 `t-standing-wrist-flexor-stretch` 第 54 帧损失 6.43%。中间版引入补偿后，`h-kneeling-thread-needle` 第 90 帧的左掌与右肘多交了 2 个肘面，Flare 还有 11 个承重侧帧的手部最低点低于地面 5 mm。最终版缩短低扭转时掌侧的过渡并限制补偿，Flare 上述侧帧降为 0。在 `t-standing-neck-side-stretch` 第 463 帧，左腕接触左肩的总交面对数和新增交面对数都从定稿的 558 降为 556。两种拓扑参考下，全部 42 帧每个受保护部位的这两项计数均小于或等于同帧定稿。新动作的表现仍需用独立样本核验。
