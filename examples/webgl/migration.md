# 星港货栈 · WebGL 2 跨页迁移

这个独立示例复用[星港速递](README.md)的 WebGL 2 渲染器。传送带始终绘制清仓时保留的 32 件货物。图标来自当前提交版本的真实纹理。背景和页面缩略图用 Canvas 2D 展示。

## 运行

在 0.8.3 完整源码根目录执行。源码附带已编译的 JS 引擎，构建网页只需 Python 3.9+。已解压完整发行包时可跳过构建。第二条命令用 Node.js 22+ 做回归测试。改过 MoonBit 源码时，先用 `sh scripts/build.sh` 更新引擎。

```sh
python3 examples/webgl/build_migration.py
node --test studio/tests/migration.test.mjs
```

打开 `out/AtlasPatch-Migration.html`，或运行 `python3 -m http.server 8080 --bind 127.0.0.1 --directory out`，访问[本机货栈](http://127.0.0.1:8080/AtlasPatch-Migration.html)。页面无需联网，需要 WebGL 2、Web Crypto 和支持 `structuredClone` 的浏览器。构建时可用 `--output` 指定输出路径，用 `--atlaspatch` 指定可信引擎文件、源码目录或源码 ZIP。

## 一分钟看完两种更新

1. 在顶部点“运行对比”。两边从同一批 64 件货物出发，清仓后各保留 32 件。默认最多搬动 2 件。观察 C00 和 C16 的去向，等三行都出现“逐字节一致”。第一行保留物理页前缀，整页从 CPU 上传。第二行允许回收任意页，优先复制旧纹理。第三行把第二行的目标再应用一次，仍须读回校验。
2. 改选“清仓并换色”，再点“运行对比”。C00 变色，需要上传 8 × 8 × 4 = 256 B。其余 31 件从旧纹理复制，共 7,936 B。两次演练都直接从满仓出发。
3. 把“最多搬动”改成 0 件和 30 件，分别运行。前者两边都无法释放页面。后者两边都能留下两页，两种布局分别要搬 30 件和 2 件。切换参数时只显示新布局的预览，清空上一轮的实测值。点“取消对比”或遇到读回失败时，也会清空未完成的对比。

默认清仓的预期结果如下。新建暂存是同时新增的 RGBA8 纹理基础层。两边都要在切换前保留 16,384 B 原页。按单次更新计算，固定页和自由页的基础层峰值分别为 32,768 B 和 24,576 B。

| 更新方式 | 页数 | 搬动 | GPU 复制 | CPU 上传 | 新建暂存 | 校验读回 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 固定页全量上传 | 4 | 0 | 0 B | 16,384 B | 16,384 B | 16,384 B |
| 自由页迁移 | 2 | 2 | 8,192 B | 0 B | 8,192 B | 8,192 B |
| 重放自由页更新 | 2 | 0 | 0 B | 0 B | 0 B | 8,192 B |

[场景生成器](migration-scene.mjs)对同一份清单、相同的搬动预算分别调用 MoonBit 的 `layout_report_json` 和 `reclaim_json`。按物理页 ID 和页内坐标重新统计搬动件数，并逐件对照原图或指定换色后的参照像素。仅稠密索引变化不计搬动。小图为 CPU 生成的目标页预览，斜线表示被释放的物理页。

[对比执行器](migration-compare.mjs)在下方传送带的 WebGL 2 上下文中使用独立的纹理库。先实际载入四页满仓，供两种方式共用。全量路径把每张目标页视为一个矩形，连透明空隙一起传入新纹理，验证后释放。自由页路径从同一满仓生成迁移计划，提交后再重放。每帧至多 1 KiB、4 次传输。每一行都在整页读回与目标逐字节一致后才显示字节数。首次载入的上传和读回各为 16,384 B，不计入表格。对比取消或设备中断后，传送带只恢复自己的最后成功版本。

这里同时改变了页回收方式和像素传输策略。页数差异来自布局，CPU 上传差异还受整页上传、透明空隙和旧纹理复制影响。即使只有两件改变位置，重建两张完整新页仍需复制其余不动的图标。字节数衡量 API 的矩形载荷，无法据此判断帧耗时。峰值按单条路径计算，另有传送带、CPU 镜像和驱动开销。要隔离复制策略的影响，可在下方固定同一清仓布局，分别允许和关闭复制。

## 在传送带上验证分帧更新

下方控制区独立运行，清仓的搬动预算固定为 2 件。每帧上限、允许复制和目标图集只对这里生效。

1. 点击“下一格”暂停传送带，记下像素位置。此时 4 张 32 × 32 的 RGBA8 页各有 16 个 8 × 8 图标。清仓要保留的数量依次为 1、1、15、15。相同的两件搬动预算下，固定页方案需要 4 页，自由页方案把前两页各一件搬到后两页，保留物理页 309 和 412。下方同时显示物理 ID 和提交版本的稠密索引。
2. 保留默认的每帧 128 B、1 次调用，点“应用更新”，在进度条走完前点“取消”。页表和画面应保持原样。再次应用，等 2 页纹理读回一致。再应用同一个目标，检查复制和上传都为 0 B。继续滚动，检查位置接续。
3. 切到“换色”，点“应用更新”。迁移期间点“模拟上下文丢失并恢复”。扩展可用时，页面用最后成功的版本重建纹理，单列恢复上传量。再点“应用更新”完成换色。真实断开后若浏览器没有恢复上下文，页面会保持等待。
4. “连发 3 次”依次提交清仓、补货和换色三个完整目标。清仓继续执行，等待中的补货被换色替换。正常情况下显示 3 次请求、替换 1 次、提交 2 次。若清仓中途丢失上下文，先恢复上次提交的版本，再处理仍在排队的换色。已开始的半次迁移会被丢弃。点“取消”同时清除正在处理和排队的目标。
5. 要看 CPU 上传基线，先关闭复制并应用“补货”，然后保持关闭并应用“清仓”。下表中的操作按从上到下的顺序执行，连发演练可单独进行。

| 成功操作 | GPU 复制 | CPU 上传 | 校验读回 | 新增基础层 |
| --- | ---: | ---: | ---: | ---: |
| 从 4 页开始清仓 | 8,192 B | 0 B | 8,192 B | 8,192 B |
| 再次清仓 | 0 B | 0 B | 8,192 B | 0 B |
| 清仓后换色 | 3,840 B | 256 B | 8,192 B | 4,096 B |
| 关闭复制后补货 | 0 B | 16,384 B | 16,384 B | 16,384 B |
| 关闭复制后清仓 | 0 B | 8,192 B | 8,192 B | 8,192 B |

数字按实际提交的矩形宽 × 高 × 4 统计。一次只显示当前目标的累计值，取消时保留该次已完成的帧数据。每帧上限合并计算 `copyTexSubImage2D`、`texSubImage2D` 和 `readPixels`。重复请求仍会读回校验。初始载入和恢复使用独立预算，每帧 32 KiB、128 次传输。暂存只含本次需新建的 RGBA8 基础层，切换前旧页仍占用显存。清仓期间旧页和新页合计 24 KiB，提交后保留 8 KiB。复制 8,192 B 包括重建影子页时未搬动的图标。

## 真实浏览器回归

在有可用 GPU 和独立 Chrome for Testing 的机器上，用可执行文件路径替换首个参数。运行时只使用临时配置和绑定到 127.0.0.1 的服务。

```sh
python3 tests/webgl_migration.py "/path/to/Google Chrome for Testing" out/AtlasPatch-Migration.html
```

脚本以原始字节加载离线页面，在同源测试页里独立记录 WebGL 2 调用，检查帧上限、读回结果、取消和版本切换。暂停时还会在绘制完成后立即读取画布，逐字节比较清仓前后画面。测试刻意改坏读回数据以验证回滚，并通过 `WEBGL_lose_context` 分别打断单次更新、连发更新和独立对比。对比测试另外核对五档清仓预算和一次换色，要求实际传输量与表格一致，正常对比前后暂停的传送带版本、页数、位置和帧像素保持不变。浏览器缺少该扩展时，完整回归会失败，普通迁移仍可单独使用。输出 JSON 包含浏览器、可取得的渲染后端、HTML SHA-256 和各次实测量。Node 测试用软件模拟设备，补充上下文丢失事件延迟、目标缓冲被调用者修改、过期版本、错键、零空隙、物理页换序和尺寸变化等路径。

## 接入渲染循环

[`migration.mjs`](migration.mjs) 只依赖 WebGL 2 和 [MoonBit 迁移接口](../../docs/migration-core.md)。渲染器将每代 `layout.placements[i].page` 当作稠密索引，用 `page_ids[page]` 查询物理 ID。下面的 `gl`、`initial`、`draw` 和 `rebuildRenderer` 由宿主提供。

```js
import * as core from "../../cli/engine.mjs";
import {migrationBank,migrationQueue} from "./migration.mjs";

const bank=migrationBank(gl,core);
const queue=migrationQueue(bank);
const limits={frameBytes:65536,frameCalls:8,maxStagingBytes:"4194304"};
queue.submit(initial,limits,"initial");
function tick(){
  if(!gl.isContextLost()){
    try{
      const step=queue.advance();
      if(step?.done)console.log(step.generation,step.tag,step.total);
    }catch(error){console.error(error);}
    if(bank.current)draw(bank.current.layout,bank.texture);
  }
  requestAnimationFrame(tick);
}
gl.canvas.addEventListener("webglcontextlost",event=>{
  event.preventDefault();
  queue.contextLost();
});
gl.canvas.addEventListener("webglcontextrestored",()=>{
  rebuildRenderer();
  queue.restore(limits);
  if(!queue.busy)queue.submit(initial,limits,"initial");
});
requestAnimationFrame(tick);
```

- 每个 `queue.submit(target,options,tag)` 需要完整目标。图集形如 `{layout,page_ids,images,keys?}`，每张图片为 `{width,height,data:Uint8Array}`，左上为原点，RGBA8 按行紧密排列。空隙必须全部为零。运行时保留私有像素副本，逐个矩形计算 SHA-256，包含透明像素的 RGB。若提供 `keys`，它必须是按素材 ID 索引的对象，值为对应原始矩形的 64 位小写十六进制摘要。提交前会再将目标纹理与 CPU 像素逐字节核对。
- 排队只保留最新完整目标，不能直接用于前后依赖的增量补丁。应先把补丁回放为完整目标。每帧调用一次 `advance()`。准备期间或空闲时返回 `null`，执行时返回当帧 `frame` 与累计 `total`。准备和执行错误在 `advance()` 抛出。上下文丢失前若还没有任何提交，也没有排队目标，恢复后须重新提交初始图集。
- 只需要单次更新时，可直接 `const job=await bank.begin(target,options)`，每帧调用一次 `job.advance()`，直至 `done`，取消用 `job.cancel()`。成功后旧任务不能再次执行。需要防止异步生成的旧目标覆盖新结果时，把生成前的 `bank.current.generation` 传入 `options.ifGeneration`。恢复、重复应用和普通提交都会递增版本。同一实例请让队列独占事务，或只用单次接口。退出时先取消队列，再调用 `bank.dispose()`。
- 每次 `advance()` 都在返回前恢复宿主的读帧缓冲、打包和解包缓冲以及像素存储设置。纹理库独占其页面，渲染器只采样，不应自行改写或跨版本继续使用退役的纹理句柄。页面大小变化时基于空布局重新上传。运行时在内存中保存最近一次成功的目标，刷新页面后不再保留。
- 单帧预算只限制上述三种像素传输。CPU 快照、摘要、规划、纹理分配、驱动内部开销和绘制命令另计。逐字节读回可能造成 GPU 同步等待，字节上限无法保证固定帧时长。
