# AtlasPatch Studio

AtlasPatch 的离线图集补丁工作台。旧版和新版可以来自游戏背包、界面工具栏或位图字体。工具读入两版已打包的图集，导出可以回放的局部 PNG 补丁，并按实际字节数判断发送补丁还是完整新版。

## 一分钟试用

1. 解压后在 Mac 或 Windows 的现代浏览器中打开 `AtlasPatch-Studio.html`。内置样例和补丁功能都可离线使用。
2. 保持默认“局部换图”，在右图查看红色的像素变化和绿色的传输矩形。点击“比较五种策略”，观察小矩形数量对字节数的影响。
3. 点击“回放并校验”，下载回放结果。回放从旧版和补丁开始计算，校验目标布局与所有 RGBA 像素。PNG 编码及文件时间戳可以与输入不同。
4. 切换“位图字体”，查看完整新版更小的例子。切换“相同版本”，传输建议为 0 B。另有跨页合并、扩充背包、整套换肤及界面图标样例。
5. 试自己的项目时可按任意顺序导入旧版、新版目录。只载入一侧时，界面预览该版本，等待配对后才显示比较结果。也可以只导入旧版，选中一个素材后替换同尺寸 PNG。下载的图集 ZIP 请先解压，再导入对应目录。

工作台随 AtlasPatch 0.4.0 一起构建，默认内嵌本仓库的 MoonBit 布局与校验引擎。解压发行 ZIP 后即可使用；从源码运行 `python3 studio/build.py` 可重新生成 HTML。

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

从源码构建网页需要 Python 3.9 或更高版本。根目录的 `cli/engine.mjs` 是已编译引擎。源码开发后运行 `sh scripts/build.sh` 可更新引擎；在仓库根目录运行 `python3 studio/build.py` 可将其嵌入网页。需要核对旧版接口时，可用 `--atlaspatch` 指定可信的本地引擎文件。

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
- **矩形生成**。将脏像素标入分块网格，把连续脏块合成水平段，再纵向合并相同跨度。每个矩形保存为 PNG。自适应策略逐页比较四组候选矩形，计入切片 PNG、ZIP 条目和清单记录的大小。
- **补丁格式**。`.atpatch` 是 ZIP，包含 `patch.json`、完整目标布局、新旧内容指纹，以及需要覆盖的 PNG 矩形。新增页从透明页开始，退役页按目标页数移除。应用操作在旧版副本中进行，最后核对目标指纹。
- **写入与变化**。“改变像素”指新旧对应图页中 RGBA 不同的位置，退役页也计入差异。“写入像素”只统计实际切片覆盖的目标像素。一个矩形可以覆盖未改变的像素。
- **传输比较**。完整新版 ZIP 与补丁都用同一 PNG 编码以及 ZIP STORE，清单使用紧凑 JSON。建议取两份实际生成文件中较小的一份，版本一致时直接跳过。实测数值随素材、布局和格式变化。
- **适用范围**。当前支持未旋转、轴对齐的 PNG 图集。回放验证基于布局和解码像素。色彩配置、图像注释等 PNG 附带元数据不在还原范围内。

## 复现实验

以下命令在 `studio/` 目录运行。

```sh
python3 build.py
node examples/generate.mjs
node --test tests/*.test.mjs
```

`examples/benchmark.csv` 含 7 个场景 × 5 种策略的实际生成结果；`examples/before`、`examples/after` 和 `examples/sample-update.atpatch` 可直接用于 CLI 或导入工作台。测试覆盖随机页尺寸、含透明 RGB 的 RGBA、空页增删、布局变化、错误基线、损坏补丁、并发创建、命令行及工作台事件。工作台事件测试使用 DOM 和画布替身。第三方实现及其许可证见 `vendor/`。
