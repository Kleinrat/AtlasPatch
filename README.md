# AtlasPatch · MoonBit 增量纹理图集引擎

**游戏还在运行，道具换了颜色、撤掉了一半，怎么少占显存、少传数据，还能保住当前画面？**

AtlasPatch 为游戏、地图和界面规划纹理图集的增量更新。你指定最多能搬几张小图，MoonBit 核心算出哪些图留在原位、哪些能复用旧像素、哪些需要上传。渲染器可以分帧执行，校验通过再切换，失败时继续用旧版。

**[运行跨页对比](https://kleinrat.github.io/AtlasPatch/migration.html)**　·　[边玩边换图](https://kleinrat.github.io/AtlasPatch/arcade.html)　·　[用自己的图集试算](https://kleinrat.github.io/AtlasPatch/)　·　[接入 MoonBit](PACKAGE.md)

## 64 件货物留下 32 件，只搬 2 件就能释放 2 页

在“星港货栈”里，每张纹理页放 16 个图标。清仓后四页各剩 **1、1、15、15 件**。如果只能从末页开始释放，就得先搬 15 件。允许回收任意页时，只需把两个黄色菱形填进后两页的空位，另外 30 件原地不动。

![星港货栈清仓对照。固定页序并整页上传需 4 页、CPU 上传 16 KiB。移动两个菱形图标后只需 2 页，GPU 复制 8 KiB，CPU 上传 0 B。](docs/atlas-update.svg)

打开[星港货栈](https://kleinrat.github.io/AtlasPatch/migration.html)，点 **运行对比**。默认清仓时，GPU 从旧纹理复制 8 KiB，CPU 上传 **0 B**。改选 **清仓并换色** 再运行，只改一张 8 × 8 图标，上传变为 **256 B**。重放同一更新，复制和上传都归零。以上只计纹理写入，另有校验读回。[查看对照条件](examples/webgl/migration.md)

## 获取 0.8.4

| 用途 | 入口 |
| --- | --- |
| 在线试用 | [图集工作台](https://kleinrat.github.io/AtlasPatch/) · [星港速递](https://kleinrat.github.io/AtlasPatch/arcade.html) · [星港货栈](https://kleinrat.github.io/AtlasPatch/migration.html) · [潮汐港](https://kleinrat.github.io/AtlasPatch/harbor.html) · [设备测试](https://kleinrat.github.io/AtlasPatch/devices.html) |
| 安装 MoonBit 库 | `moon add Kleinrat/atlaspatch@0.8.4` · [Mooncakes](https://mooncakes.io/docs/Kleinrat/atlaspatch@0.8.4) · [三个最小示例](PACKAGE.md) |
| 下载源码、命令行和五个离线页面 | [完整 ZIP](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-0.8.4.zip) · [SHA256SUMS](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/SHA256SUMS) · [发行说明](https://github.com/Kleinrat/AtlasPatch/releases/tag/v0.8.4) |
| 单独下载 HTML | [工作台](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-Studio-0.8.4.html) · [游戏](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-Arcade-0.8.4.html) · [跨页迁移](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-Migration-0.8.4.html) · [潮汐港](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-Harbor-0.8.4.html) · [设备测试](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-Devices-0.8.4.html) |

**本版变化**　Python、Node 和工作台统一校验补丁中每个 ZIP 成员的 CRC32，包括未引用的附件。校验失败时，原图集和上一次回放保持不变，换回完好的补丁即可重试。[查看补丁规则](studio/README.md#算法与衡量口径)

**兼容性与离线示例**　Python 和 Studio 统一拒绝重名或路径有歧义的 ZIP 补丁成员。Node 命令行可创建多级输出目录。用 Node.js 24 在完整源码根目录运行 `node examples/icons/run.mjs`，可离线回放两版 Twemoji 图标的升级，查看复制、上传与重复应用的字节数。[缓存与回退](examples/icons/README.md) · [图像署名与 CC BY 4.0 许可](examples/icons/fixtures/ATTRIBUTION.md)

## 用真实渲染器检查更新

- [潮汐港地图编辑器](examples/harbor/README.md)支持拖绘、换肤、工程读写和 PNG 导出。精简默认地图，观察换页、取消和设备恢复后的画面。只改变地图格子时可以直接复用图集。
- [设备配对测试](examples/devices/README.md)在相同起点和目标下比较复制与直接上传，核对最终画面。导出 JSON 后可在另一台电脑复核每批耗时。小图复制可能更慢。
- [mizchi/canvas 接入](examples/upstream/README.md)在 JS 和 native 上用第三方发布的绘图库绘制七个状态，Pillow 逐像素核验。接入由本项目完成，尚未确认外部维护者采用。

## 离线试用

在完整源码根目录确认 `moon.mod` 中的版本是 `0.8.4`。源码已带编译好的 MoonBit 引擎，只用 Python 3.9+ 即可生成网页。按需运行下表中的命令。若已拿到完整发行包 `AtlasPatch-0.8.4.zip`，解压后进入 `AtlasPatch-0.8.4/`，直接打开对应页面。只有核心库源码时，请看[核心库测试](PACKAGE.md)。

| 页面 | 从源码生成 | 生成后或解压后打开 |
| --- | --- | --- |
| 图集工作台 | `python3 studio/build.py` | `studio/AtlasPatch-Studio.html` |
| 星港速递 | `python3 studio/build.py --arcade` | `studio/AtlasPatch-Arcade.html` |
| 星港货栈 | `python3 examples/webgl/build_migration.py` | `out/AtlasPatch-Migration.html` |
| 潮汐港 | `python3 examples/harbor/build.py` | `out/AtlasPatch-Harbor.html` |
| 设备配对测试 | `python3 examples/devices/build.py` | `out/AtlasPatch-Devices.html` |

**先看 285 B 怎么还原两页**　打开工作台，点“回收图页 · 只发 JSON”。[工作台](studio/README.md)现场生成 90 张合成图标，从旧图和回收文件还原 55 张，可下载旧图、回收文件和带页表的结果。点“WebGL 2 复验”能看到设备内复制 19,456 B，上传 0 B，重复应用不再写入。没有 WebGL 2 也能核对 CPU 回放。

**试试中途取消**　用支持 WebGL 2 的桌面浏览器打开 `out/AtlasPatch-Migration.html`。在“星港货栈”点“下一格”，记住位置。点“应用更新”，中途“取消”应保留旧四页。重新应用，等到两页纹理读回一致，再应用一次，复制和上传都应为 0 B。还可尝试[迁移中断和恢复](examples/webgl/migration.md)。

**只用终端**　在完整源码根目录运行。第一条只需 Node.js 22+，会核对 600 组删减及回放。第二条还需要 Python 3.9+ 和 [Pillow](#打包自己的图片)，它生成 90 张合成图标，无需网络或显卡。`out/icons` 必须是新路径，已有结果可直接[复验接收端](docs/reclaim.md#两分钟复现)。

```sh
node benchmarks/reclaim.mjs --check
python3 examples/reclaim_icons.py out/icons
```

| 想核对的结果 | 从这里开始 |
| --- | --- |
| 混合尺寸只试一次，能少搬多少像素 | [七件素材示例](docs/reclaim.md#一次试排退哪一页)用 Node.js 直接读取引擎输出。三页减到两页，移动三件，面积从 24 降至 20 像素。 |
| 大量素材锁定后还能退页吗 | [锁定格子示例](docs/reclaim.md#规划器给出的保证)固定 70 件，只试一次。五页减到四页，搬 3 件、共 11 像素。引擎未给出最优证明。 |
| 旧图如何还原新图 | `out/icons/result/reclaim.json` 含校验值、物理页表、删除范围和搬位坐标。示例只用这个文件和原始三页还原两页，并核对每个像素。输出目录需要是新路径。 |
| 实图上是否总能省页 | [600 组 Kenney 模拟删减](benchmarks/reclaim-results.json)中，84 组比固定页序少用页，其余持平。累计页数从 2,112 降到 2,028，搬动件次从 1,939 增至 2,567。26 组未证明最优。 |
| 刚回收就补货会怎样 | [连续增删对照](benchmarks/reclaim.md#连续增删)跟踪四条模拟轨迹。每步都从源 PNG 直接重画，再对照迁移回放。快速切换时，等三次再回收能避免反复申请物理页，同时也会增加驻留量。 |
| 下次更新又添了资源怎么办 | [按上次显示的布局接续更新](docs/refresh-grid.md)让等格图集在同一批中增删图块、锁定位置并核算搬动。用 [Simple Icons 六个发行版本](benchmarks/icon-history/README.md)检验同一份改动在五种策略下的成本。 |
| 能否接入现有 MoonBit 库 | [字形示例](examples/interop/README.md)用 `mizchi/atlas` 与 `moonbitstack/moongfx` 的公开接口生成 64 个字形图块。选中一个字形，跟踪它在回收、改色和补回 32 字时的页号。 |
| 旧画面在何时切换 | [设备迁移](docs/migration-core.md)先在独立纹理上构造新页，整版验证后再切换。可关闭设备内复制，对比纯上传路径。[Metal 读回](examples/metal/README.md)另需 Apple Silicon 与 Xcode 命令行工具。 |

### 试用工作台与游戏

按[离线试用步骤](#离线试用)生成或打开网页。用 Node.js 22+ 在完整源码根目录运行上传规划和飞行回归。测试用模拟设备统计写入，真实 WebGL 2 读回请在浏览器中核对。

```sh
node --test studio/tests/uploads.test.mjs studio/tests/arcade.test.mjs
```

- 打开 `studio/AtlasPatch-Studio.html`，在“局部换图”比较五种策略，再点“回放并校验”。自适应策略把 420 个变化像素放入 2 个切片，写入 800 个像素，实际补丁从 3,484 B 减至 2,916 B。
- 打开 `studio/AtlasPatch-Arcade.html`。保持“薄荷号”，先用“优先保持坐标”点一次“应用热更新”，再改选“优先节省显存”点两次，每次等纹理读回一致。第二次合为一页，第三次传输和上传均为 0 B。
- 要验证断开恢复，请重新打开带 `?recovery=1` 的页面，按[恢复演练](examples/webgl/README.md#复验上下文丢失和导出记录)得分、切换手动驾驶、暂停并模拟三次中断。第一步需要完成整页对照。最后导出一次，运行 `node examples/webgl/check-flight.mjs 文件.json`。校验器只接受完整的演练记录，普通换装的导出可直接查看。
- 上传规划测试枚举 512 个边缘裁切图案的所有瓦片分组，在 15 组调用开销和上限下核对上传成本，并测试直接上报变化字形的用法。在 Apple Silicon Mac 上安装 Xcode 命令行工具后，可运行 `sh examples/metal/run.sh`。这组[Metal 纹理读回实验](examples/metal/README.md)比较了整页、按像素差分和按格子上报三种做法。

### 试算换色与滚动更新

准备 Node.js 18+、Python 3.9+ 并[安装 Pillow](#打包自己的图片)后运行 `python3 examples/compare_updates.py`，用同一页上的驾驶舱图标做两次对照。

- **循环换色**　四艘飞船循环交换驾驶舱颜色，旧图集已铺满一页。本机实测，保持坐标需要 3,423 B，允许移动三件可降至 2,303 B。允许移动四件并优先省流量时，四个 ID 改指向已有纹理，只需 573 B 的元数据补丁。
- **滚动换图**　蓝、绿、红换成绿、红、黄。保持位置要交付 2,667 B。移动两件时是 2,244 B，移动三件时只需 1,564 B，其中包含新来的黄图。

脚本从交付文件还原每张图，核对原始像素，再验证重复交付为 0 B。PNG 压缩库版本可能影响实际大小。

给自己的图集加上 [`plan --explore`](docs/planner.md) 即可比较更多布局。同尺寸的保留素材必须保持坐标时用 `--max-anchor-moves 0`，显存有限时同时设 `--max-pages`。额外候选需要编码时间。

[Git 变更看板](examples/git-board/README.md)展示了另一个用途。生成端将 Git 统计渲染成卡片，展示端只拿旧图集、更新文件和视图清单拼出新看板。示例附带两次实际版本变更的数据，可在没有 Git 历史的环境中复现。

### 使用自己的输入

先按[安装步骤](#打包自己的图片)准备依赖，再运行 `python3 examples/make_demo.py out/plan-demo` 生成示例。目标须为新路径或空目录，已生成时可直接打开 `out/plan-demo/AtlasPatch-Demo.html`。把两个路径替换成自己的旧图集和新素材目录即可测量另一组更新。

```sh
python3 cli/atlaspatch.py plan out/plan-demo/double/old out/plan-demo/double/v2 --explore --strategy traffic --max-budget 4
```

每个不同布局都生成补丁和整包，再交给 MoonBit 比较页数、移动件数、移动面积和传输字节。[四种策略与硬约束](docs/planner.md) · [密铺布局对照](benchmarks/mixed-layout.md) · [纯 MoonBit 换色示例](examples/consumer/variants_test.mbt) · [决策和上传示例](examples/consumer/update_test.mbt)

## 安装 MoonBit 库

库只依赖 MoonBit 标准库。用 `moonc -v` 确认编译器为 `1.0.0-rc3` 或更高版本。**本地验证 0.8.4** 需要 Node.js 和 C 编译器。只检查 JS 时可省去最后的 native 测试。`examples/moon.work` 会让独立模块使用同一份源码，无需另行安装注册表包。

```sh
(cd examples/consumer && moon test . --target js && moon test . --target native)
```

首次安装请在独立工程中先运行 `moon update` 更新索引，再运行 `moon add Kleinrat/atlaspatch@0.8.4`，按[包使用说明](PACKAGE.md)导入 `Kleinrat/atlaspatch/src/atlas`。三个示例分别验证原位追加、纹理边缘裁切和物理页回放。

从与已发布版本一致的源码运行 `sh scripts/verify-registry.sh` 会新建临时工程，安装指定的 Mooncakes 版本，核对包首页逐字节一致，再运行 JS、native、Wasm 和 Wasm GC 测试。验证本地源码请用下文的 `sh scripts/verify.sh`。

## 从这里验证项目

[试用 37 件局部重排](https://kleinrat.github.io/AtlasPatch/?scene=local)，把移动预算从 **0 件** 调至 **1 件**，观察排布从两页减到一页，34 件旧素材都保留原位。点击“回放并校验”可核对新布局和全部像素。

也可以[打开跨页合并样例](https://kleinrat.github.io/AtlasPatch/?scene=merge&sprite=items%2Fgem-21.png)，点击宝石的旧版、新版位置，再点“回放并校验”。成功时会显示“布局和全部 1 页 RGBA 与新版一致”。离线时直接打开本地 `studio/AtlasPatch-Studio.html`，在“跨页合并”中搜索 `gem-21.png`。下文命令都在包含 `moon.mod` 的源码根目录运行。

[试算局部换图](https://kleinrat.github.io/AtlasPatch/?scene=edit)，对比 PNG 补丁和完整 ZIP 的实际大小。切到“位图字体”看整包更小的情形，再切到“相同版本”看为什么可以跳过传输。

[在热更新中模拟断开](https://kleinrat.github.io/AtlasPatch/arcade.html?recovery=1)，观察 WebGL 上下文恢复后能否重试更新，同时保持分数和驾驶模式。[查看设备要求和复验步骤](examples/webgl/README.md)

| 想核对的内容 | 仓库入口 | 可核对的结果 |
| --- | --- | --- |
| 别的 MoonBit 项目能否复用 | [独立消费者](examples/consumer/public_test.mbt) | 通过公开的 `pack` 接口增加图标，并断言旧图标保持原位 |
| 想找回移到另一页的素材 | [在线打开跨页样例](https://kleinrat.github.io/AtlasPatch/?scene=merge&sprite=items%2Fgem-21.png) | 切换宝石的新旧位置，核对它从第 2 页移到第 1 页 |
| 移动预算有什么作用 | [布局实现](src/atlas/compact.mbt)与下方固定示例 | 同一批素材，最多搬 1 件需 2 页，允许搬 2 件可压到 1 页 |
| 面对真实素材时有何代价 | [90 张公开图标的测量记录](examples/serve-index-results.json) | 一次分类删除中，搬 2 件省下 3 页，额外改变 488 个像素 |
| 更新能否还原正确画面 | [逐像素回放测试](tests/test_pixels.py) | 从旧图逐块写入，比较还原页与完整新版的每个 RGBA 字节 |

只验证 JS 端公开库接口，需要 MoonBit 工具链和 Node.js，在项目根目录运行 `(cd examples/consumer && moon test . --target js)`。完整的六阶段验证使用 POSIX shell，另需 Node.js 22+、Python 3.9+、Pillow 和可用于 MoonBit native 测试的 C 编译器。在 macOS、Linux 或装齐上述依赖的 WSL 环境中，按下文安装 Pillow，再在项目根目录运行以下命令。

```sh
sh scripts/verify.sh
```

脚本先检查编译器版本与源码，构建 JS 桥接和 native 核心。测试阶段检查 JS/native 核心、独立消费者、随包引擎、PNG 回放、工作台与 Python 双向补丁互读，并构建嵌入真实引擎的 HTML。任何一项失败都会返回非零退出码。其中 `tests/check_reclaim.mjs` 独立枚举小图坐标并核对页号，`tests/check_migration.mjs` 比较整页 RGBA。设备实测、第三方依赖安装和 600 组基准各有单独入口。

### 从更新决策到实际画面

**从 90 张图标筛到 55 张时，哪一页应该退掉？** 三页各剩 3、36、16 张。固定顺序要搬 16 张才能省一页。保留原来的后两张纹理，只需搬 3 张。19 张图标的逻辑坐标发生变化。其中 16 张仍可用旧句柄查询新页号，实际搬动的 3 张要按 ID 重新查找。[图标实测与文件回放](docs/reclaim.md) · [算法对照](benchmarks/reclaim.md) · [MoonBit 公开示例](examples/consumer/stream_test.mbt)

搬动件数相同时，复制量也可能不同。例如两张 8×8 的页各有一块 6×8 素材，第二页还删掉了一块 2×2。把第三页唯一的 2×2 填到第二页右侧，就能沿用整张第一页。复制 208 B，暂存 256 B，上传 0 B。用 `moon test src/atlas/reclaim_wbtest.mbt --target js` 可复验这组 RGBA8 数据。

**接入实际渲染器**　[MoonBit 字形缓存](examples/interop/README.md)将迁移后的图页交给 moongfx 软件画布。8 帧共绘制 320 个字形，按句柄复用后只需裁切 100 次，每帧都与原图重绘核对。[pygame-ce 车队](examples/pygame_ce/README.md)在筛选、改色和扩容时保留选中车辆及行驶状态，可导出 6 张画面。两项都是本仓库的本地接入示例。

**验证渲染收益**　[moongfx 仓库地图](examples/downstream/README.md)将图集变化与屏幕变化分开处理，13 帧从 1,539 次绘制降为 442 次。全屏变化时局部跟踪反而有额外开销。[Three.js](examples/three/README.md)在同一上下文复用物理纹理。[Metal 对照](examples/metal/README.md)固定目标布局，分开计量规划、提交、GPU 时间和内存。可在同一台 Mac 上对比逐帧校验与预检输入、预置纹理数据与跨进程传输，分别记录同轮同帧耗时和包含读回校验的整段更新时间。上传更少不保证每帧更快。这些是随源码提供的接入实验，未获得上游采用或背书。

### 月赛验收入口

| 验收内容 | 核对方式 |
| --- | --- |
| 1 · 主要语言与编译器 | [MoonBit 核心](src/atlas)负责排布、预算内重排、布局校验、差异比较和补丁矩形规划。[验证脚本](scripts/verify.sh)要求 `moonc 1.0.0-rc3` 或更高版本。 |
| 2–3 · 公开历史与核心功能 | 查看[公开提交记录](https://github.com/Kleinrat/AtlasPatch/commits/main/)和[分发版本](https://github.com/Kleinrat/AtlasPatch/releases)。选“跨页合并”，可定位旧图，再回放补丁核对新版。 |
| 4、6 · 安装、使用与最小示例 | [包使用说明](PACKAGE.md)展示从安装到第一个断言的过程。[独立模块](examples/consumer)演示从公开 API 更新图集。 |
| 5、7 · 持续集成与测试 | [源码 CI](https://github.com/Kleinrat/AtlasPatch/actions/workflows/ci.yml)逐阶段检查、构建、测试。核心测试覆盖几何边界，PNG 回放比较逐页 RGBA；随包引擎另用独立几何算法复查。 |
| 8 · 包仓库发布 | [Mooncakes 模块](https://mooncakes.io/docs/Kleinrat/atlaspatch@0.8.4)及[发布后独立安装测试](https://github.com/Kleinrat/AtlasPatch/actions/workflows/registry.yml)。 |
| 9 · 许可证与参考来源 | [MIT 许可证](LICENSE)和[第三方来源说明](NOTICE.md)。离线 HTML 内也含随附组件的许可证文本。 |

#### 版本与入口

| 入口 | 版本 | 对“按 ID 识别换色”提供什么 |
| --- | --- | --- |
| 此源码的 Python CLI | v0.8.4 | `diff --details` 返回 `pixel_changed_ids`，列出同尺寸但 RGBA 变化的素材 |
| 同包 Studio | v0.8.4 | 工作台按素材显示“换图”或“移动并换图”，由 `studio/src/atlas.mjs` 的 `difference()` 裁切像素比较得出 |
| Mooncakes 库 | `Kleinrat/atlaspatch@0.8.4` | 提供布局、布局差异、更新决策与矩形规划（`pack`、`pack_with_report`、`validate_layout`、`diff_layout`、`diff_placements`、`patch_regions`、`update_variants`、`choose_update`、`plan_uploads`）。CLI 和 Studio 负责像素比较和补丁打包 |

CLI 与 Studio 可互读 `.atpatch`。回放删减专用的 `reclaim.json` 时，可用 CLI 的 `replay-pages`，也可在 [Studio](studio/README.md) 导入旧版目录后选择“载入补丁或回收 JSON”。v0.5.0 的 Studio 已支持按素材标记换图，当时 Python CLI 提供图页像素变化总量与几何差异。若需在旧版源码上复核 CLI 新字段，首次实现对应提交 `9b89fef`。

## 离线工作台与样例

按[离线试用步骤](#离线试用)打开 `studio/AtlasPatch-Studio.html`。选择“网格压页”，交替点 **12 件** 和 **13 件**，观察新版页数、实际搬动数和传输建议，再点“回放并校验”。工作台用内嵌的 MoonBit 引擎重新排布这批图标。[Studio 使用指南](studio/README.md)

在同一个本地 HTML 里选择 **混合尺寸**。从 128 × 128 图页删去一张卡片，再加入 64 × 64 的方块、64 × 32 的横条和 32 × 96 的竖条。点 **0 件**，默认顺序排出两页。点 **1 件**，引擎会重新安排三件新增素材，一页就能装下。两张旧图都留在原位。点击“回放并校验”可检查目标坐标和逐页像素。

再选 **37 件局部重排**。这次底部还有 32 张图标。锁定旧图时默认排出两页，把预算调到 1 件后，上面的三张新图重新排列，34 张保留图都无需移动。页面显示“已证明最优”，因为页数为 1，移动件数和面积都为 0。[在线打开这组样例](https://kleinrat.github.io/AtlasPatch/?scene=local)

执行下方“复现实验”命令后，打开生成的 `out/demo/AtlasPatch-Demo.html` 即可自行查看固定样例。默认打开双搬整理场景，可切换移动预算和页码，查看坐标及实际改变的像素。使用自有素材请运行下方打包命令。

## 打包自己的图片

以下 Python 打包命令需要 Node.js 18+、Python 3.9+ 和 Pillow。可用 `node --version` 确认版本。Python 找不到 `node` 时，可将环境变量 `ATLASPATCH_NODE` 设为 Node 可执行文件的绝对路径。直接运行 `node` 命令仍需设置 PATH。运行 Studio 的开发测试和完整验证请用 Node.js 22+。随包附有编译好的 MoonBit 引擎。首次使用可在项目目录执行以下命令。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

Windows PowerShell 可在项目根目录运行以下命令。最后一行使用内置图集，成功后会报告完整新版与补丁的字节数以及传输方案。

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe cli/atlaspatch.py deliver studio/examples/before studio/examples/after
```

假设 `art/v1` 和 `art/v2` 是更新前后两批素材。相对文件路径是稳定 ID。换图时保留路径，改名按删除加新增处理。

```sh
python cli/atlaspatch.py pack art/v1 out/v1 --page 128x128
python cli/atlaspatch.py pack art/v2 out/stable --previous out/v1
python cli/atlaspatch.py pack art/v2 out/compact --previous out/v1 --move-budget 2
python cli/atlaspatch.py diff out/v1 out/compact --rectangles
python cli/atlaspatch.py pack art/v2 out/full --page 128x128
python cli/atlaspatch.py diff out/v1 out/stable --rectangles
python cli/atlaspatch.py diff out/v1 out/full
```

`pack` 支持追加 `--report`。它会向标准输出写入含 `layout` 的 JSON 报告，磁盘上的 `atlas.json` 和 PNG 与普通打包一致。报告可以单独保存，便于比较预算。

每个输出目录都应使用新名称，并放在输入目录外。打包器递归读取单帧 PNG，以 RGBA 写入 `page-0.png` 等页面。`atlas.json` 记录页宽、页高、页数和每个 ID 的 `page, x, y, w, h`。左上角为原点。仅比较同尺寸页面；跨版本复用页索引时可能出现空的中间页。

MoonBit 布局支持每边 1 到 16,384 像素。Python CLI 还会在创建图页前检查当前 Pillow 的读取上限。若单页像素数超过 `2 × Image.MAX_IMAGE_PIXELS`，请减小 `--page`，例如改用 `8192x8192`。

`diff --rectangles` 给出新页面上需要复制的矩形。以旧页为起点，把新页对应区域的 RGBA 字节直接覆盖到相同位置，新建页以透明像素初始化，并按 `drop_pages` 丢弃末尾退役页。复制透明像素会清除已经删除的内容。矩形按 16 × 16 的网格合并，支持边缘小块；精确变化像素数单独逐像素计算。

## 决定这次更新发什么

在完整源码根目录运行。省略 `--output` 可只查看结果。

```sh
python3 cli/atlaspatch.py deliver studio/examples/before studio/examples/after --output shipment
```

`deliver` 逐页比较 8、16、32 像素网格、整页、全部变化的包围框，以及逐片裁去未变边缘的候选。保留未裁切方案，按实际切片 PNG、清单和 ZIP 开销择小，再与完整新版 ZIP 比较。结果为 JSON，构建脚本可以直接读取 `mode`、`bytes` 与 `artifact`。指定的输出目录须尚未存在。

| `mode` | 接收方操作 |
| --- | --- |
| `patch` | 将 `shipment/update.atpatch` 应用到匹配的旧图集 |
| `full` | 将 `shipment/atlas.zip` 解压到新目录即可使用，接收方无需旧版 |
| `skip` | 继续使用现有版本，传输为 0 B，命令不会创建输出目录 |

随包的局部换图示例中，v0.8.1 的 `deliver` 选出 2,732 B 的自适应补丁。下节的 `patch` 默认使用固定的 16 像素网格，输出 3,211 B。整包在 Pillow 11.3.0 为 4,427 B，在 Pillow 13.0.0 为 4,429 B。两种编码回放的布局和 RGBA 一致。整包与补丁同样大时选整包。

## 生成补丁并在另一份旧图集上回放

源码包带有一对真实可读的示例图集。下面三条命令可直接在解压后的根目录执行。前两条的输出路径须尚未存在。

```sh
python3 cli/atlaspatch.py patch studio/examples/before studio/examples/after update.atpatch
python3 cli/atlaspatch.py apply studio/examples/before update.atpatch restored
python3 cli/atlaspatch.py diff restored studio/examples/after --details
```

最后一条应报告 `changed_pixels: 0`，同时新增、删除、移位和改尺寸的 ID 列表为空。补丁包含目标清单、变更 PNG 切片和两个 SHA-256 内容指纹。回放时整页逐一处理，透明像素的 RGB 也参与校验；目标布局和页内容通过校验后才发布输出目录。补丁验证的是内容一致性。需要固定生成补丁时，`patch` 默认使用 16 像素网格。传入 `--tile auto` 可逐页选择较小的编码，或用 `8`、`16`、`32`、`full` 指定策略。

v0.5.2 统一了 Python 与 Studio 对透明色键和 16 位 PNG 的 RGBA8 解码。v0.5.1 生成的普通 RGBA8 图集可以继续用作旧补丁的基线。如果旧补丁直接基于带透明色键或 16 位的外部 PNG 图页生成，升级后提示基线指纹不匹配，请用两份原始图集在当前版本重新生成补丁，或在生成它的旧版工具里完成回放。

从 v0.5.1 起，发行版的 `diff --details` 会返回 `pixel_changed_ids`。它按 ID 比较新旧图集中同尺寸素材自身的 RGBA 字节，移动到另一页的素材也能对应起来。仅移动的素材只出现在 `geometry.moved`，移动并换色的素材会出现在两处。新增、删除和改尺寸分别见 `geometry`。例如，按下文命令生成演示素材后运行：

```sh
python3 cli/atlaspatch.py diff out/demo/map/old out/demo/map/stable --details
```

36 个地图标记都保留了原坐标；`pixel_changed_ids` 列出换色的 `pin-09.png` 和 `pin-17.png`。

## 直接复用 MoonBit 核心

核心包路径为 `Kleinrat/atlaspatch/src/atlas`。本地源码可在同一模块中 import，独立消费者可通过 MoonBit workspace 引入本地模块。随包的 examples/consumer 是单独声明模块依赖的使用示例，在该目录运行 `moon test . --target js` 即可单独测试消费模块。

```moonbit
let first = @atlas.pack(128, 128, [
  { id: "hero.png", w: 24, h: 32 },
  { id: "coin.png", w: 12, h: 12 },
], None).unwrap()
let next = @atlas.pack(128, 128, [
  { id: "hero.png", w: 24, h: 32 },
  { id: "gem.png", w: 12, h: 12 },
], Some(first), move_budget=2).unwrap()
```

读取外部布局时，用 `@atlas.validate_layout(layout)` 检查越界、重复 ID 与重叠。用 `@atlas.diff_layout(first, next)` 查看四组有序 ID：`added`、`removed`、`moved` 和 `resized`。同一个 ID 可以同时出现在后两组。只变更图案、保留尺寸与坐标时，通过 PNG 比较识别像素变化。

渲染器需要清除旧位置、绘制新位置时，可用 `@atlas.diff_placements(first, next)`。每个几何变化的 ID 有一条记录，包含 `before`、`after` 两个位置和 `moved`、`resized` 两个标志。新增项的旧位置与删除项的新位置在 JSON 中为 `null`。同一项可同时移动和缩放。两张图集仅像素不同、位置和尺寸完全相同时，几何结果为空数组。

Node.js 用户只需两份清单即可读取坐标，不必加载 PNG。直接导入随包引擎时，可使用 `layout_json`、`validate_json`、`diff_json`、`changes_json` 和 `regions_json`。

```sh
node cli/layout.mjs changes out/v1/atlas.json out/compact/atlas.json
```

正式调用方应处理 `Result::Err`。页面尺寸、越界、重复 ID、旧布局重叠及过大素材都会返回错误。布局核心只接收尺寸和稳定 ID，返回位置，与 PNG 和文件系统解耦。CLI 的 PNG 读写和像素差异计算由 Python/Pillow 完成。JS 宿主也可以直接从 `cli/engine.mjs` 导入 `layout_json`。

Python 命令行和内嵌引擎的 Studio 将检测到变化的网格段送给 MoonBit 的 `patch_regions`。它合并相邻行中跨度相同的区域，按目标页面边缘裁切，生成局部更新所需的矩形。Python 和 JavaScript 负责 PNG 编解码、逐像素比较和 ZIP 包大小测量。源码包中的独立示例也展示了渲染器直接调用此接口的方式。[公开接口及示例](examples/consumer/public_test.mbt)

## 布局策略

1. 根据 ID 和尺寸锁定幸存素材的旧页码与坐标。相同尺寸的美术替换也保留位置。
2. 依据锁定矩形切分自由区域，裁去完全包含于其他候选的矩形。
3. 按面积降序、ID 升序处理待排素材。优先选择短边剩余量更小的空位，再比较长边、页码和坐标。所有现有页面均放不下时，新增一页。
4. 若仍可能省页，尝试[复用原空位](src/atlas/reuse.mbt)。按宽度从大到小处理新图，在足够宽的旧空位中选择高度刚好够用或最接近的一个。每个空位只用一次，新图保留实际尺寸。只有全部待排项都能匹配且页数减少时，才采用这个零移动方案。ID 变更仍记为删除和新增。
5. 如果至少还有两张待排图，且全部锁定项都位于页数下界之内，引擎可再按高度降序、靠上靠左试排一次。只在达到页数下界且锁定项完全不动时采用。比如 3 × 3 图集中左上角已有一张 1 × 1 图，先放 3 × 1 横条可能挡住 1 × 2 竖条。先放竖条，底部仍能放下横条，三张图只用一页。

这样选空位不会把窄高图需要的空间提前占掉。后续图片都不比当前图宽。如果有一种可行匹配把当前图分到更高的空位，交换这两个空位仍能放下两张图。这个结论适用于每个旧空位最多放一张新图的情况。它没有考虑把多个空位拼起来，或把一块大空位切开。

传入 `--move-budget N` 或 MoonBit 的 `move_budget=N` 开启有限搬动。预算指仍具有相同 ID 和尺寸的旧素材中，允许改动页码或坐标的最大件数。修改过尺寸的素材继续重新排布，`diff` 分别输出 `anchor_moves`、`resized_moves` 和总搬动数 `moved`。默认预算为零，老版本的清单可以直接读取。

算法先生成锁定旧位置的方案。页数下界同时考虑总面积、宽和高都超过半页的素材数、宽度超过半页的素材总高度及高度超过半页的素材总宽度。删除尾页需要搬动其中的全部保留项，预算会进一步收紧下界。已经达到下界，或预算不足以搬走末页上所有必须移动的旧素材时，直接返回。

**等大且对齐的网格。** 若锁定后所有素材尺寸均为 `w × h`，且左上角坐标分别是 `w` 和 `h` 的整数倍，每页最多容纳 `floor(W/w) × floor(H/h)` 件。两个左上角若落在同一格，两件素材必在两个方向上都重叠。保留前 `k` 页需要同时满足两个条件，即总格数足够、其余页上必须搬走的旧素材数在预算内。取满足条件的最小 `k`，保留前 `k` 页的全部原位，按 ID 将其余素材填入空格。这样既达到最少页数，又只搬动必需的旧素材。处理 N 件素材时只需记录前 N 个格子的占用情况，稀疏大页也适用。

**裁边后的密铺。** 例如一张 32 × 32 图裁成 31 × 32，原网格位置可能依然可用。引擎从页尺寸和素材未裁剪方向的尺寸推算公约数。仅当临时补齐后正好铺满目标页、锁定位置也没有越界或重叠时，才按下文的精确覆盖算法试排。输出坐标保持试排结果，宽高和移动面积都按真实尺寸计算。此过程不改动原图或补丁像素。

**混合尺寸或未对齐的布局。** 只有页数减少时才替换默认布局。同样省页时，先选搬动旧素材件数最少的方案，再选被搬旧素材总面积最小的方案。新增和改尺寸的素材不计入预算。正预算允许引擎尝试其他摆法，最终可能一件旧图也不用搬。

当新品都能匹配旧空位且必须清空尾页时，先尝试保持尾页素材的横纵坐标，按旧页码对目标页数取余。任何碰撞都放弃本次尝试。候选页数取 1 至 4 页及比默认少 1 至 3 页的范围，排除低于预算下界的目标。放宽预算时仍比较先前可行的目标。该路径选中时报告 `slots`。

然后尝试全量重排、局部解除锁定和整批搬出尾页。整批搬动最多考察三组非空尾页组合，允许超过原先局部搜索的 12 件上限。只要预算足够，末页的 13 个大图标和 1 个小图标可以一起参与搬移。旧页码稀疏时，还会检查能否把高页码上的素材全部移回前面的空页。

如果还不能确定已达到下界，[混合尺寸求解器](src/atlas/mixed.mbt)会按搬动件数和面积枚举可解除锁定的集合，并为待排素材分配页面。每碰到一对重叠矩形，分别尝试左、右、上、下四种分离关系。沿已选关系推算坐标，若越界、挤动了锁定素材或出现循环，就回退。搜索规模由素材数和相对位置决定，无需逐个像素试放。

| 更新后的素材总数 | 正预算且有同 ID、同尺寸旧素材时的搜索范围 |
| --- | --- |
| 1–5 件 | 完整搜索，保证预算内页数最少。同页数下依次最小化搬动件数、搬动面积。无法省页时原样返回默认布局。 |
| 6–9 件 | 每个目标页数最多搜索 30,000 个节点。 |
| 10 件及以上 | 取消总件数上限。最多考察三个目标页数，每个目标最多 8,000 个节点、120,000 次区域访问。最多选 9 件旧素材作为解锁候选，新增、改尺寸和解锁的待排素材合计最多 9 件。 |

较大的固定图集先将不能移动的旧图从各页可用区域中扣除，只对少量待排素材做位置约束搜索。若仍未达到下界，会依次尝试按高度排序靠上靠左放置、按最长边排序做短边适配、按高度排序做短边适配。三种排法均用 MoonBit 实现。相同得分保持较早的布局。

若按页数下界计算的可用面积恰好等于所有素材面积，且此前没有达到目标，求解器还会尝试[精确覆盖](src/atlas/cover.mbt)。保留下界页范围内的原位素材，用条带记录占用高度，优先处理选择最少的空角，检查可达长度并缓存失败状态。最多处理 8 页、96 件素材、24 件待放。若剩余大图即使忽略未触及的障碍物，也找不到足够宽且足够高的连续空间，就提前剪枝。首个方向达到 12,000 个节点时交换两轴重试。存在固定素材时，将第二次搜索的最后 1,000 个节点留给水平镜像方向。三次合计最多 24,000 个节点，输出坐标还原到原图方向。该路径会增加密铺难例的计算时间，渲染端宜在后台规划。

当素材超过 9 件、同尺寸保留项至多 64 件时，还会尝试[空闲矩形角点搜索](src/atlas/corners.mbt)。对最多 4 页的目标先搬出必须离开尾页的旧图。每次优先放置可选角点最少的素材，碰到死路再换位置。待放项最多 24 件，少于 13 件且预算有余时，按面积从小到大额外尝试每次解锁一件旧图。每组先搜索至多 256 个节点。若搜索失败、起点有可行位置且待放素材不超过 16 件，再用至多 16 个节点重试。重试时，可选角点数量相同就先排较高的素材，优先填入横向空隙较小的位置。该启发式成功时报告 `corners`，失败不代表无解。

### 判断布局是否已证明最优

MoonBit 调用 `pack_with_report` 时传入和 `pack` 相同的参数。[独立消费者样例](examples/consumer/report_test.mbt)演示如何取得报告。Node 可调用 `layout_report_json` 或向 `node cli/layout.mjs report` 的标准输入写入与 `pack` 一样的 JSON。

- `layout.pages` 是最终页数，`page_lower_bound` 是预算内的页数下界。下界可能偏松。`stable_pages` 记录锁定方案所需的页数，极限情况下可能超过 65,536。实际返回的布局最多 65,536 页。锁定方案超限时，少量新增项可在原页内重新试排，也可按预算尝试搬出占用较少的页。搜索失败返回 `too many pages`，不代表已证明无解。
- `anchor_moves` 和 `moved_area` 只统计同 ID 同尺寸的旧图。面积使用 Int64，在 JSON 中为十进制字符串。
- `optimal=true` 表示页数、移动件数、移动面积按此顺序都已证明最优。依据 `proof` 为 `lower_bound`（页数与强制搬移下界均已达到）、`grid`（网格容量）或 `exhaustive`（完整搜索）。`none` 只表示缺少证明。结论不涉及 PNG 字节数。
- `strategy` 是采用的排法。`trials`、`search_nodes` 记录试排和位置搜索的工作量。`exact_cover` 表示采用精确覆盖。`cover_nodes` 已计入 `search_nodes`。`node_limit_hit`、`region_limit_hit`、`cover_limit_hit` 标明是否曾触及对应上限。一个方向触顶后仍可能在另一方向达到下界。大图集即使未触及上限，也可能只搜索了部分解锁集合。

超过 5 件的混合尺寸更新仍可能漏解。默认预算 0 始终锁定同 ID 同尺寸的旧图。运行 `node tests/check_mixed.mjs` 可用整数坐标穷举核对 400 组小图集的 4 档正预算。运行 `node tests/check_report.mjs` 可检查预算放宽、裁边换图及 32、33、37、1,000 件图集的局部更新。

全量对照使用同样的素材、页尺寸和排布器。当前只支持固定方向、无边距的矩形打包。游戏使用线性过滤或 mipmap 时，需要在渲染管线中处理采样边缘。当前实现会重新烘焙输出 PNG；局部更新接口供下游纹理上传或拷贝使用。

## 复现实验

按[安装步骤](#打包自己的图片)准备依赖。`out/demo` 需为新路径或空目录，已生成时可直接打开下方 HTML。

```sh
python3 examples/make_demo.py out/demo
```

打开 `out/demo/AtlasPatch-Demo.html`。四个场景目录包含输入 PNG、各策略布局和烘焙图集。`results.json` 记录实际移动的 ID 和逐页像素差。

每个单元格的三个数依次为 **页数 / 搬动的旧素材 / 实际变化的 RGBA 像素**。

| 固定示例 | 锁定旧位置 | 最多搬 1 件 | 最多搬 2 件 | 全量重排 |
|---|---:|---:|---:|---:|
| 双搬整理 | 2 / 0 / 1,220 | 2 / 0 / 1,220 | 1 / 2 / 784 | 1 / 4 / 952 |
| 100 件游戏道具 | 2 / 0 / 1,063 | 2 / 0 / 1,063 | 2 / 0 / 1,063 | 2 / 94 / 19,034 |
| 36 个地图标记换色 | 1 / 0 / 484 | 1 / 0 / 484 | 1 / 0 / 484 | 1 / 0 / 484 |
| 单搬碎片 | 2 / 0 / 988 | 1 / 1 / 742 | 1 / 1 / 742 | 1 / 1 / 742 |

**真实图标测试。** 取 npm 包 `serve-index@1.9.2` 的 90 张 PNG，按 64 × 64 像素打包。模拟删去 `page_white_*` 分类，留下 35 张。锁定旧位置和预算 1 都保留 6 页，变化 14,065 像素；预算 2 和全量重排都生成 3 页，搬动 2 件，变化 14,553 像素。这次更新用 488 个额外变化的像素换回了 3 页。原始素材来自公开软件包，分类删除是本项目设计的测试情景。

| 同一次分类删除 | 新版页数 | 实际搬动 | 自适应补丁 | 完整新版 ZIP |
| --- | ---: | ---: | ---: | ---: |
| 锁定旧位置 | 6 | 0 | 4,109 B | 17,752 B |
| 最多搬 2 件 | 3 | 2 | 4,117 B | 17,121 B |

两次都选中补丁。在这组输入中，多传 8 B 让新版少占 3 页。

再用同一批图标模拟**仅保留 `page_white_*`** 的更新，页尺寸改为 96 × 96。55 张图标每页最多容纳 36 张，最后一页有 16 张要搬。v0.5.3 在预算 16 时仍保留 3 页。v0.6.0 的网格压页用 16 次搬动达到 2 页，保住其余 39 个坐标。代价是多传 5,019 B。脚本会回放选中的文件，核对布局、逐页 RGBA 字节和 SHA-256。

| 保留 55 张图标 | 新版页数 | 实际搬动 | 变化像素 | 实际发送 |
| --- | ---: | ---: | ---: | ---: |
| 最多搬 15 件 | 3 | 0 | 8,849 | 补丁 5,012 B |
| 最多搬 16 件 | 2 | 16 | 12,843 | 补丁 10,031 B |
| 全量重排 | 2 | 55 | 20,500 | 完整包 22,174 B |

以下命令会运行两组分类更新。

```sh
npm install --prefix out/icon-benchmark --ignore-scripts serve-index@1.9.2
python3 examples/benchmark_serve_index.py out/icon-benchmark/node_modules/serve-index
```

测量记录在 [serve-index-results.json](examples/serve-index-results.json)。随包的合成演示无需第三方图标。搬动按共同 ID 的页码、横坐标或纵坐标变化统计；逐像素比较所有 RGBA 通道，退役页以透明内容参与比较。以上数字只代表对应输入。图标来自 npm 包 `serve-index@1.9.2` 的 `public/icons`；[该包的署名说明](https://github.com/expressjs/serve-index/blob/6f86a185446a37a99b2cd9694ce93df996aeba6f/README.md#license)注明 Silk 图标由 FAMFAMFAM 创作并持有版权。本项目不再分发这些图标，基准运行时从公开包读取。

### 高密度布局及真实 PNG 回放

与公开 v0.7.0 比，在 3,600 次已知一页可行的合成更新中，多用一页的次数从 37 降至 3。使用 Kenney 的 94 张 CC0 原图模拟 376 次更新，总页数从 451 降至 441，搬动从 86 增至 95。预设 12 组用相同的新编码器比较两种引擎，交付均合计 154,751 B。另用相同尺寸、不同文件的素材替换旧图。376 次零移动更新里，超过初始页数的次数从 163 降至 0，固定 12 组的交付量却增加了 1.33%。欲限制下载量，请用 `plan --strategy traffic` 实际比较候选。详见[复现实验说明](benchmarks/mixed-layout.md)。

```sh
node benchmarks/mixed-layout.mjs --check benchmarks/mixed-layout-results.json
```

### 与通用装箱库的静态对照

在相同矩形表、相同页尺寸、`padding=0`、不旋转、关闭 POT 页尺寸增长（仍允许溢出到多页）的条件下，与 Mooncakes 上的 [`moon_binpack@0.1.1`](https://mooncakes.io/docs/zmjknn/moon_binpack@0.1.1) 比较页数：

| 输入 | 页尺寸 | AtlasPatch | moon_binpack | 面积下界 |
| --- | --- | ---: | ---: | ---: |
| 35 × 16×16 | 64×64 | 3 | 3 | 3 |
| 90 × 16×16 | 64×64 | 6 | 6 | 6 |
| 40 个混合尺寸 | 256×256 | 1 | 1 | 1 |
| 4 × 32×32 | 64×64 | 1 | 1 | 1 |

首次运行先执行 `moon update`，再执行 `python3 benchmarks/benchmark_binpack.py`。记录与固定条件见 [benchmarks/README.md](benchmarks/README.md)。这四组只比较静态装箱页数：`moon_binpack` 另有旋转、四类算法、POT 自增长与导出器；AtlasPatch 的移动预算和可校验补丁解决“旧图集增量更新”，两者目标不同，页数打平不代表两个库等价。

## 更新性能

在 512 × 512 页上用 4,096 个 8 × 8 素材比较 v0.2 与 v0.3。页面素材较多时使用扫描线检查重叠；当保留项已覆盖全部新素材且满足预算条件时，跳过空闲矩形重建。以下是一次 macOS ARM64 运行的中位数（毫秒）。两个版本使用相同的 MoonBit 工具链编译，Node.js v24.22.3，预热两轮后交替测九次，每轮比较完整输出。

| 输入更新 | v0.2 | v0.3 |
| --- | ---: | ---: |
| 4,096 件均保留原尺寸 | 16.69 | 6.91 |
| 删除一半，保留 2,048 件 | 19.45 | 4.78 |
| 替换一个 ID | 16.42 | 7.44 |

计时包含 JSON 解析、几何处理和结果序列化。PNG 编解码耗时另计。运行 `node examples/benchmark_updates.mjs` 可测本机版本；追加两个引擎路径可复现对照。复杂碎片布局的压页效果仍受搜索预算限制。

### 移动预算下的删除更新

v0.3.1 在只保留旧素材时直接复用仍有效的坐标。算法用末页必须搬走的素材数量判断预算能否省下一页；如果已经达到页数下界且只搬动了必需素材，便结束候选搜索。

在本机的固定样例中，从 1,024 件删除到 512 件，移动预算为 1，新旧版本都返回 4 页、移动 0 件；v0.3.0 的耗时中位数为 7.20 ms，v0.3.1 为 1.53 ms。可运行 `node examples/benchmark_compaction.mjs 旧引擎路径 cli/engine.mjs` 复现。脚本检查两版输出相同，预热 4 次后交替测量 9 次，计时含 JSON 读写。

## 构建和测试

开发时请使用 `moonc 1.0.0-rc3` 或更高版本。以下命令会覆盖 `cli/engine.mjs`，仅在更新核心后运行。验证原有引擎可直接运行 `sh scripts/verify.sh`。

```sh
sh scripts/build.sh
moon test --target js
node tests/check_layout.mjs
python tests/test_pixels.py
```

MoonBit 单测覆盖空位复用、非法旧布局、输入校验和退役页。独立 JS 测试用逐像素占用表复查 200 组确定性更新，每组使用 0、1、2、6、64 五档预算，验证无重叠、预算、输入乱序、默认布局和页数单调性。Python 测试逐张裁切核对源素材，并用导出的局部矩形复原更新后的页面。CI 用 Python 3.12 与最低承诺的 Python 3.9 各跑一次完整 `verify.sh`，两个作业也都会用样例运行一次 `deliver`。Windows CI 另行构建离线 Studio 并运行 PNG 与跨语言回放测试。

## 项目结构

- `src/atlas`　MoonBit 布局库
- `src/bridge`　MoonBit JSON 接口
- `cli`　PNG 打包、比较和局部更新区域导出
- `examples`　可复现数据和对照演示
- `studio`　离线工作台、兼容格式、示例数据及前端测试
- `tests`　独立几何验证与跨语言补丁回放

许可证和依赖来源见 [LICENSE](LICENSE) 与 [NOTICE.md](NOTICE.md)。

发布维护者可在 Git 克隆中执行 `python3 scripts/package.py out/release`，从当前提交生成源码 ZIP、五份独立 HTML 和 `SHA256SUMS`。它不会读取未提交改动。核对 `out/release/` 下的独立页面时，文件名带版本号，例如 `AtlasPatch-Arcade-0.8.4.html`。

Mooncakes 发布使用 `sh scripts/publish-mooncakes.sh`。脚本从当前提交创建临时模块，将面向库使用者的 `PACKAGE.md` 作为包首页的 `README.md`。追加 `--dry-run` 可先校验发布内容。
