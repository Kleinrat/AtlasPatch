# AtlasPatch Studio

AtlasPatch Studio 在浏览器本地比较两版纹理图集，帮你决定该发 PNG 补丁、发完整新版，还是跳过这次传输。

打开工作台即可试用 **局部换图**。背包里两件道具换了颜色，右侧差异图标出改变的 420 个像素。点 **回放并校验**，检查用旧版和补丁还原的布局和像素是否与新版一致。切到 **位图字体** 看整包更小的情形，再切到 **相同版本** 看传输量归零。

如果你在意纹理占用，选择 **37 件局部重排**，把移动预算从 0 调到 1。观察新增的三件素材换一种摆法后，34 件旧素材都不动，也能从两页缩到一页。

## 从三张旧图还原两张新图

使用 0.8.4 完整源码时，在根目录运行 `python3 studio/build.py`。已解压完整发行包时可跳过构建。打开 `studio/AtlasPatch-Studio.html`，点击 **回收图页 · 只发 JSON**，也可以在文件地址末尾加 `?scene=reclaim`。浏览器现场生成与 [Python 示例](../examples/reclaim_icons.py) 相同的 90 张图标。筛选后，三页各剩 3、36 和 16 件。引擎把第一张上的 3 件搬到第三张，保留后两张并重排页号。新页表 `[2, 1]` 表示新逻辑页 0 对应旧物理页 2。共有 19 件需要更新逻辑坐标。

- **回收 JSON** 只传删除段、搬位、页表和校验信息。示例生成的文件为 285 B，接收方必须持有完整旧图。工作台从旧图还原 55 件，核对布局、物理页表与每页 RGBA，再对结果重复应用，检查是否写入 0 B。透明像素的 RGB 也参与校验。
- **WebGL 2 复验** 会在独立纹理中依次载入旧版、更新、重复更新，逐字节核对读回结果。示例的更新在设备内复制 19,456 B，上传 0 B，读回 73,728 B。重复应用的复制和上传均为 0 B，仍读回两页。点击“取消复验”或切换场景会停止本次检查。无 WebGL 2 时仍能使用 CPU 回放和下载。
- **下方的 PNG 方案** 以相同逻辑布局和像素生成传统补丁与完整 ZIP，按各自的实际字节数比较。它们不传物理页表，绿色矩形和“写入像素”也只描述 PNG 补丁。新增、换图和改尺寸请用此方案。

要从头复验，分别点击 **下载旧版 ZIP**、**下载 reclaim.json** 和 **下载新版 ZIP（含页表）**。解压旧版，点击“导入旧版目录”，再在“补丁与回放”中点击“载入补丁或回收 JSON”选择下载的 JSON。也可直接使用 [CLI 生成的旧版目录和回收文件](../docs/reclaim.md)。继续载入 JSON 时会以上次已校验的新版为起点。若要重新对照另一条方案，请重新导入旧版。错误的基线、页表、指令或目标摘要不会替换当前结果。摘要只能校验内容，输入仍应来自可信来源。

从项目根目录可用以下命令核对工作台下载的三个文件。假设两个 ZIP 已分别解压到 `old` 和 `target`，`received` 和 `unused` 尚不存在。第一次生成两页，第二次报告 `changed=false`，不会创建 `unused`。

```sh
python3 cli/atlaspatch.py replay-pages old reclaim.json received
python3 cli/atlaspatch.py replay-pages target reclaim.json unused
```

## 一分钟试用

1. 解压后在 Mac 或 Windows 的现代浏览器中打开 `AtlasPatch-Studio.html`。内置样例和补丁功能都可离线使用。
2. 保持默认“局部换图”，在右图查看红色的像素变化和绿色的传输矩形。点击“比较五种策略”，观察小矩形数量对字节数的影响。
3. 点击“回放并校验”，下载回放结果。回放从旧版和补丁开始计算，校验目标布局与所有 RGBA 像素。PNG 编码及文件时间戳可以与输入不同。
4. 切换“位图字体”，查看完整新版更小的例子。切换“相同版本”，传输建议为 0 B。另有跨页合并、扩充背包、整套换肤及界面图标样例。
5. 在“网格压页”中把移动预算从 12 件调到 13 件。32 张图标删到 16 张后，第一页空出 13 格。预算为 12 时仍需两页，预算为 13 时引擎会把第二页的 13 张图标移回第一页。即使放宽到 16 件，实际也只移动 13 件。
6. 切换“混合尺寸”，先点 **0 件**，再点 **1 件**。新版从两页减到一页，实际移动始终为零。方块、横条和竖条都是新增素材，调整它们的位置不会消耗预算。勾选保留项可检查两张旧图的坐标。
7. 选“37 件局部重排”，将预算从 0 件调到 1 件。32 张底部图标和两张原有卡片都不会移动。核对报告中的页数、下界、试排次数和最优性结论，再点“回放并校验”。只有引擎实际生成的方案才显示报告，导入图集不附带证明。
8. 试自己的项目时可按任意顺序导入旧版、新版目录。只载入一侧时，界面预览该版本，等待配对后才显示比较结果。完成一次比较后，再导入任一目录会开始新一轮比较。要连续比较同一旧版与多个新版，勾选“沿用当前旧版”再导入新版。重新导入旧版会清除此选项。
9. 只有旧版时，可以选中一个素材后替换同尺寸 PNG。下载的图集 ZIP 请先解压，再导入对应目录。

浏览器可能拦截连续下载。每次下载后先查看下载列表，再取下一项。若缺少文件，可在单独的标签页重新打开相同示例，只下载所需文件。使用自己的素材时请保留原页面和输入文件。

工作台右上角显示构建版本。单文件 HTML 已内嵌 MoonBit 布局与校验引擎。

## 定位发生变化的素材

打开[跨页合并中的宝石](https://kleinrat.github.io/AtlasPatch/?scene=merge&sprite=items%2Fgem-21.png)。旧版中 `items/gem-21.png` 在第 2 页的 (1, 1)，新版在第 1 页的 (53, 1)。点击旧版或新版的位置即可跳到对应页面，紫色边框标出该图占用的区域。界面页码从 1 开始，清单中的 `page` 从 0 开始。

检查自己的图集时，在素材列表输入完整 ID 或路径片段。默认显示发生变化的素材，勾选保留项后也能查找位置和图案都相同的素材。新增或删除的素材只在存在的一侧显示位置。

## 自助验证

| 可验证的行为 | 操作及观察结果 |
| --- | --- |
| 分块大小影响传输成本 | “局部换图”有 420 个变化像素。8 px 切出 7 块，16 px 切出 3 块，可直接比较实际字节数。 |
| 节省页面与节省流量的取舍 | “跨页合并”会退役一页；“位图字体”示例中发送完整新版更小；“相同版本”可跳过传输。 |
| 原始目录接入 | 在“接入自己的项目”中选择新旧素材目录，调整移动预算，然后在旧版上回放并校验。 |
| 跨语言互读 | 网页导出的补丁可交给根目录的 `cli/atlaspatch.py apply`；其 `patch` 子命令的输出也可在网页中载入。 |

## 接入已有 AtlasPatch

一份输入目录含有 `atlas.json` 与从零开始连续编号的 `page-0.png`、`page-1.png` 等文件。图集格式为 `{"format":"atlaspatch/1","layout":{"width":160,"height":128,"pages":1,"placements":[...]}}`，每个 placement 含 `id,page,x,y,w,h`。新旧页面的宽高须一致，页数可变，像素坐标从左上角起算。同一素材使用稳定的相对路径 ID。

从源码构建网页需要 Python 3.9 或更高版本。根目录的 `cli/engine.mjs` 是已编译引擎。源码开发后运行 `sh scripts/build.sh` 可更新引擎；在仓库根目录运行 `python3 studio/build.py` 可将其嵌入离线网页。需要核对旧版接口时，可用 `--atlaspatch` 指定可信的本地引擎文件。

## 命令行与复用

需要 Node.js 22 或更高版本。进入 `studio/` 目录执行，无需 npm install。以下输出文件和目录请使用新名称。

```sh
node cli/atlas-delta.mjs recommend examples/before examples/after
node cli/atlas-delta.mjs create examples/before examples/after update.atpatch
node cli/atlas-delta.mjs inspect update.atpatch
node cli/atlas-delta.mjs apply examples/before update.atpatch replayed
node cli/atlas-delta.mjs verify examples/before update.atpatch examples/after
node cli/atlas-delta.mjs compare examples/before examples/after
```

`create` 可追加 `auto`、`8`、`16`、`32` 或 `full`。命令失败时返回非零退出码。`recommend` 输出 `skip`、`patch` 或 `full` 及实际传输字节数，可以接入构建脚本。清单和 PNG 文件路径无关，正文 SHA-256 基于规范化布局和解码后的 RGBA。

```js
import fs from "node:fs/promises";
import path from "node:path";
import png from "./vendor/pngjs.cjs";
import Zip from "./vendor/jszip.cjs";
import { createKit } from "./src/atlas.mjs";

const kit = createKit(png, Zip);
const load = dir => kit.readAtlas(name => fs.readFile(path.join(dir, name)));
const before = await load("examples/before");
const after = await load("examples/after");
const patch = await kit.makePatch(before, after, "auto");
const restored = await kit.applyPatch(before, patch.bytes);
console.log(kit.delivery(patch, await kit.writeAtlas(after)));
console.log(await kit.identity(restored));
```

## 算法与衡量口径

- **像素比较**。逐页比较完整 RGBA，包含半透明像素和透明区域中的 RGB。通过稳定 ID 独立识别素材新增、删除、移动、换图及尺寸变化。
- **矩形生成**。将脏像素标入分块网格，把连续脏块合成水平段，再纵向合并相同跨度。固定策略保留分块边界。自适应策略另试逐片裁去四边的未变像素，以及包住全部变化的单框。按切片 PNG、ZIP 条目和清单记录的总字节数逐页择小。纹理规律变化时，裁小的 PNG 也可能更大。
- **补丁格式**。`.atpatch` 是 ZIP，包含 `patch.json`、完整目标布局、新旧内容指纹，以及需要覆盖的 PNG 矩形。新增页从透明页开始，退役页按目标页数移除。应用操作在旧版副本中进行，最后核对目标指纹。
- **完整性检查**。Python、Node 和离线工作台都检查清单、PNG 切片及未引用附件的 CRC32。普通 ZIP 的本地文件头、中央目录和解压内容必须一致。流式 ZIP 允许本地 CRC 留零，数据描述符可带或不带签名，其 CRC 和尺寸须与中央目录一致。任一成员校验失败都会中止回放。换回完好的补丁即可原路径重试，工作台保留上一次成功的回放。CRC 用来发现传输损坏，不能证明来源可信。
- **重名成员**。ZIP 中每个成员名只能出现一次，包括清单、PNG 切片和附加文件。查重区分大小写，`./patch.json` 和 `dir/../patch.json` 都会与 `patch.json` 冲突。即使内容相同，Python、Node 和离线工作台也会拒绝整个补丁。工作台保留上一次的回放结果，可以直接重试合法补丁。
- **成员路径**。清单和引用的切片须按原名放在 ZIP 顶层。即使没有同名成员，也拒绝以点段、空路径段、反斜线、盘符、绝对路径或 NUL 表示的名称。中央目录与本地文件头的名称字节须一致。Unicode Path 扩展不能把其他名称映射成清单或切片，反向也不允许。附加文件仍可用规范子目录，目录可保留末尾的单个斜线。未标记 UTF-8 且无有效 Unicode 路径时按 CP437 读取。
- **写入与变化**。“改变像素”指新旧对应图页中 RGBA 不同的位置，退役页也计入差异。“写入像素”只统计实际切片覆盖的目标像素。一个矩形可以覆盖未改变的像素。
- **PNG 压缩**。Studio 和 Node 为自适应策略选定切片后，对 1,024 至 1,048,576 像素的切片试一次 DEFLATE 默认策略（级别 6），实际更小时才替换原有 RLE 编码。完整新版的每页也做相同比较。固定分块和整页补丁保留原编码。第二次压缩要花时间，不改变矩形、RGBA 或上传量。
- **传输比较**。完整新版与补丁都以 ZIP STORE 保存 PNG，清单使用紧凑 JSON。建议取两份实际生成文件中较小的一份，版本一致时直接跳过。实测数值随素材、布局和格式变化。
- **适用范围**。当前支持未旋转、轴对齐的 PNG 图集。回放验证基于布局和解码像素。色彩配置、图像注释等 PNG 附带元数据不在还原范围内。

## 复现实验

以下命令在 `studio/` 目录运行。

```sh
python3 build.py
python3 build.py --arcade
node examples/generate.mjs
node --test tests/*.test.mjs
```

`examples/benchmark.csv` 含 10 个场景 × 5 种策略的实际生成结果，网格压页默认预算 13 件，混合尺寸及局部重排默认预算 1 件。`examples/before`、`examples/after` 和 `examples/sample-update.atpatch` 可直接用于 CLI 或导入工作台。测试覆盖随机页尺寸、含透明 RGB 的 RGBA、空页增删、布局变化、错误基线、损坏补丁、并发创建、命令行及工作台事件。工作台事件测试使用 DOM 和画布替身。跨语言回收测试需 Python 3.9+ 与 Pillow，缺少依赖时该项会标记为跳过。第三方实现及其许可证见 `vendor/`。
