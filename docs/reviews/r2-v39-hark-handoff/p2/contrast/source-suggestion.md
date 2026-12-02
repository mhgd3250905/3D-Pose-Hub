# 道具颜色候选

same-frame-two-themes.jpg 以 r2-v39 目录指向的已发布视频为底图。先校验文件 SHA-256，再逐帧解码上下拼装的 RGB/alpha 视频。归档 V5 只有人物、道具和阴影合成的一张 RGBA，发布帧模拟只改变能由归档主色和画面位置确认的道具内部像素。边缘混色、遮挡、低透明度阴影和遮罩外像素保持逐字节一致。

真正的渲染候选以冻结配方、渲染器、人体和动作源的归档指纹启动。render-prop-contrast.mjs 在实际场景里定位指定道具，维持原有明暗两段着色比、轮廓及透明度，只覆盖道具的基色和对应阴影色。归档帧、原材质重放和候选材质的路径、SHA-256、像素差与对比度见实渲染测量。

## 源码入口

- h-chair-kickback 的 chair 已有 colour 和 padColour，分别控制椅架和椅面／椅背。
- t-wall-handstand-hold 的 wall.base 和 mat.colour、mat.edgeColour 已受支持。
- triceps-B 的杆架写色可用补丁新增 parallettes.tubeColour，同一架的直管、球状节点和支脚都沿用现有着色参数。
- h-db-supported-calf-raise 保持墙板色，给 props[2] 的原有哑铃加 shaftColour 和 plateColour，让铃片和握杆与实墙分开。握手形、附着位置、转角和铃片几何继续读取原动作。

materials-proposal.json 列出每个动作的颜色值。prop-material-options.preview.patch 只补平行杆和哑铃的三个可选字段，未设置字段时沿用原色。补丁已通过归档工作树的 git apply --check。
