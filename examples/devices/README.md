# 在不同设备上对比 WebGL 2 图集更新

同一份离线 HTML 可以在多台设备上打开。每台设备单独比较允许复制和禁用复制两种策略。沿用[星港货栈](../webgl/migration.md)的 64 件程序图标、MoonBit 规划器、事务式纹理库和 WebGL 2 渲染器。两侧的起始图集、清仓预算、目标物理页、绘制顺序和校验工作相同。

## 运行和导出

从完整源码根目录运行，构建和独立复核只需 Python 3.9+。默认使用仓库中的 `cli/engine.mjs`。要测试自己修改过的 MoonBit 代码，请先运行 `sh scripts/build.sh`。

```sh
python3 examples/devices/build.py
```

1. 将同一份 `out/AtlasPatch-Devices.html` 复制到要测试的设备上。使用支持 WebGL 2 和 Web Crypto 的浏览器打开。浏览器限制本地文件时，可在该设备上运行 `python3 -m http.server 8080 --bind 127.0.0.1 --directory out`，访问[本机测试页](http://127.0.0.1:8080/AtlasPatch-Devices.html)。
2. 保持前台，停止其他性能测试。先选“2 对”快检，再按需要选每批 20 对或 100 对，点击“开始配对”。测试共三个场景，各两批，每批预热一对。两侧轮换先后，下一批反转首对顺序。
3. 点击“导出 JSON”。每次保留完整文件，另记设备、浏览器运行方式、供电及测试条件。页面不发送遥测，不收集设备序列号或账户信息。报告含浏览器名称和主版本，以及浏览器可见的显卡厂商与渲染器名称，分享前可检查。
4. 回到构建这份 HTML 的源码目录，按[独立复核说明](verification.md)验证报告。若有多个文件，按相同参数分别采集，再一起传给 `verify.py`。

```sh
python3 -B examples/devices/test_verify.py
python3 -B examples/devices/verify.py report.json
```

若有独立保存的可信摘要，每份报告按输入顺序追加一次 `--sha256 DIGEST`。复核程序会重绘图标和最终画面，核对实际字节、运行顺序、样本完整性、耗时分解及逐批统计。换浏览器、开启软件渲染或复制一个报告都不能证明有第二台实体设备。请按设备单列结果，保留软件渲染或后端不明的记录。`software: false` 仅表明浏览器提供了渲染器名称且未命中已知软件渲染名称。

## 自动化和短自测

支持 Node.js 22+ 和独立 Chrome for Testing。将首行路径换为本机可执行文件。脚本通过私有调试管道打开本地 HTML，使用临时配置目录。macOS 指定 ANGLE Metal，其他系统使用浏览器默认后端，以导出的 `device` 为准。请将无头模式和普通浏览器结果分开。

```sh
CHROME="/path/to/Google Chrome for Testing"
node examples/devices/run.mjs "$CHROME" out/AtlasPatch-Devices.html 1 1 0 > smoke.json
python3 -B examples/devices/verify.py smoke.json
node examples/devices/run.mjs "$CHROME" out/AtlasPatch-Devices.html 2 20 1 > report.json
python3 -B examples/devices/verify.py report.json
```

后三个数字依次为每场景批数（1–10）、每批正式配对数（1–200）、每批预热配对数（0–10）。默认 2、20、1。短自测应得到三对完整样本，预期字节见下表。也可以在该页浏览器控制台执行 `await window.runAtlasPairs({batches:2,pairs:20,warmup:1})`。页面进入后台、读回不符、上下文丢失或计时器无法区分起止时刻时会停测。`ok: false` 的报告保留失败位置和已经完成的配对，仅用于排查。命令行遇到失败返回非零退出码。

## 计量范围

每侧先独立载入起始图集并完成图页读回。初始载入、脚本装载、CPU 参照画面生成、释放纹理库和预热均在正式计时之外。每侧的 `totalMs` 包含以下连续四段，使用浏览器 `performance.now()` 墙钟时间。

| 字段 | 包含的工作 |
| --- | --- |
| `planMs` | 清仓场景调用 MoonBit `reclaim_json` 并生成目标图页。重放直接提交既有目标。两侧均执行输入快照、布局验证、逐件 SHA-256 及 MoonBit `migration_json` |
| `transferMs` | 分配暂存纹理、执行复制和上传、整页同步读回并逐字节验证、提交 |
| `drawMs` | 绘制 32 个图标，同步读回 960 × 480 的最终帧缓冲 |
| `verifyMs` | 对照真实 API 调用、与原图重绘的 CPU 画面逐字节比较，计算两张目标图页和最终画面的摘要 |

图页为 32 × 32 RGBA8。清仓最多搬动两件，保留物理页 309 与 412。每次更新上限 262,144 B、32 次调用，均可在一次 `advance()` 中完成。表内各数值为字节，依据真实 `copyTexSubImage2D`、`texSubImage2D` 和 `texStorage2D` 调用的矩形范围核对。

| 场景 | 允许复制时的复制 / 上传 | 禁用复制时的复制 / 上传 | 两侧各自新增暂存 |
| --- | ---: | ---: | ---: |
| 满仓 → 清仓 | 8,192 / 0 | 0 / 8,192 | 8,192 |
| 满仓 → 清仓并换色 | 7,936 / 256 | 0 / 8,192 | 8,192 |
| 换色目标 → 相同目标 | 0 / 0 | 0 / 0 | 0 |

每侧另有图页读回 8,192 B 和画面读回 1,843,200 B。调用数 `calls` 统计图集的复制、上传和读回，画面读回单列为 `drawRead`。暂存只算新建 RGBA8 纹理基础层。驱动内部流量、进程内存、真实显示刷新和独立 GPU 时间均未测量。最终画面的读回与校验可能主导小图集耗时，上传减少不保证端到端加速。

`samples` 保存每对原始时间和执行次序。`summary` 按每个场景、每批独立统计。允许复制更快记为 `wins`，平局计入 `ties` 并保留在分母内。分位数取升序第 ⌈n × p / 100⌉ 项，少于 20 对时 P95 为 `null`，少于 100 对时 P99 为 `null`。达到门槛仍需关注批间波动。以重放的零写入结果观察背景噪声，避免把小样本差异外推到真实游戏帧率。

源码与程序图标使用项目 MIT 许可。MoonBit 标准库声明随 HTML 嵌入。构建时读取本地版本和引擎，并在导出中写入引擎和工作负载源码的 SHA-256，详见[复核说明](verification.md)。
