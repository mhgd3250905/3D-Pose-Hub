# r2-v39 发布前核对清单

Hark 已通过 19 项动作修复，含此前核对的 17 项和本次通过的面拉 VA3、鸽子式 VA3。整片渲染由 Codex-3D-渲染负责，输出目录为 `F:/动作产物/r2-v40-candidates/`。完成渲染验收后交 sk 处理发布。

轨道 SHA-256 取候选规格实际导出的 `timeline` 与 `pose`，递归按键排序后以 UTF-8 紧凑 JSON 计算。配方 SHA-256 取候选 JSON 的原始字节。规格 SHA-256 按 LF 规范化。抽样 V5 轨道另列独立指纹，供复现验收证据。反向平板另附 240 帧实际重放的 V5 根位置和骨骼旋转，以及原配方与头颈校正的锁定入口。

验收时核对本表的候选源与配方。整段成片及新媒体散列由后续完整渲染与打包产生。

| 动作 ID | 本地候选与审核提交 | 改动说明 |
| --- | --- | --- |
| h-kneeling-pushup | `h-kneeling-pushup-visual-r1` @ `ca6ac0cf` | 俯卧撑顶端双肘由约 135° 到 174°，跪撑和低位屈肘沿用原动作。 |
| n-leg-circles | `n-leg-circles-va1` @ `ca6ac0cf` | 按新版髋位与腿长校正工作右腿的圆周脚踝目标，画圈保持直膝。 |
| w-bird-dog | `w-bird-dog-va1` @ `80be3d6c` | 在对侧手脚伸远的保持相位补足右腿伸展，保留支撑相位。 |
| n-straddle-fold | `n-straddle-fold-va1` @ `80be3d6c` | 沿垫面延长两只脚的脚踝目标，双膝伸直，保留鞋跟高度和撑砖手位。 |
| o-chair-knee-extension | `o-chair-knee-extension-va1` @ `80be3d6c` | 校正坐姿右膝伸腿的顶端目标，保留屈曲回程和椅子支撑。 |
| h-band-leg-out | `h-band-leg-out-va1` @ `80be3d6c` | 沿右髋到右踝的原方向延长外落目标，右腿保持伸展，保留脚和弹力带设置。 |
| abs-B | `abs-B-va1` @ `9adb77c1` | 单侧伸腿段右膝约 136.3° 到 177.5°。保留团身、掌撑与左腿屈曲。 |
| erectors-C | `erectors-C-va1` @ `9adb77c1` | 脚踝、踏板和滚轮沿椅架同步下移约 63.4 mm，滚轮向小腿微调。七个实渲帧双膝约 177.5°。 |
| hip-abductors-B | `hip-abductors-B-va1` @ `9adb77c1` | 按各帧实际髋踝距离纠正分腿开合过渡的屈膝，保持绑带和两鞋方向。 |
| n-half-split | `n-half-split-va2` @ `9adb77c1` | 右鞋跟沿垫面前移 46.6 mm。f78–138 保持段右膝约 176.4°，保留支撑膝与双手。 |
| o-seated-ham | `o-seated-ham-va1` @ `9adb77c1` | 前伸右鞋跟在原高度向前延长，拉伸保持约 170–172°，左腿、座位和手位保持。 |
| quadriceps-C | `quadriceps-C-va1` @ `9adb77c1` | 按新版腿长重建绕支撑膝轴的脚踝弧线，滚轮随原逻辑移动。顶端约 177.7°，回程底部保留约 92° 屈膝。 |
| h-wall-straddle | `h-wall-straddle-va1` @ `9adb77c1` | 脚踝沿墙面向外延长，保持垂直墙面的深度与鞋朝向。240 帧双膝约 174.3°。 |
| h-chair-sit-to-stand | `h-chair-sit-to-stand-va1` @ `9adb77c1` | 站起顶端骨盆抬高 70.7 mm。f99–129 双膝约 174.3°，f99 和 f129 的实渲对照可辨站直。坐下与双脚支撑保持。 |
| h-knee-wall-dorsiflexion-native | `h-knee-wall-dorsiflexion-native-va1` @ `9adb77c1` | 墙面沿 z 向前移约 55.56 mm，最大前送时左膝与墙面相距约 0.28 mm。人体轨道保持一致。 |
| erectors-A | `erectors-A-neutral-candidate.json` · 已核验重放 | f0、f78、f180 同机位复核。全 240 帧颈线与躯干约差 0.4°，头颈之外的骨骼姿态与根位置逐帧匹配原轨。 |
| h-good-morning | `h-good-morning-va2` @ `d943238c` | 手指扶耳后、肘尖侧开，10 个实渲取样均未检出手臂与头部穿插。 |

| h-band-face-pull | `h-band-face-pull-va3` @ `e45133c7` | 8 秒两轮。每轮回程 1.20 秒，伸直停 0.67 秒。V5 腕部回程峰值 13.23 mm/帧，低于现行 17.31 mm/帧。 |
| s-pigeon | `s-pigeon-rear-knee-va3` @ `e45133c7` | 取样后膝距垫 0.71 mm，后鞋距垫边至少 9.76 mm。身体和三处支撑前移 36 mm，前膝角度保持。32.6° 机位另有同动作对照。 |

## 逐项指纹

### h-kneeling-pushup

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/h-kneeling-pushup-visual-r1.json`
- 配方 SHA-256 `dece1c6565a4f066453c47cbb69679bbcaf7a6746ea42b68ffaa0a731e46fda3`
- 轨道 SHA-256 `5fb2314b7d968bb056c66484a8e0e595f1c3dfd83d02306d4899d9672659fc00`
- 规格 SHA-256 `343e29f85df821ab2604e3c461a838995ca8a559411f86650d48b44a4ac0fd18`
- 抽样 V5 轨道 SHA-256（20 帧） `ede9996ac871adf64a8d74e98fbd11e3eaf505a47baf4c16e3cba00cb9eec638`

### n-leg-circles

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/n-leg-circles-va1.json`
- 配方 SHA-256 `64d55adce31ef78ec36298b532e6f7f426550d98a532a02dde4d25397fa9e8b9`
- 轨道 SHA-256 `560c6e8554276ff99b7f22cfb3277d7b4872c02d142d5b0866682b703ce5db5b`
- 规格 SHA-256 `10c8e5599dc6365aa51f9362a59d3cd844f89e3d2706852aa9b00abdd993350f`
- 抽样 V5 轨道 SHA-256（7 帧） `2196774eaa7b0ff0ba24ee04129e1fb46f724ed4d18e266073ab5142403407b2`

### w-bird-dog

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/w-bird-dog-va1.json`
- 配方 SHA-256 `c3ecac20b3eea5ea750f722599fc51043060e8d4620372ded8f15f2140e0410e`
- 轨道 SHA-256 `6c5a8591ed7351f7c47b8c45d83afce29f123e89c1318531972c93fdf841c829`
- 规格 SHA-256 `995e12b29728812d7c365bfe87cb2a4f061a5b48908b1048ed453e0812d94316`
- 抽样 V5 轨道 SHA-256（10 帧） `b1214fd1a677f0a1d5e05641d5c233582feeccd705d248a77d2e54588b0e04de`

### n-straddle-fold

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/n-straddle-fold-va1.json`
- 配方 SHA-256 `c9dcda67c7f022a9d5a7c5e9cac7310f6d8be0877bb2a36122fc332f97d96001`
- 轨道 SHA-256 `043e2c96e1c032941c5801a469ee1c938c42421d3760a3235e1c75ac0f158bcb`
- 规格 SHA-256 `35c3fa566a99fc88bbccadd30091e16100fc2a402393850be08ae911e62999d7`
- 抽样 V5 轨道 SHA-256（7 帧） `d89102ff8d6b2a8b17898d2881f233fb6016f176c543109aca16b8eca9b93373`

### o-chair-knee-extension

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/o-chair-knee-extension-va1.json`
- 配方 SHA-256 `50cdd2608f2e3d3ad33e4dfcdbdb4f4870d8c48a3746b4d0a79a5cccef248ce0`
- 轨道 SHA-256 `a88b83e22342ae09bd815aeba93c7da193398acd944c203c37630d9dcba3ea1e`
- 规格 SHA-256 `3734abe19d59046bf65e66d7560c5b2217ce40e9a429a17b3627096b22bd2e20`
- 抽样 V5 轨道 SHA-256（16 帧） `0ab54290a4ddd7abdafb88d8772b16351375e73e8abb9626925b355ba507320d`

### h-band-leg-out

- 候选配方 `catalog/production/legacy-fix-r2/visual-audit-candidates/h-band-leg-out-va1.json`
- 配方 SHA-256 `4ba1414beaeed77526058cacedfb86802338288bb9c34be082bfbda417607eb8`
- 轨道 SHA-256 `c7f3572e4998023c87cb49cc291576b0b2f152ad90460161cac83ef808094754`
- 规格 SHA-256 `b6e87301a86063e05157673930880b779b151fb9ac2db7b3a548bdef0b6b774e`
- 抽样 V5 轨道 SHA-256（8 帧） `133b61cc90b9c9e10cf11755e7eee4579b433810cad5bab85727e0ff256da07a`

### abs-B

- 候选配方 `catalog/production/legacy-fix-r2/visual-audit-candidates/abs-B-va1.json`
- 配方 SHA-256 `cec521a38fc73ce61423dfd84b4f36195db813ae9ceca9e0d0e3aeef9bc9de08`
- 轨道 SHA-256 `3b9ab94b9f9158ae4d04eba0228d779336df0adb16ab17278738bc98ebd5e784`
- 规格 SHA-256 `e8d23dc3d09c39f9c6a1d8414c92523db5a8dddaf4c56aa70b4525abc45809ef`
- 抽样 V5 轨道 SHA-256（7 帧） `d8720f3843401050995eb24bb6e7701195e3a02756d37a3cce4d6f7745481854`

### erectors-C

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/erectors-C-va1.json`
- 配方 SHA-256 `d1f0fb91697f5a85a0493102a6b702d140d61861803300b030b63406fa759b29`
- 轨道 SHA-256 `3ae87ed12169a63ed87f3f0c358a127175eb4ffb61ab85c4332a3f1a5cf328c2`
- 规格 SHA-256 `25f8f07846ad3a483b352f0624aeac2b3794c3b4bb7388bcc53497d22642ba87`
- 抽样 V5 轨道 SHA-256（7 帧） `41b61f503ac5bc8c3a21f600873b355a6c6de518a69981b65a251a2f85fdf81c`

### hip-abductors-B

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/hip-abductors-B-va1.json`
- 配方 SHA-256 `4e9f0d94028458b7dc5bdb08312ed455922eb76d298b911fbfc58c16bb78bf8a`
- 轨道 SHA-256 `7da0257dc18de3c2f03c8476c94590e947e9fea610986912c8e7301b83abf402`
- 规格 SHA-256 `28b68eb2fa37adfdf6ae63551185baf9ec6ba806e8c38882c62b077f54d30f3c`
- 抽样 V5 轨道 SHA-256（13 帧） `e4ef438a8f5e462580f5aae73f6e0d13b05ff99ba5749422aa5c9327d9e9bc95`

### n-half-split

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/n-half-split-va2.json`
- 配方 SHA-256 `8fb6734947759524c9b4d49e7399855c1694e9870c464a28aeebad1ce890616c`
- 轨道 SHA-256 `f7731f3281139c2815a3da05953fdc40c4964008c08f85e1423c7cfb5c199a71`
- 规格 SHA-256 `e0bb0ecf9a330dd9a427958592d5c2d93bf033676832f40592c7351c251ace41`
- 抽样 V5 轨道 SHA-256（9 帧） `1d0083974b7f460500801f6e15036e74ff42d4d120f8bbba4cd31abf8698f78f`

### o-seated-ham

- 候选配方 `catalog/production/legacy-fix-r2/visual-audit-candidates/o-seated-ham-va1.json`
- 配方 SHA-256 `e761cf4fd6e3aef84ef8121a44ca9fc52fd48f9a3bd8114ec45d76ef2fb09de9`
- 轨道 SHA-256 `6f93b6732953a8ea17e3f84f8853623cd4b80e930ac3a17415da45f11de2f369`
- 规格 SHA-256 `981455877429b249bee853ec90c67e9b65f2340991881a9d4420caac689efbbc`
- 抽样 V5 轨道 SHA-256（6 帧） `6856fb762588263527eba6b3e938a3c54878e56cfd376e63aba4460eb22a50d1`

### quadriceps-C

- 候选配方 `catalog/production/legacy-fix-r2/visual-audit-candidates/quadriceps-C-va1.json`
- 配方 SHA-256 `f2267bbad353d0ce8dfef83c9743c670f01ad93207dd4557231fb3b49706659e`
- 轨道 SHA-256 `0e6dc3eb9f04e86ece5b45cb7e3e3c1b01d8574033fb2753e0e1d4b31de0e3d3`
- 规格 SHA-256 `04f8b9f887db736d6c10fce30044d2229c8a69e83b097c45d327ecdd190d97fe`
- 抽样 V5 轨道 SHA-256（7 帧） `79d8c1fc31cd8f93ca150714f1e817ae680bf9e76d1fb2b84e9a429aff2f0a44`

### h-wall-straddle

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/h-wall-straddle-va1.json`
- 配方 SHA-256 `f5d03d2ab126c4c809c466e8e3aeb97636cad4b9c5116dabda6b36d68cef06fa`
- 轨道 SHA-256 `f560b9bedcfe50bf2084ee78ccf9e0c10c06bd2fb6591b8ecd1e3e105941b594`
- 规格 SHA-256 `d622dd78d8ad4f80dc70a8e57af68bb8d00c59edf0468ca0dc5be64b9c940ffe`
- 抽样 V5 轨道 SHA-256（7 帧） `4520500fd4e91e574e580e144a2eda61530000f06145044c9b8e20e769ed6d1d`

### h-chair-sit-to-stand

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/h-chair-sit-to-stand-va1.json`
- 配方 SHA-256 `dfec39aacecd70347f927ca24c4a3fa631e7d5d8960669f146a68aa1d1d475ff`
- 轨道 SHA-256 `cee0b897edf13659b545da82c11eb2a99c114e4e8f6420ee5ef0bcb6685e24e7`
- 规格 SHA-256 `1c5f919e59f62af3e63a59ce36fb4725bd434aef6175b5dff882ad9ea166815e`
- 抽样 V5 轨道 SHA-256（8 帧） `9aa109a7e957567efeaef9ddf4d02e459922b9381e0ce27fd28d747cd04325e6`

### h-knee-wall-dorsiflexion-native

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/h-knee-wall-dorsiflexion-native-va1.json`
- 配方 SHA-256 `5538ccf701947f2e3f9538d3e3e01ffb49b3a481db4eb1f39c246b6ef5a60abb`
- 轨道 SHA-256 `90edc5eccff4cfa1627b3506c98f411ade3ae9e720076824c36c910f678c57f0`
- 规格 SHA-256 `967d113b4b3f0b8d61623ec07bc14e11da43acb6b44cafbad3d78ada450b9901`
- 抽样 V5 轨道 SHA-256（7 帧） `31aebe19e7bf7df9e542c0c104d0b687549eeae855b25b83478de6c7db1aaf02`

### erectors-A

- 附件配方入口 `erectors-A-neutral/erectors-A-neutral-candidate.json`
- 配方 SHA-256 `725e338c45e22b5746cc76ca649cb8d200281c6fcd9888e1fe564cb406c98b0e`
- 原配方 SHA-256 `6198954327658e8cf2c5284e3622e5c1958b2492e5ef70c5f21aa3899c8408e1`
- 240 帧 V5 轨道 SHA-256 `1676f54be85dfb738d6f67fc4e9cf365618e13471f6cf43ba3762d1f3fb21178`
- 复现用原归档母版、配方与所附 `render-neutral-neck.mjs`。使用 `--profiles profiles.json --variant align` 和清单中的固定渲染入口。

### h-good-morning

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/h-good-morning-va2.json`
- 配方 SHA-256 `3a0359fbf0bc0539b2dc05b7c7b61080423415e12ae93d85e745c992f979c82b`
- 轨道 SHA-256 `48023c7756243008f75d81b721a661d8536f8dd2bc4aead65880f122a0f9ecd6`
- 规格 SHA-256 `9356b48ba4f8adaf0bad31fecbdb78046adb9e4c52ef24d74c7aeb1e67920b67`
- 抽样 V5 轨道 SHA-256（10 帧） `41518a120f9df6dc9d797c6c2bf56b6f13739dc2510b27615b98dc0c2c57cfd3`

### h-band-face-pull

- 候选配方 `catalog/production/legacy-fix-r2/visual-audit-candidates/h-band-face-pull-va3.json`
- 配方 SHA-256 `2788c1f43f510ad222fb6b25a1e9635c02724edfdea944c2a1e939f231b59ace`
- 轨道 SHA-256 `5fb7ed8b56b647de4e1c5c91ddacbf811c9a6c532479cdd7f08d91fa5bba8a8d`
- 规格 SHA-256 `7c1386f8103b064f3e4e9a3c8b5e18114b6a9e1281b00284f965ee701c5bb236`
- V5 实渲取样（17 帧）SHA-256 `8c2cc4e1ef30424f165c3635c56572760adf3ba5f8091a6607be1976ba0de8cd`
- 原始渲染归档 `2026-11-23_legacy-fix-r2-final_db7454d`

### s-pigeon

- 候选配方 `catalog/production/remaining219-r1/visual-audit-candidates/s-pigeon-rear-knee-va3.json`
- 配方 SHA-256 `49b9eb4b36977b64a17387d6bacfcdb071feefaf91ea92cd08840d0e48dd1972`
- 轨道 SHA-256 `68bc623fcd3abfb925969b26b1afef8cb7c4c91e8a6f8b8eb50c406a918f8996`
- 规格 SHA-256 `e7bfe1fd3bbf262d8c1867acb53725bc189e694a28f4e29b8914e073ba8d8744`
- V5 实渲取样（6 帧）SHA-256 `a9d61195cc5ff9164084b09276c022ba16473306875366413eb1b22c6c57e81c`
- 原始渲染归档 `2026-11-17_v5r2_40105eb`
