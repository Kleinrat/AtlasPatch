# 星港速递

一个可离线运行的 WebGL 2 飞行游戏。飞船、晶体和空间站使用本例生成的 RGBA 图。背景天空用 Canvas 2D 绘制。游戏通过 AtlasPatch 的公共 JS 桥接调用 MoonBit 求解器，无外部 CDN。

在仓库根目录运行 `python3 studio/build.py --arcade`。用桌面浏览器打开 `studio/AtlasPatch-Arcade.html`。也可在 studio 目录运行 `python3 -m http.server 8080 --bind 127.0.0.1`，访问[本机演示](http://127.0.0.1:8080/AtlasPatch-Arcade.html)。需要 WebGL 2 和 Web Crypto。图形上下文不可用时页面会提示原因，普通 Studio 和命令行仍可独立使用。

## 试飞

1. 观察自动领航接取晶体，或用上下键、触摸拖动接管。暂停只冻结航行。应用更新会保留当前分数、连击和驾驶模式。
2. 使用默认的“薄荷号”和“优先保持坐标”。比较两条路径的传输量、移动件数与页数。查看橙色上传框，再点“对比整页上传”。
3. 保持薄荷号，改选“优先节省显存”。把末页 4 个晶体移入第一页，释放一张 128 × 192 的 RGBA8 纹理。再次应用相同设置，确认传输和上传都是 0 B。
4. 切换至“星环站”，观察原有素材的重用、新页初始化和场景变化。可导出 JSON 留存候选成本、布局指纹、上传矩形、对照计时与近期帧间隔。要重现初始布局，刷新网页。“重开”只重置游戏进度。

## 在另一个渲染器中使用

`textures.mjs` 与玩法无关。把图集交给独立纹理管理器，传入已验证、后续不再修改的布局与 RGBA8 页面。`atlas.images[i].data` 必须为紧密排列的 Uint8Array，原点位于左上。这里的 kit 和 core 与 Studio 共用实现。

```js
import * as core from "../../cli/engine.mjs";
import {createKit} from "../../studio/src/atlas.mjs";
import {textureBank} from "./textures.mjs";

const kit = createKit(window.png, window.JSZip, core.validate_json, core.regions_json);
const bank = textureBank(gl, kit, core);
bank.prepare(initial)();
const replay = await kit.applyPatch(initial, patchBytes);
const commit = bank.prepare(replay, {tile: 4, callCost: 256, maxCalls: 32});
const plan = commit();
bank.verify();
draw(replay.layout, page => bank.texture(page));
```

示意代码由调用方提供 WebGL 2 上下文、PNG 和 ZIP 模块、初始图集、补丁与绘制函数。若只生成上传计划，可用 `texturePlan(kit, core, old, next, options)`。在渲染器切换布局的同一帧提交更新。即使没有脏像素，也必须更新坐标。每个提交函数只能用一次。执行失败后，应用应重新加载当前可信图集。退出时调用 `bank.dispose()`。

## 如何解释数字

- 后台 Worker 依次试排 0 至 4 件移动预算。每个唯一布局均编码为补丁与全包，调用 `choose_update`，回放被选交付物，再核对指纹。禁止 Worker 的环境尝试主线程回退。字节数按生成的 ZIP 实测，交付在内存中完成。
- MoonBit 的 `plan_uploads` 首先合并连续脏块，再按顺序对每组最多 32 个矩形做动态规划。目标是写入字节数加上调用次数乘以每次调用的等价字节成本，默认 256。另比较覆盖全部变化的单框。超过每页调用上限时选单框。合并可包含未变的像素，多个框可重叠。每次都从同一份完整目标读取。这里没有任意矩形分组的全局最优保证。
- 复用已有纹理，新增或改尺寸时分配 RGBA8 基础层，整页初始化。退役页直接释放。上传通过 `UNPACK_ROW_LENGTH` 和偏移读取，不切出中间图。每次恢复绑定、行跨度、翻转和预乘状态。本例采用最近邻采样，不生成 mipmap。
- 基础层大小按页数 × 页宽 × 页高 × 4 计算，未含驱动占用、后台缓冲或对照测试的临时纹理。上传量是所有调用传入的有效 RGBA 字节，下载量按选中的文件计算。两者独立。
- 对照在专用纹理上还原相同基底，交替运行按需与整页策略。各预热 1 次，再测 12 次。每轮用 `gl.finish()` 等待完成，记录 CPU 侧经过时间，含状态切换、分配与同步，排除脏区计算、PNG 编解码和随后逐页读回。帧间隔由最近 120 次有效动画回调计算，暂停及页面隐藏期间停采。读回和同步仅用于核验，正常游戏可以省略。
