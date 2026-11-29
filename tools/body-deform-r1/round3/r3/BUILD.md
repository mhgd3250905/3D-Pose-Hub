# r3 腕部模型的制作与驱动

r3 保留 v3r3 的拓扑、材质、静止顶点和 22 根主骨。两侧手腕各新增 32 根辅助骨，共 86 根骨、135,136 个顶点、263,299 个三角形。腕带包含 2,351 个顶点，实际改动骨索引或权重的有 2,350 个。没有新增 morph target。原手骨继续接受原轨道，辅助骨只读取其相对前臂的姿态。

## 两个改动

大幅弯腕同时前臂扭转时，r3 把腕带的前臂端从距关节 34 mm 平滑延长至 46 mm，掌侧沿用 20–50 mm 的过渡。额外的 12 mm 由扭转 95°–145° 和摆动 30°–65° 两个角度范围共同控制。扩大承担旋转的皮肤范围后，h-crossbody 第 57 帧左腕的边长拉伸 P99 从 2.033 倍降至 1.893 倍，h-tabletop 第 42 帧右腕从 2.080 倍降至 1.936 倍。

较温和的动作沿用美术定稿精确到每个顶点的前臂与手掌占比。每个顶点同时记录两档空间位置，以及其原始前臂和手骨权重，合计最多 4 个影响。划分时保留原手骨权重和相邻档位权重的两个 8 位整数和。驱动在摆动不超过 40°、扭转不超过 30° 时，每个档位的两组辅助骨分别跟随原前臂和手骨。摆动从 40° 到 70°、扭转从 30° 到 85°，逐步切换到分段旋转。这样恢复了 90/90 抬腿中右手轻触裤面的原交面。两侧使用相同规则，计算只依赖骨骼相对角度。

规则 JSON 将三个过渡分别记作 `proximal`、`palm` 和 `gentle`，`volume` 记录大扭转时的局部体积补偿。预览应先恢复 V5 骨架关系，调用 `createCandidateDriver(THREE, root, rules)`。每帧在原动作运行后调用 `driver.update({discontinuity})`，再按定稿顺序运行 r7 与 v3.1 裤装修正。跳帧或切动作时设置 `discontinuity: true`。着色使用该模型的 toon-r5 描边补丁。

## 重建

从仓库根目录运行。Blender 4.5.15 LTS 的后台 Python 负责生成 GLB、规则及其制作收据。解码器和生成器分别验证冻结源与解码输入的完整 SHA-256，输出写入新目录。

```powershell
$tools = 'tools/body-deform-r1'
$scratch = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ('coach-wrist-r3-' + [guid]::NewGuid()))
$blender = 'F:/codex-tools/blender-4.5.15-posehub/blender-4.5.15-windows-x64/blender.exe'
node "$tools/candidate-decode.mjs" "$tools/model/coach-v3r3.glb" "$scratch/source.glb"
& $blender -b --factory-startup -t 2 --python-exit-code 1 --python "$tools/round3/r3/build.py" -- "$scratch/source.glb" "$scratch/out"
node "$tools/r2/build-outline.mjs" "$scratch/out/coach-v4-candidate-r3.glb" "$scratch/out/toon-r5-outline.bin"
```

冻结 r2 曾首次在新 96 帧集合中接受盲测。r3 使用这次揭示的两个腕部拉伸问题和一处手裤接触修复，旧 42 帧和已揭示的 96 帧共同构成 r3 回归证据。其中，站姿弓步 o-stand-lunge 第 107 帧的右腕截面保留 90.052%，距 90% 门槛 0.052 个百分点。未参与这两组检查的新动作仍需独立取样。
