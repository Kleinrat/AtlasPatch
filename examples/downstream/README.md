# 用 moongfx 局部重绘仓库地图

一辆小车从货架旁驶过时，旧位置要露出原来的地面，新位置要和半透明标记叠加。把小车图块换到另一张图集页时，屏幕则可以保持不变。[Screen](screen.mbt) 为这两类变化分别处理图集和画面。它接收按绘制顺序排列的资源 ID 和整数坐标，返回可以直接交给窗口或图像接收端的矩形及其预乘 RGBA8 像素。

本例用三个公开第三方包和 AtlasPatch 0.8.2 做本地接入。仓库地图、素材和更新序列由本项目编写，没有上游采用或背书数据。

## 复现

需要 MoonBit 1.0.0-rc3、native 编译器、Node.js 和 Python 3.9+。在项目根目录运行。首次联网解析前用 `moon update` 初始化 Mooncakes 索引。已有完整缓存时可以离线执行第二行。

```sh
moon update
python3 examples/downstream/run.py out/downstream --timings
```

[脚本](run.py)每次创建临时工作区，只复制两个消费模块的 MoonBit 源码和清单，默认从 Mooncakes 解析公开的核心包。发布前可加 `--local`，将当前仓库的核心源码复制到同一临时工作区，第三方依赖仍从 Mooncakes 解析。在 JS 和 native 分别执行 `moon check cmd`、`moon test .` 和 `moon run cmd --release`，要求两端帧报告逐字节一致。可以省略 `--timings` 跳过计时。只需原始数据时，也可在本目录直接执行 `moon run cmd --target js --release`。

- `report.json` 保存每帧的图层顺序、源图、补丁、直接绘制的原始像素及图集迁移回执。
- `summary.json` 保存每帧的绘制次数、矩形数、字节数和摘要，并记录实际解析的四个包及其许可。
- `timings.json` 只在指定 `--timings` 时写入，保存两组配对计时的所有样本。

## 接到已有应用

[moon.work](moon.work) 把本模块与 [interop/consumer](../interop/consumer) 一起使用。移到自己的仓库时，保持该相对目录，或在工作区中登记两个模块的新路径。应用从 `example/atlasdamage` 导入 `@damage`，从 `example/atlas-interop` 导入 `@adapter`。依赖清单见 [moon.mod](moon.mod)。无需修改 AtlasPatch 核心或上游仓库。

```moonbit
let ids = @host.multi_page_get_page_ids(repo)
let source = @adapter.capture(repo, ids, assets).unwrap()
let view = @adapter.View::new(source).unwrap()
let screen = @damage.Screen::new(view, 115, 67, block=16).unwrap()
let layers : Array[@damage.Layer] = [
  { id: "floor", x: 0, y: 0 },
  { id: "cart", x: 1, y: 2 },
]
let frame = screen.present(view.revision(), layers).unwrap()
for rect in frame.regions {
  let rgba = screen.read(rect).unwrap()
  println(rgba.length())
}
```

1. `assets` 保存按 ID 索引的未预乘 RGBA8 原图。后续宿主更新用 `capture(..., previous=上次宿主快照)` 读取变化，再用 `view.plan_grid` 按渲染端上次提交的页表规划。先核对 `view.update` 成功且 `committed` 为真。完整示例见 [main.mbt](cmd/main.mbt)。
2. `Screen.present` 用 [TileCache](../interop/consumer/tiles/cache.mbt) 解析当前句柄。按屏幕块比较图层顺序、坐标和图像字节。每个变化块从透明底重画全部相交层，支持同 ID 多次出现、负坐标、遮挡、删除和换序。纯搬页可能重新裁切一次，像素相同时跳过绘制。
3. 每块的 `x, y` 以左上角为原点，`w, h` 按屏幕边界裁剪。下次调用 `present` 前读出 `screen.read(rect)` 并**覆盖**目标区域，每行 `4 × w` B。首次接收端应清零。接收端丢失画面时用 `force_full=true` 重新发送完整画面。`screen.pixels()` 用于整屏检查，会额外复制。
4. `max_present_bytes` 单独限制写入保留画面的矩形字节数。过限、失效 ID、旧版本、设备丢失均保留上次画面，允许重试。失败可能预热内部裁切缓存。图集提交和屏幕刷新分别生效，拒绝画面不会撤销已提交的图集。提交前取消图集迁移则保留原页表。应用应处理 `Err` 分支。
5. 支持整数坐标、原尺寸图片和透明背景。非二次幂图块或超出本实现浮点精确范围的可见图块发生变化时，使用整屏坐标绘制。所有块都变化或分块绘制次数超过整屏时，预算允许就整屏回退。保留画面、图块和每块的图层列表会占用内存。缩放、旋转、外部剪裁和 GPU 同步未覆盖。

## 13 帧回放

地图为 115 × 67，画面分块 16 × 16，每幅源图 8 × 8。程序用 moongfx 直接从原图绘制整屏作对照。Python 再单独按整数透明混合合成原图，只用输出的矩形重建另一份画面，逐字节核对三者。另有 [3 项黑盒测试](screen_test.mbt)，涵盖字节上限、边缘单像素、无效尺寸、重复 ID、极端坐标与非二次幂回退。

| 操作 | 图层数 | 实际绘制次数 | 屏幕写入 B |
| --- | ---: | ---: | ---: |
| 初始化 | 140 | 140 | 30,820 |
| 搬页 / 重放 / 恢复，每次 | 140 | 0 | 0 |
| 小车移动 | 140 | 23 | 2,048 |
| 透明图层换序 | 140 | 12 | 1,024 |
| 重绘复用两次的小车 | 140 | 52 | 5,120 |
| 删除标签并新增告警 | 140 | 45 | 3,492 |
| 隐藏选中框 | 139 | 19 | 2,048 |
| 选中框出现在屏幕边缘 | 140 | 11 | 1,024 |
| 主动重发整屏 | 140 | 140 | 30,820 |
| 清空 / 重放空场景 | 0 | 0 | 30,820 / 0 |

13 帧直接绘制共 1,539 次，局部更新共 442 次。若每帧交付整幅图像需 400,660 B，实际读取并重放的矩形共 107,216 B。整屏对照按画面大小计算。这个口径不包括读回副本、缓存维护、图集迁移或 GPU 传输。

图集另计。删除四个备用资源后，移动一个存量资源，三页缩至两页。暂存 1,023 B 时拒绝，首批复制 256 B 后取消仍能解析原句柄。成功提交时复制 1,024 B、上传 0 B、暂存 1,024 B。重放三项均为 0 B。改色和增删替换各复制 768 B、上传 256 B。设备恢复从 CPU 快照上传 2,048 B。以上均为 CPU 回放的有效矩形。

## 配对计时

[计时程序](cmd/measure.mbt)在图集稳定时比较两个已缓存原图的绘制路径。每批 24 帧，逐帧交替先后顺序。预热两批后保留九批，每帧计时结束再检查像素。计时包含局部更新的句柄核验、分块与保留画面写入。图集迁移、输出读回、JSON 和窗口显示不计时。

一次 arm64 macOS 本地运行使用 moonc 1.0.0-rc3+59b6157b9、Node.js 24.24.0。下表为每批平均每帧用时的中位数，单位为微秒。不同机器和工作负载需重测。

| 场景 | 后端 | 直接绘制 | 保留画面 | 保留画面较快的批次 |
| --- | --- | ---: | ---: | ---: |
| 只移动小车 | JS | 892.1 | 91.7 | 9 / 9 |
| 只移动小车 | native | 611.8 | 53.0 | 9 / 9 |
| 同时替换 135 个地块 | JS | 863.2 | 929.5 | 0 / 9 |
| 同时替换 135 个地块 | native | 603.9 | 636.3 | 0 / 9 |

小车移动时每批从 3,360 次绘制降到 435 次。密集场景每批仍绘制 3,360 次，分块和画面写入增加了时间。长期全屏变化的应用可直接绘制，切回保留画面时先完整刷新一次。

## 依赖来源

[AtlasPatch 0.8.2](https://mooncakes.io/docs/Kleinrat/atlaspatch@0.8.2) 与本项目示例按 [MIT](../../LICENSE) 提供。[mizchi/atlas 0.7.2](https://mooncakes.io/docs/mizchi/atlas@0.7.2)、[moonbitstack/moongfx 0.2.2](https://mooncakes.io/docs/moonbitstack/moongfx@0.2.2)、[moonbitstack/moonimage 0.3.1](https://mooncakes.io/docs/moonbitstack/moonimage@0.3.1) 的模块声明均为 Apache-2.0。运行时由 MoonBit 解析依赖，本目录不附带第三方代码或二进制。
