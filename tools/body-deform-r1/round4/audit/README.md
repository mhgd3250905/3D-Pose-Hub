# 第四轮几何核验

## 实时与烘焙的 AF 顶点

`vertex_check.py` 使用两个独立加载的角色和同一个 AF v0 相机。实时角色运行当前版本的辅助骨驱动和两层裤装修形。烘焙角色读取旁文件，直接通过正式播放入口绘制。两边使用相同的 GLB、toon-r5、发型和描边。程序核对 0 至 660 的每一个原轨帧。

WebGL 2 的 transform feedback 记录实际链接的顶点着色器输出 `gl_Position`。对每个可见绘制对象，在相同的顶点绑定、骨纹理、材质和相机 uniform 下逐顶点执行同一个 shader。关闭视锥剪裁可以同时核验被遮挡和暂时离开画面的顶点。AF 使用对称透视相机，从齐次坐标按 `viewX=clipX/P00`、`viewY=clipY/P11`、`viewZ=-clipW` 恢复米制视空间位置，两角色同顶点的欧氏距离换算为毫米。这样能直接测量屏幕空间扩张后的裤子描边。单独记录 22 根原骨与 64 根辅助骨的世界坐标位移和全部 4×4 矩阵元素的最大差。

每帧逐一比较 22 次绘制的 279,948 个顶点，其中裤面和裤描边各 39,501 个。完整 661 帧共 185,045,628 个顶点对。零差控制使用两次独立加载的实时角色，灵敏度控制给其中一台相机沿局部横向平移 1 mm，分别检查身体、身体描边、裤面、裤描边、发型、发型描边和面部。验收阈值为 0.1 mm。该数值描述固定 AF 相机的几何一致性，画面颜色和播放帧耗另行核查。

```powershell
$audit = 'tools/body-deform-r1/round4/audit'
$evidence = 'tools/body-deform-r1/round4/evidence/af-baked'
python "$audit/vertex_check.py" --self --count 2 --out "$evidence/gpu-zero-control.json"
python "$audit/vertex_check.py" --control --count 2 --out "$evidence/gpu-sensitivity.json"
python "$audit/vertex_check.py" --variant r3 --out "$evidence/r3.json"
python "$audit/vertex_check.py" --variant palm --manifest round4/bake/assets/af-r9f-palm.json --out "$evidence/palm.json"
```

`--outlier-mm 0.075` 可额外记录每个超限的帧、绘制类别、局部顶点索引和毫米误差。实测回执含浏览器及 GPU 型号、相机、按类别和原帧的极值、模型/规则/驱动/轨道/烘焙数据的指纹。顶点验证不使用性能计时。

## 掌根的 42 帧与 96 帧

`palm_check.py` 按[已固定的第三轮方法](../../round3/audit/README.md)校验两套动作顺序，重新导出掌根候选，分别以原始绑定拓扑和原生绑定拓扑测量再评分。定稿双层对照复用上一轮同一套动作和网格的原始数据，同时核对输入、测量代码、缓存和已提交回执的 SHA-256。网格导出及缓存存于仓库外，逐帧数字及任何失败位置由独立校验器从输出 CSV 重新验算。

`r3-surface-change.csv` 给出相对冻结 r3 每帧的变化顶点数和最大空间偏移。`palm_distance.py` 在动作 `h-tabletop` f42 上另用定稿当参照。对原定义的右腕 1,132 个顶点及其中 309 个属于皮肤、沿前臂向远端延伸 0–35 mm 的掌根顶点，独立计算同一顶点到定稿的 P50、P95 和最大三维距离，单位为毫米。腕和掌根两项均需核对 P95 与最大值有无增长。

```powershell
$base = 'tools/body-deform-r1'
$old = 'F:/PoseHub-v3/audit/body-deform-r1'
$previous = 'F:/PoseHub-v3/audit/body-deform-round3'
$work = 'F:/PoseHub-v3/audit/body-deform-round4/palm-4bd9d3e2'
$src = @('--model',"$base/round3/r3/assets/coach-v4-candidate-r3.glb",'--rules',"$base/round3/r3/assets/coach-v4-candidate-r3.rules.json",'--runtime',"$base/round4/palm/runtime.mjs")
foreach ($suite in @('original','holdout')) {
  $neutral = if ($suite -eq 'original') { "$old/verified-bare" } else { "$previous/holdout/bare" }
  $layers = if ($suite -eq 'original') { "$old/verified-layers" } else { "$previous/holdout/layers" }
  python "$base/round4/audit/palm_check.py" @src --suite $suite --bare $neutral --layers $layers --r3-dump "$previous/$suite/r3" --approved-cache "$previous/$suite/metrics" --work "$work/$suite" --out "$base/round4/evidence/palm-$suite"
}
python "$base/round4/audit/palm_distance.py" --approved "$previous/holdout/layers" --r3 "$previous/holdout/r3" --palm "$work/holdout/palm" --out "$base/round4/evidence/palm-holdout/tabletop-3d.json"
```
