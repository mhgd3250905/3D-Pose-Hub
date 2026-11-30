# Pose-Hub r2-v39 P2 识别问题复核

下表保留以 r2-v39 已发布版本为基线的 12 项抽查证据。Hark 已通过其中 10 项，最终结论见 [第二份通过清单](../release-checklist-02.md) 和 [最终总表](../final-review-summary.md)。

对照图记录同一已发布帧及同一动作姿势的候选。封面替换的对照标出旧帧、新帧和视频内对应时间。本轮交付审核样帧及候选配方或证据，完整成片验收由渲染任务负责。

| 范围 | 动作 | 本轮结论 | 证据 |
| --- | --- | --- | --- |
| 深底道具 | `h-chair-kickback` | 椅面、椅腿和椅背边缘在深底上更清楚，实渲对比度中位数 1.18→2.16。 | [对照](contrast/chair-f60-rendered.jpg) · [回执](contrast/chair-f60-rendered.json) |
| 深底道具 | `triceps-B` | 双杠的横杆与脚架更容易看见，实渲对比度中位数 1.06→1.69。 | [对照](contrast/rail-f60-rendered.jpg) · [回执](contrast/rail-f60-rendered.json) |
| 深底道具 | `t-wall-handstand-hold` | 两帧只提亮墙板与垫面，脚靠墙和双掌撑垫更清楚。墙板对深底 1.02→1.51，垫面 1.02→1.94。 | [对照](contrast/wall-f0-f120-rendered.jpg) · [回执](contrast/wall-f0-f120-rendered.json) |
| 深底道具 | `h-db-supported-calf-raise` | 只调整哑铃颜色，实际哑铃与墙对比度 1.07→2.05。 | [对照](contrast/calf-f180-rendered.jpg) · [回执](contrast/calf-f180-rendered.json) |
| 封面元数据 | `h-bulgarian` | 目录帧号从 6 改为 180。现有封面与缩略图均逐字节匹配 f180，视频和图片沿用现行版本。 | [对照](cover/h-bulgarian-cover-comparison.jpg) · [回执](cover/h-bulgarian-patch-proposal.json) |
| 封面与脚部 | `h-forward-lunge` | 建议用同一机位的 f75 取代 f225，两只鞋分得更开。已生成 640 像素封面和 192 像素缩略图候选。 | [对照](cover/h-forward-lunge-cover-comparison.jpg) · [回执](cover/h-forward-lunge-patch-proposal.json) |
| 封面遮挡 | `t-lsit-open-close` | 建议用 f60 取代 f175。192 像素缩略图仍看得见双手撑地和双脚离地。 | [对照](cover/t-lsit-open-close-cover-comparison.jpg) · [回执](cover/t-lsit-open-close-patch-proposal.json) |
| 离地可见性 | `t-floor-tuck-hold` | 保留现行机位和 f123。f66–180 完全相同，实际最低鞋底约离垫 30 mm。低前斜让双鞋更分开，但垫沿仍掩住离地间隙，其余试角会裁切垫面。 | [对照](foot/t-floor-tuck-hold/same-frame.jpg) · [回执](foot/t-floor-tuck-hold/visual-probe.json) |
| 镜头候选 | `h-band-hip-extension` | 改侧后机位，扶椅、绑带和锚点仍在画面内。f60 两踝投影间距 105.75→133.78 像素。 | [对照](foot/h-band-hip-extension/same-frame.jpg) · [回执](foot/h-band-hip-extension/candidate-recipe-proof.json) |
| 镜头候选 | `hip-flexors-B` | 扶墙手掌和抬起的鞋尖可同框看清。f0 双鞋部分重叠，抬起的关键相位可分辨。 | [对照](foot/hip-flexors-B/same-frame.jpg) · [回执](foot/hip-flexors-B/candidate-recipe-proof.json) |
| 可选机位 | `h-db-split-squat` | 换到后脚近侧，后脚尖落点更清楚。f60 原后脚鞋底已与地面接触，候选仅调整机位，画面方向会换侧。 | [对照](foot/h-db-split-squat/same-frame.jpg) · [回执](foot/h-db-split-squat/candidate-recipe-proof.json) |
| 镜头候选 | `t-wall-leg-arc-swing` | 新机位收进整面墙，双掌仍可见。f65 髋到踝的投影长度 119→219 像素，改善被缩短的一侧。对侧 f43 从 316 降至 249 像素，仍可分辨。 | [对照](foot/t-wall-leg-arc-swing/same-frame.jpg) · [回执](foot/t-wall-leg-arc-swing/candidate-recipe-proof.json) |

道具采用 4 个动作、5 个原生 V5 取样帧。深底和浅底使用相同画幅，需改色的材质单独定位。真实渲染证据见 [深浅底实渲图集](contrast/same-frame-two-themes-rendered.jpg)，倒立 f120 的干净重放见 [复跑记录](contrast/wall-f120-clean-verify.json)。

道具源码候选见 [规格和配方索引](contrast/source-candidates/index.json)。按各动作的历史模型、材质和动作指纹复现。平行杆和哑铃的三个颜色选项随 [审阅补丁](contrast/prop-material-options.preview.patch) 交审核，椅子、墙板和垫面使用现有颜色字段。

封面提案附目录基准 SHA-256、原帧号检查及候选 WebP 指纹。候选文件路径以本机核验目录为起点，复现时从原始母帧按既有裁切和编码生成，再按提案核对字节。

镜头候选的对照保留原动作姿势和道具状态。墙边摆腿的源码由历史配方绑定，工作树缺少该动作时，从 [源指纹](scope.json) 中的编写及渲染提交取用对应规格。

镜头的合并核验见 [逐项对照回执](foot/foot-camera-handoff.json)。地面团身支撑 f65、f123 的原机位重放与归档一致。f0 重放和归档相差 324 个像素，因此 f0 仅供取景参考，保留现行机位。
