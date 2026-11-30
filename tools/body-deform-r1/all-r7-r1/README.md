# all-r7-r1 人体开发候选

> **搁置：不用于健身演示**　此候选及以下验收记录供历史查阅。当前人体使用规则见 [人体使用路由](https://github.com/mhgd3250905/3D-Pose-Hub/blob/codex/body-routing/docs/BODY-ROUTING.md)。

默认方案在非 AF 的 299 个动作上使用各自定稿的 V5 人体、动作解算、手部适配器和裤装静态权重，只在同一个演员上安装原 R6 外观表。AF 继续读取逐文件校验的 `af-dev-r6-r2`。这让正式接入可以先保住定稿的几何和接触，再单独验收新腕部的影响。[开发清单](manifest.json) · [固定划分](qa/validation-split.json)

## 裤装差异来源

旧 V5 和 AF 底座的裤装三角顺序、绑定位和几何法线一致，39,501 个裤装顶点中有 9,887 处基础权重不同。差异已存在于 AF 与 V5 的两份旧模型，R6 继承 AF 底座。R6 这轮腕部构建只改动两块皮肤表面共 2,350 个腕部顶点的权重。现行 r2-v39 的 299 个非 AF 动作中，196 个另用 V5 的 r2 静态裆部补丁，2 个使用专用静态补丁，101 个无静态补丁。默认方案逐动作保留这些旧静态配置，AF 动态裆部层继续只用于 AF。

## 旧渲染器如何安装外观

1. 使用动作归档里的 renderer、recipe、spec、镜头设置、地面、道具和裁切向量。检查原始 GLB 指纹，保留旧 `installV5` 及 `stageAt → __v5r2.setTime → __v5.pose` 的顺序。对只有部分方法的旧版本，沿用其实际归档顺序。
2. 原宿主刚解析完模型、尚未做握持网格替换时调用 `captureV5Topology({meshes: skinned, glb})`。保持原 V5 手型、裆部和 toon 安装。原宿主 toon 准备好之后、动态指节适配器缓存 `toonN` 之前调用 `installV5Appearance({witness, surfaceBytes})`。[外观适配器](runtime/v5-appearance.mjs)
3. 适配器校验 R6 表的压缩及解压指纹、八块原始 mesh 和旧握持切面。它保留物理位置、法线、蒙皮权重和索引对象，沿用旧渲染器的膝部描边回调和 uniforms。R6 的法线表增量应用在 `toonN`，可见 R6 描边和明暗仍须按旧镜头看样。手套或握持的原始替代网格继续用自己的材质和索引。
4. 先生成指定六个同机位静帧。验收使用原裁切、人物比例、toon/fx、相机和道具位置；成片导出仍走原 V5 流程。

从仓库根执行 `python tools/body-deform-r1/all-r7-r1/build-manifest.py` 复核 300 条路由和所有固定文件；运行 `node tools/body-deform-r1/all-r7-r1/qa/verify-v5-appearance.mjs` 检查两套归档 V5 材质、几何属性、原回调与可逆卸载。测试含一次旧裁剪合法子集、一次错序三角拒绝。

调参 180 个、独立验收 120 个。86 个替代手型的原入口、手部资产及逐帧控制已回读，实际候选重放和定稿路由同源证据分别登记。[外观与几何对象校验](qa/native-appearance-contract.json) · [手型输入回执](qa/adapter-source-audit.json)

指定六个试点均在各自的 V5 场景完成同机位静帧。根位置、关节、已归档的动态控制相符，安装前后八个身体网格的几何指纹一致。[静帧复现](qa/V5-PILOT-STILLS.md) · [静帧回执](qa/pilot-render.json) · [逐动作汇总](qa/action-qa-summary.json)

当前 ADB 无已连接设备。手机表现与 R6 的对照以及腕部绝对阈值仍需实测。桌面截图只用于核对画面、场景和被保留的手部网格。

## 局部腕部实验

实验模型把 V5 的基础权重和三个已核对的静态裤装补丁按骨名映射，保留 R6 腕部局部权重。其 102 骨包含 V5 与 R6 两套腕部链，需要单独核对实际替代手形、极端支撑和手机表现。默认方案沿用 V5 的腕部形变。实验版作为下一轮形变候选保留在本分支，验收与默认方案分开记录。[局部腕部实验](experiments/wrist-weight-hybrid/)

13 个调参动作的 55 个姿态中，实验版裤面和 V5 的最大差为 0 mm。桌式 f42 的 309 个右掌根顶点逐点复现 R6。整腕交界仍退化，历史对照的 P95 从 R6 的 30.90 mm 升到 33.92 mm，最大差从 34.78 mm 升到 58.87 mm。[调参回执](experiments/wrist-weight-hybrid/tuning-parity.json) · [桌式腕部回执](experiments/wrist-weight-hybrid/tabletop-wrist.json)
