# 帧耗与包体口径

桌面 Chrome 通过 CDP 设为 1×、4×、6× CPU 降速。4× 与 6× 用于给 Redmi 档做预算估算，属于相对这台电脑的负载区间。宿主为 i9-13900HX、RTX 4080 Laptop；手机 GPU、散热、内存带宽和 Android WebView 合成均需另测。浏览器和 GPU 字符串随结果保存。[Chrome 移动设备模拟](https://developer.chrome.com/docs/devtools/device-mode/) · [CPU 模拟的适用范围](https://developer.chrome.com/blog/devtools-grounded-real-world/)

每种模型先预热 32 帧。腕驱动在原轨上连续跑七遍，每遍对 661 个输入帧单独累加驱动耗时再除以 661。其余两遍按每次绘制处理约两个 120 Hz 原轨帧，顺序覆盖 0–660，共 331 次 640×640 绘制。第一遍记录写入骨姿、驱动和 Three.js 提交绘制的墙钟时间，其中定稿两层裤装修形使用层自身的计时器。第二遍在每次绘制后回读一个像素，包含桌面 GPU 执行、同步等待和读回开销。以上只针对人物、发型与描边；原片特效、媒体编码和 Flutter 界面均未计入。此测试按最快速度遍历轨道，P50/P95 是每帧工作耗时分位数。

`payload.py` 单独核算两种接入方式。已有同款 V5 场景时，从候选的 GLB、驱动、规则和描边数据中扣除被替换的原 GLB。若视频 SDK 从零打入离线三维演示，则额外计入同一型号的固定 Three.js、GLTFLoader、Meshopt、控件、参考页、定稿外观、发型及 AF 原轨。每个文件均按实际字节计，另测 ZIP Deflate 9 级，不包括 APK/AAB 签名、资源对齐、原有视频、其他 299 套动作或商店差分包。表中的“完整演示”是一款模型与一条轨道的打包口径。[逐文件包体](bundle.json)

在仓库根目录启动 `python tools/body-deform-r1/serve.py --port 8964`，再在另一个终端执行：

```powershell
$round = 'tools/body-deform-r1/round3'
python "$round/benchmark.py" --modes layers r2 --out "$env:TEMP/posehub-r2-bench.json"
python "$round/benchmark.py" --modes r3 --out "$env:TEMP/posehub-r3-bench.json"
python "$round/payload.py" --out "$env:TEMP/posehub-offline-payload.json"
```
