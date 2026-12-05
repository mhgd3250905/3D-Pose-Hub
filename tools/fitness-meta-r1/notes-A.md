# fitness-meta-r1 批次 A（qua 线，14 条）

分支 `qua/fitness-meta-r1-A`（基于 `qua/fitness-meta-r1` @0a540fae）。spec / recipe / v3-text 草稿取自 origin/qua/fitness-b2、b4、b5、b6、b7、b8-hark；`h-band-bent-over-row.js` import 的 `h-db-bent-over-row.js`（b8）一起放进来了，`_fb3h-body.mjs` 各分支内容相同。

脚本（共享脚本没改，都是复制出来的）：
- `write_text-A.py`：写 14 条 v3-text（STYLE r3 + §8 + §9 全部重写）
- `write_ai_tags-A.py`：写 14 条 ai-tags（difficulty 与 v3 相同，钉住 textSha256Lf）
- `meta_check-A.py`：meta_check.py 的副本，COVER_AT 换成本批的，输出到 `meta-A.json`
- 语音：`voice_fill.py` 原样使用，产出根 `/workspace/work/meta-r1-out`，pulse 用 `/workspace/work/meta-A-pulse.json`

## 重复检查（开哥 10:43 新规则：同一个动作只留一条）
已对照全库（origin/main + 所有远端分支的 v3-text，共 940 个 blob），比对中英名和动作本身。**本批 14 条都没有与旧动作重复**，不删任何一条。下面几条相近，但动作确实不同，照常做了：
- h-side-plank-reach-through-straight 和 h-side-plank-reach-through（qua b3，前臂侧桥，ai-draft、spec 没通过）：撑地方式不同（直臂 / 前臂）。直臂版是 b3 前臂版的重做，前臂版要不要废掉请定。
- h-band-overhead-pull-apart 和 h-band-pull-apart：一个过头往下拉开到头高，一个胸前水平拉开，方向不同。
- h-band-bent-over-row 和 h-db-bent-over-row：动作路线一样，器械不同（脚踩弹力带 / 双哑铃）。
- h-side-lying-oblique-v-up 和 h-v-up：一个侧卧练腰两侧，一个仰卧。

## 改名（避开术语，新名全库不重名）
- h-tall-kneeling-hip-hinge：跪立髋铰链 → **跪立前倾挺髋** / Tall-Kneeling Hip Drive（「髋铰链」「hinge」都在黑名单里）
- h-squat-to-stand：抓脚深蹲到体前屈往返 → **抓脚尖深蹲到体前屈** / Toe-Grab Squat to Stand
- h-side-lying-neck-lift：侧卧颈侧屈抬头 → **侧卧侧抬头**
- h-side-lying-oblique-v-up：侧卧侧屈 V 字起 → **侧卧 V 字起**

## 需要拍板的点
- h-db-waiter-march 改成计时（每侧 30 s，按举铃的手分侧），和农夫走样板同口径。要不要改回按步数计次？
- h-camel-pose 改成静态保持 30 s（草稿是进出 4 次）。
- h-side-plank-reach-through-straight 的 startingSide 定为 right，指穿手的手臂（撑地的是左手）。
- 封面：h-db-cuban-press 用 158（头顶伸直），备选 108（90/90 转臂）；h-cross-legged-sit-to-stand 用 102（交叉脚深蹲），备选 183（站直）。

## 10:50 追加检查项的处理
- cue 里不写死左右：蝎子摆腿 cue4 改成「一条腿翻完换另一条」
- activeMuscles 和 synergist 里的 core 全部换成 abs
- --dupes：本批句子出现在 ≥4 个动作的为 0（「耸肩」「背挺平」「往后仰」「脚后跟离地」这些已经避开）
- 不需要拍板的说明都挪到 r3.changes 里了
