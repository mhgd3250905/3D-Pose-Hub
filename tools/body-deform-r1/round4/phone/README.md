# Redmi 真机测量

测试设备为 REDMI Turbo 5 Max，Android 17、MT6991、Mali-G925-Immortalis MC12、Chrome 158.0.8127.44。USB 反向映射把手机的回环地址接到主机预览服务，Chrome 直接运行 AF 播放页。画布固定 640 × 640，保留人物、头发、描边及同一台相机，源轨 661 帧、120 Hz。以下采集均在前台浏览器执行，录屏另跑一遍。

## 指标

- **实际呈现间隔**用 Android 内置 Perfetto 的 `android.surfaceflinger.frametimeline` 采集。先播放一轮，再记录 12.5 秒循环播放。筛选 Chrome 内容图层，将其未丢弃的缓冲区通过 `display_frame_token` 关联到 SurfaceFlinger 的实际显示帧，对相邻显示完成时刻 `ts+dur` 求差。P50、P95 采用最近秩。验收按未舍入的 P95 ≤33 ms。16.7、33.3 ms 等数值会受屏幕垂直刷新周期影响。[FrameTimeline 数据源](https://perfetto.dev/docs/data-sources/frametimeline) · [Perfetto 源码与许可证](https://github.com/google/perfetto)
- **网页帧耗**在同机 Chrome 的独立测试标签测量。预热一整轮，顺序播放三轮，按真实时间从 AF 源轨选帧。分别记录开始绘制的间隔、浏览器给出的动画回调时间戳和从应用姿势到 WebGL 提交的墙钟时间，跳过循环边界。两层原裤装修形计时来自各自的实际更新回调。[Chrome Android 远程调试](https://developer.chrome.com/docs/devtools/remote-debugging/)
- **内存**按测试标签的独立渲染进程统计。用该页专属 User Timing 标记核对 PID，在测量前清理上次加载的临时 JS 对象，记录加载后 PSS；三轮后立即采集播放后 PSS 和 V8 堆，再单独回收、等待一秒，记录保留 PSS。PSS 单位是 KiB，汇总换算为 MiB。Chrome 主进程、共享 GPU 进程、系统合成器各有独立开销。帧耗窗口内不强制 GC。[Android 内存统计](https://developer.android.com/tools/dumpsys#meminfo)
- **录屏**用 Android 内置 `screenrecord` 另录 12 秒循环播放，避开起始的 0.4 秒，制成 10 秒、30 fps 的 H.264 MP4 供回看。帧耗表使用上一项系统时间线的时刻。[ADB 屏幕录制](https://developer.android.com/tools/adb#screenrecord)

## 复现

主机使用 Python、websocket-client、Perfetto Python API（本次 0.59.1）、ADB。录屏额外用 FFmpeg。启动仓库的本地服务，将手机 18964 端口反向映射到主机 8964，另为 Chrome 调试端口申请空闲的本机端口。仅在 Chrome 打开本次预览地址。

```powershell
python tools/body-deform-r1/serve.py --port 8964
# 以下在另一个终端运行，$serial 为 adb devices 中选定的测试手机。
adb -s $serial reverse tcp:18964 tcp:8964
adb -s $serial shell am start -a android.intent.action.VIEW -d http://127.0.0.1:18964/af-player.html -p com.android.chrome
$cdp = (adb -s $serial forward tcp:0 localabstract:chrome_devtools_remote).Trim()
$phone = 'tools/body-deform-r1/round4/phone'
$usb = @('--serial',$serial,'--cdp-port',$cdp,'--page','http://127.0.0.1:18964/af-player.html')
python "$phone/measure.py" @usb --modes layers r3 baked --out "$env:TEMP/posehub-frame-ms.json"
python "$phone/present.py" @usb --modes layers r3 baked --out "$env:TEMP/posehub-present-ms.json"
python "$phone/record.py" @usb --mode baked --out "$env:TEMP/posehub-af-10s.mp4"
adb -s $serial forward --remove "tcp:$cdp"
adb -s $serial reverse --remove tcp:18964
```
