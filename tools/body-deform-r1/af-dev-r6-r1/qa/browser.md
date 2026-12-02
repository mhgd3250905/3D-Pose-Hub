# R6 独立 ZIP 实播验证

正式回执见同目录 `browser-evidence.json`。以 Chrome、Three 0.170.0、RTX 4080 Laptop、640 × 640、原轨 v0 固定机位测试了完整 661 帧、闭合轨 248 帧及 17 次边界跳转、重播和重装，共 926 次绘制。每次读取完整 RGBA，并保存 86 根骨的世界矩阵。每条顺序帧都与另一个独立 Chrome 宿主的同帧比较。

925 次与冻结 R6 的全部像素一致。原轨 f44 在左上角起算的 (122,420) 只有一个像素不同，包内为 RGBA (67,62,78,255)，冻结 R6 为 (85,82,96,255)。两次独立开浏览器重放都复现了各自的像素哈希。每帧均画出 21 次、523,334 个三角，22 根主骨和 64 根辅助骨在两个参考版本上的逐项最大矩阵差均为 0。R5 参考画面在全部 926 次均有可见差异，29 个留存画面的同帧差异为 3,841 至 6,900 像素。

按 draw 回读同一个像素，两个结果先在重叠的 `toon-outline-r2` 描边层分开，再由 `CoachV3r3_3` 表面写出最终值。两边的实际材质绘制顺序有差异。各次 draw 的像素值见回执 `full44PixelChangesByDraw`。

## 重放

在工作树根目录，使用有 Playwright 和 NumPy 的 Python、已安装的 Chrome，以及项目正常安装的 `node_modules/three`。为每次实测选择一个全新的仓库外目录。以下命令顺序运行三个宿主，随后比较。最终 ZIP 含 38 项、4,209,067 字节，SHA-256 为 `5482efbf9161f5c028a7d21ca8546190de071569a596da901a6ca474450ea218`。

```powershell
$qa = 'tools/body-deform-r1/af-dev-r6-r1/qa/verify-browser.py'
$base = 'F:/PoseHub-v3/audit/af-dev-r6-r1-8fe59d66'
python $qa --zip "$base/af-dev-r6-r1.zip" --work "$base/qa-rerun" --out "$base/qa-rerun/report.json"
# 对已解压的两个隔离宿主附加逐 draw 读回，然后将其写进指定回执。
python $qa --work "$base/qa-rerun" --mode zip --trace
python $qa --work "$base/qa-rerun" --mode frozen-r6 --trace
python $qa --work "$base/qa-rerun" --mode compare --out "$base/qa-rerun/report.json"
```

每个宿主运行在单独的本机 HTTP origin。ZIP 宿主从空目录解包、查目录边界与重名、核对清单及 SHA256SUMS 的全部字节。HTTP 只映射该解压目录、复制到独立目录的 Three 对等依赖与测试脚本。Chrome 拒绝其他来源，请求路径和实际字节哈希都进入回执。正式运行实际从包读取 30 项；宿主只提供 Three、GLTFLoader、MeshoptDecoder 和 BufferGeometryUtils。拓扑、辅助骨和 R6 外观均使用包内 Zstandard 解码器。

冻结参照宿主使用源自 `8fe59d66` 的四项 R6 文件及已核验的 R5 包，脚本写明了五个固定指纹。第三个宿主只加载同一 R5 包。显式安装、自动安装和已有 toon 演员单独换材质均通过。回执还记录坏表、错误配轨、越界/重复帧、闭环 247→0、倒拖、释放后调用与同一演员重装的结果。

两个 GLB 均为 glTF 2.0，身体声明 `KHR_mesh_quantization`，发型未声明必需扩展。其 `asset` 元数据未声明版权或许可。宿主 GLTFLoader 来自 Three 对等依赖。Three、Meshoptimizer、Zstandard 及 zstddec 的软件来源和许可在包内 `runtime/vendor/NOTICE.md` 及相邻许可文件。
