# 训练动作校对

**第一轮审核与优化已走完，尚未最终验收。** [阶段记录](../../docs/version-ledger.md)中的“已修复”仅表示本轮选用该修订。下一轮从 93 项换模复核和 8 项口令核对接续，另存结果。选版、复核清单和证据位置见[2026-12-15 第一轮审核快照](../../docs/production-snapshots/training-motion-audit-20261215-r1/README.md)。

在带有 V6 R3 源资产、项目依赖及本地渲染配置的 Pose Hub 工作树根目录执行。准备独立的 QA 目录，保留排期时的 `动作来源.json` 和 `逐项审核.csv`。每项从来源表核对原始配方、规格和动作说明。修改时单独增加规格和配方，登记 LF 归一化 SHA-256，保留原版。

## 审核范围

只处理训练和拉伸。按动作本身和示范说明判断，分类只能辅助筛选。原始清单第 593 项六步慢练标成了稳定性训练，实际是 Breaking 舞步。保留来源表的编号，进度表标记跳过，不计入分母、实测和人体对照。Toprock、Breaking 旋转和定格舞姿也不在本轮范围。瑜伽舞王式属于平衡训练，单独的力量和支撑练习可保留。

## 单个动作的流程

以下示例使用 PowerShell。将 `$qa` 设为 QA 目录的绝对路径，`$id` 设为动作编号，`$candidate` 设为候选配方的仓库相对路径。保留原动作时只测原配方。

```powershell
$env:APP_PORT = '18962'
$env:APP_URL = 'http://127.0.0.1:18962'
$env:MODEL = 'auto'
$env:DENSE = '1'
$source = Get-Content -LiteralPath "$qa/动作来源.json" -Raw -Encoding utf8 | ConvertFrom-Json -AsHashtable
$original = $source.actions[$id].recipe
node tools/motion-review/measure.mjs "$qa/dense" $original $candidate
```

测量器按配方帧率计算完整周期和循环终点，跳过场景绘制。默认使用 V6 R3，依赖原版握持适配器的动作使用 V5。先核对动作方向、幅度、时序、支撑点、反关节及器材位置。采样点只能覆盖局部，需要确认贴垫、穿模等情况时再检查相应网格。

前臂平板组的左右转髋、交替点膝和前后摆原版只用 V5 指控播放固定的摊掌。复测这三项时将上面的 `$env:MODEL` 改为 `'v6'`，新旧都用 R3 原生手掌。四项平板的最终候选均为 `motion-review-r2` 中的 r3，保留 r2 的骨骼轨迹，只移动垫子。平行杆深幅俯卧撑用 `motion-review-r4` 的 `chest-B-lfx9`。哑铃平板拖拽用 `motion-review-r2` 的 `h-db-plank-drag-r3`，支撑侧单独播放五指，右手使用固定拳形及自带的哑铃。旧版配方省略的指控播放器只在校对时按哈希补齐。校对拳形接触时只计算有三角面引用的顶点，剔除已被替换的旧手指。具体采用哪一版以各动作审核记录的 `recipe` 为准。

对需要全周期表面最低点的 V6 动作，分别处理原版和修订版。把 `$file` 设为对应的测量文件名（包含 `-v6.json`）。先建立 `surface` 子目录。

```powershell
node tools/motion-review/surface.mjs "$qa/dense/$file" --all "$qa/surface/$file"
```

沙发拉伸还要检查脚背是否落在凳面范围内，以及手指与腰胯的间隙。分别在原版和候选版的 `$file` 上运行以下命令。

```powershell
$seat = $file.Replace('-v6.json','-seat.json')
node tools/motion-review/couch-contacts.mjs "$qa/dense/$file" "$qa/surface/$seat"
```

保加利亚分腿蹲、扶椅后踢和椅子上步检查实际椅面、立柱和靠背横板。扶椅脚底内翻、勾绷脚、单腿髋飞机、提胯和浅蹲检查双手与椅背，侧放的椅子按局部宽度、深度计算。分别传入原版和候选版的测量文件。记录每帧两侧最近顶点以及与椅子各长方体的距离，单位为毫米。沿各轴计算间隔，取最大值。负值代表顶点穿入，角落的数值不能当作欧氏距离。

```powershell
node tools/motion-review/chair-support.mjs "$qa/dense/$file" "$qa/surface/$($file.Replace('-v6.json','-chair.json'))"
```

扶椅弓步使用的是倾斜的办公椅靠背。按原版与修订版分别检查掌面、手腕和前臂相对靠背的位置，同时检查有限顶面上的三角面间隙。

```powershell
node tools/motion-review/office-chair.mjs "$qa/dense/$file" "$qa/surface/$($file.Replace('-v6.json','-office.json'))"
```

弹力带站姿高抬膝由校验器调用 `high-knee-band.mjs`。按现行口令检查两个鞋背上的带子、两脚之间的连接段和抬起的鞋是否越过墙边。测量几何间距和带长变化，未模拟鞋底受压部分或材料弹力。

康式深蹲、蹲姿抓脚起身分别检查两版的大腿与腹部是否相交。侧弓步转体举臂、单腿坐椅站起、开合蹲跳、内收肌拉伸、侧弓步保持、宽蹲肘推膝和宽蹲提踵检查修订版。逐帧还原 V6 网格，相同姿势复用结果。只测试三个顶点均属于大腿或躯干的三角面，排除髋部相连的过渡区域。结果不代表已检查全身穿模。

```powershell
node tools/motion-review/thigh-clearance.mjs "$qa/dense/$file" "$qa/surface/$($file.Replace('-v6.json','-thigh.json'))"
```

靠墙静蹲、背靠墙举臂下滑蹲及靠墙勾脚尖检查背、髋和墙面的间距。抵墙分腿蹲结合后脚朝向和脚踝位置检查最近点。膝碰墙检查膝、脚尖和墙面的间距。原版与修改版分别运行。

```powershell
node tools/motion-review/wall-gap.mjs "$qa/dense/$file"
```

树式先核对两版均为 8 秒静止，再以 V6 网格检查鞋底和小腿接触、膝盖下方留空、骨盆投影与支撑范围。投影只用于检查姿势，不能代替受力测量。

```powershell
node tools/motion-review/tree-contact.mjs "$qa/dense/h-tree-pose-v6.json" "$qa/dense/h-tree-pose-r2-v6.json"
```

毛巾静力弯举校验自动调用 `towel-sole.mjs`，按 V5 鞋底与毛巾卷的几何间距检查接触，不模拟布料形变。屈膝顶墙静撑校验自动调用 `hip-press-contact.mjs`，检查左膝到墙面的距离、手掌贴胯以及双手与大腿的穿插。

后撤弓步转体用胸部坐标测双掌横向间距。正值表示左右手在该方向上仍有空隙。此数值不能当作两个曲面间的最短距离。

```powershell
node tools/motion-review/palm-gap.mjs "$qa/dense/$file" "$qa/surface/$($file.Replace('-v6.json','-palms.json'))"
```

站姿单腿搭腿蹲在校验时由 `figure4-contact.mjs` 自动抽测鞋面和支撑腿。将左脚踝投影到右大腿中轴，从投影点沿朝向脚踝的方向计算间隔。负值表示穿插。该测量只涵盖膝上接触区。

台阶单腿提踵沿用 V5 的握扶手配方。保留原版时核验脚跟最低与最高处、踏面上的前掌支点以及手和扶手的相对位置。最后一个参数为采样步长，取 1。

```powershell
node tools/full-body-gaps-r3/isolated/contacts.mjs catalog/production/full-body-gaps-r3/recipes/h-stair-single-leg-full-range-calf-raise.json "$qa/stair119-r2.json" 1
```

抓脚深蹲到体前屈往返采用原配方固定的 V5 手指轨迹，保留抓鞋的手型。另用 V6 检测换模后躯干与大腿是否相交，V6 的结果不能证明抓鞋的手指接触。重新测量时通过环境变量 `MODEL` 分别选择 `v5` 和 `v6`，完成后恢复 `auto`。

弹力带四足直腿后踢（`glute-max-B`）和坐姿弹力带脚向外摆（`h-band-hip-ir`）分别测量原版和修订版。后者一端固定在椅腿，另一端随右脚转动。检查带端截面边缘与腿部的间隙，同时检查轴线和八条纵边有无穿过腿部。端面为平面，轴线距离减半径不等于平端的实际间隙。

```powershell
node tools/motion-review/band-clearance.mjs "$qa/dense/$file" "$qa/surface/$($file.Replace('-v6.json','-band.json'))"
```

坐椅动作按坐垫长宽限定臀腿测量范围。单腿坐椅站起在直立时臀部可能完全位于椅面前方，这时椅面间距记为空。另从手部网格各顶点沿竖直方向检查与大腿的间距。双手垂在椅子两侧时，射线没有打到大腿，记录为空。

```powershell
node tools/motion-review/seat-contacts.mjs "$qa/dense/$file" "$qa/surface/$($file.Replace('-v6.json','-seat.json'))"
```

有 `v5r2.head` 时，在转到 R3 骨架之前应用头部轨迹。R3 使用原生手掌。跪撑抬掌根（`h-quadruped-palm-lift`）和坐姿毛巾套脚静力划船（`h-towel-isometric-row`）用 V5 的 `v5r2.hands` 扩展测量和出图。抬掌根检查掌根、指根与指尖。毛巾划船的旧配方缺少播放器记录，因此本地校对固定使用 `tools/fitness-r14-qua/v5/v5r2-ext.js`，修订版显式登记同一份扩展。毛巾两端检查是否落在握拳范围内，换模后仍需复查逐指接触。原动画长 6 秒，修订版为满足完整 6 秒保持延长到 8 秒。进度表的帧数统计原版，具体时长见动作对照。

持铃动作按原配方区分挂接方式。V5 固定拳会移除重复的哑铃道具，改查左右手接缝和可见标志。双手独立握持检查两组手指接触和各自的握杆方向。单腿硬拉保留右手握杆和左手独立手指轨道。壶铃高脚杯深蹲沿用 lfx3 的双手捧铃和 `tools/flare2-moves-r3/v5/v5r2-ext.js`。V6 相扑深蹲检查双掌从下面托住同一片配重。

深蹲弯举还需运行以下检查。它逐帧还原 V5 腿部网格，用配重片内接圆柱确认穿入，用覆盖哑铃的外接球计算间距下界。只记录几何数据，不出图。

```powershell
foreach ($name in 'h-db-squat-curl','h-db-squat-curl-r4') {
    node tools/motion-review/curl-clearance.mjs "$qa/dense/$name-v5.json" "$qa/surface/$name-bell.json"
}
```

平板交替前伸、俯卧撑接交替触肩和打字机俯卧撑复测时也设 `$env:MODEL = 'v6'`。前伸和打字机使用 R3 原生手掌，触肩保留原来的头部控制。触肩采用 `motion-review-r2` 内的 r3。除手掌与对侧肩头的距离，还要用 `tap-shoulder.mjs` 核对整段抬手和放手时的前臂与胸部间隙。直臂平板横向行走每边从 3 步改为 5 步，程序分别核对原版 180 帧和修订版 300 帧，反向迈步按动作阶段对齐原版第 98 帧和修订版第 158 帧。

平板交替触肩、宽距高位平板后踢腿、直臂侧桥换边和两种直臂肩胛俯卧撑均显式使用 `$env:MODEL = 'v6'`。后踢腿与侧桥的原动作带旧版五指数据，自动模式会选到 V5。侧桥以 `motion-review-r2` 内的 r3 为准，初稿 r2 在转身时两鞋相穿。运行该项验收会调用 `side-switch.mjs`，核对双鞋横向间隙和支撑掌、双鞋相对垫边的位置。

吊环俯卧撑加前伸用 `$env:MODEL = 'v5'` 和原版双拳。复核下放及推肩阶段的握点、环管、前臂和肩胛。候选的 `ringArmGapMm` 使用可见手臂网格到环框、吊带检测线段的距离，按场景的碰撞半径计算，超过 60 毫米按 60 毫米记录。画面显示近身的吊环和吊带下段，顶部锚点在画面外。

熊式悬膝鸟狗和熊式俯卧撑带有旧版手指轨道，复测时显式指定 `$env:MODEL = 'v6'`。保留原规格中的手型数据和头部控制，R3 使用自身手掌。熊式支撑 `h-bear-plank-r5.js` 中的 `bearAt` 和 `bearMotion` 由后坐、交替触肩和折刀往返复用。检查共用代码时，四项一起核对前脚掌和膝部。

跪姿多方向腕部摇摆采用 `motion-review-r3` 中的 `forearms-A-lfx4`。指尖朝外时需要的支撑宽度约 69 厘米，垫宽由 61 厘米改为 80 厘米。初稿缺少 `scapulaShift`，手背落地时仍悬空约 8 毫米。按原口令将每种手位从一次改成四次，时长从 8 秒改为 32 秒。用 R3 对照原版 241 个姿势和修订版 961 个姿势（均含终点），按手位匹配四对图片。长时间轴在浏览器内逐帧复制，避免重复传输整份规格。复查时仍需逐帧测量可见网格，特别是左右手轮流离垫期间。

第 249 至 258 项用 R3 复测，运行测量和表面检查前显式设置 `$env:MODEL = 'v6'`。交替前伸保留旧版头部和手指轨道，R3 使用自己的手掌。鸟狗卷腹在左右收拢时检查肘膝表面沿靠近方向的间距，也检查膝盖是否穿垫。肩部触碰和肘膝间距共用 `mesh-gap.mjs` 的投射算法。

猫牛式使用 `motion-review-r3/recipes/h-catcow-quad.json` 指向的 r5，逐帧检查骨盆、分段脊柱、肩胛位移和低头抬头的连续性。单臂开胸使用 `motion-review-r2/recipes/h-quadruped-open.json` 指向的 r4，检查胸椎转动、头部跟随和支撑手是否固定。青蛙式拉伸 r5 沿用青蛙式摇摆 r2 的支撑方式，保留原来朝向正 Z 轴的姿势，缩短后坐行程并延长停留。

穿针和熊爬穿腿另用以下命令检查每一帧的可见网格。前者检查手臂与头部，后者检查两腿之间的穿插和前脚掌支点。网格按主要蒙皮骨分组，腿部排除髋关节周围 13 厘米内连成一片的裤料。这里只检查几何位置，无法判断实际受力。

```powershell
node tools/motion-review/limb-intersections.mjs "$qa/dense/h-kneeling-thread-needle-r3-v6.json"
node tools/motion-review/limb-intersections.mjs "$qa/dense/obliques-A-lfx2-v6.json"
```

第 259 至 268 项均使用 V6 R3。鸟狗式保留两次左手和右腿伸展。桌面式高位检查髋膝高度和肩胛回收，低位髋关节离地约 18 厘米。地面团身支撑采用 `motion-review-r2` 的 r3，左、右脚都要在臀部之后离地。后撑肩部滑行采用 `motion-review-r4` 的 r5，按 `tools/thomas-sup/standards/t-seated-shoulder-ext-slide.md` 核对末端肩后伸和坐姿接触。此前的调整稿保留作比较。分腿支撑、三种 L 撑和 V 撑共用 `_floor-support-r3.mjs`，用固定掌位反算骨盆和下沉后的肩位。静态支撑只取一组对照。

对第 261 至 267 项，在新规格完成测量后、执行 `validate.py` 前运行下列检查。按主要蒙皮骨筛选大腿、躯干和手臂的三角面，分别检查穿插。结果绑定到测量文件的 SHA-256，包含循环终点。脚本保护已有结果，复核同一份记录可直接重跑校验。

```powershell
$stems = 't-floor-tuck-hold-r3','t-lsit-open-close-lfx2','t-lsit-tuck-lfx2','t-lsit-wide-lfx2','t-seated-shoulder-ext-slide-r5','t-straddle-hold-r11','t-vsit-lfx2'
foreach ($stem in $stems) {
    foreach ($part in 'trunk','arms') {
        node tools/motion-review/thigh-clearance.mjs "$qa/dense/$stem-v6.json" "$qa/$stem-$part-check.json" $part
    }
}
node tools/motion-review/copenhagen-contact.mjs "$qa/dense/adductors-B-gc1-et2-v6.json"
```

屈膝哥本哈根侧撑在 8 秒内抬髋两次。每次高位停 1.8 秒，放下由 0.3 秒延长到 0.9 秒。除前臂和膝盖高度外，单独检查凳面范围内的膝部顶点、下侧腿和支架的间距，以及右手和腰部的间距。第三组图从背侧查看脚踝。皮肤表面和道具只检查几何接触，无法推断真实受力。

在 `validate.py` 的 `CASES` 里逐项登记动作、候选规格和该动作的判断规则，按需加载表面数据。修订动作取同一时刻，保留动作选起始和动作中两个时刻。在 `stills.mjs` 里按关节可见性选择机位。每组共用相机，只绘制入选姿势。测量和出图均使用临时本地服务，串行执行，退出时释放浏览器及端口。

```powershell
python -B -X utf8 tools/motion-review/validate.py --root $qa $id
node tools/motion-review/stills.mjs $qa stills $id
python -B -X utf8 tools/motion-review/report.py --root $qa
node tools/motion-review/check-page.mjs $qa
node drill-anim/verify.mjs
python -B drill-anim/test_portability.py
```

打开 `人体对照总览.html` 看同机位人体图，打开 `动作对照.html` 查看帧号、测量值和限制。检查整个人体、器材、手脚是否可见。报告与 `审核进度.csv` 可重建，移动时一并保留 `stills`。测量和图片拒绝覆盖已有文件，变更规格或重选机位时请使用单独的输出目录并保留旧记录。对照图和数值只记录本地校对结果，不更新生产指针或发布资格。

在总览勾选“只看还需复核”，或用 `人体对照总览.html#watch` 直接打开筛选结果。把换模后要重测的接触问题登记在 `report.py` 的 `MODEL_RECHECK`，把口令与演示的差异登记在 `CUE_RECHECK`。总览、详情和进度表共用这两份记录。若起始和保持都需要展示，在同一动作的 `panels` 里按时刻追加成对的修改前后姿势。默认所有时刻共用相机。抬掌根另补一组指根特写，每组内的前后机位和比例一致。

### 踩毛巾静力硬拉

`h-towel-isometric-deadlift-r2` 的 6 秒循环包括俯身抓巾、拉紧保持、松手站起。审核配方分别固定 V5 逐指播放器和 `tools/motion-review/towel-release-r1.mjs` 的指纹。每半边毛巾用三段等长折线表示，握紧时连接手上的抓点，放松时弯向脚外侧。这里只检查几何关系，不做布料物理模拟。

正式导出或换模时，在九条带段加入场景后调用 `installTowel()`，每帧手骨更新后、绘制前以秒数调用返回的函数。场景重建后需要重新绑定带段。仅加载静态道具配置会让毛巾跟着手升高。用第 0、45、90 帧检查地面、握持和绷直，再验证整段长度与首尾连续性。当前接入范围仅为本地校对工具。
