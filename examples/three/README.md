# 在 Three.js 中保留材质，替换图集页

[适配器](atlas.mjs)在同一个 WebGL 2 上下文里将图页交给 Three.js 的 `ExternalTexture`。一个资源 ID 对应一个可复用的纹理视图，多个视图可采样同一张物理纹理。搬动后只改对应的纹理引用、偏移和缩放。删除的 ID 要从场景移走，即使原位置已由同样的颜色填充。

## 运行独立检查

在完整源码根目录运行。需要 Node.js、npm、Python 3.9+ 和本机支持 WebGL 2 的 Chrome 或 Chrome for Testing。最后一个参数替换为浏览器可执行文件路径。脚本在回环地址提供测试页和本地模块，并用临时浏览器配置运行。

```sh
npm ci --ignore-scripts --prefix examples/three
python3 tests/webgl_three.py /path/to/chrome
```

[测试页](../../tests/webgl_three.html)使用真实的 WebGLRenderer、平面网格、材质和离屏渲染目标。它拦截纹理写入，读回整幅画面，与逐件绘制的参照像素比较。首帧上传 16,384 B。清仓时跨页复制 8,192 B，上传 0 B。在已经清仓的两页上改一个图标，只重建一页，复制 3,840 B，上传 256 B。重复应用时两种写入都为零，仍会读回。另验中途取消、暂存少 1 B、被删除的纹理视图以及模拟丢失和恢复上下文。要求浏览器提供 WEBGL_lose_context。

## 接入方式

下例以本目录为基准，应用需能解析 `three`，并提供已创建的 `renderer`。使用 [WebGL 2 示例](../webgl/migration.md)的目标对象。真实应用可在两次渲染之间每帧执行一次 `advance()`，在 `done` 之前继续绘制上次已提交的场景。

```js
import * as THREE from "three";
import * as core from "../../cli/engine.mjs";
import { cargoCatalog } from "../webgl/migration-scene.mjs";
import { createThreeAtlas } from "./atlas.mjs";

const catalog = cargoCatalog(core);
const atlas = createThreeAtlas(renderer, core);
const tx = await atlas.begin(catalog.full, {frameBytes: 1024, frameCalls: 4});
while (!tx.advance().done) {}
const material = new THREE.MeshBasicMaterial({ map: atlas.texture("C00") });
```

纹理按原始 RGBA8 读取，行首在上，使用默认 PlaneGeometry 的 UV。测试使用无色调映射的离屏目标，未验证其他色彩空间、定制着色器和 WebGPU。不要单独释放或改写共享的图页。上下文丢失时阻止事件默认行为并调用 `atlas.contextLost()`，在 Three.js 恢复完成后对 `await atlas.restore()` 返回的事务继续执行到提交。应用退出时释放材质和几何体，调用 `atlas.dispose()`。

本仓库只提供适配和检查程序。按[锁文件](package-lock.json)单独安装 [Three.js](https://github.com/mrdoob/three.js/tree/r185) 0.185.0，版权归 three.js authors，使用 MIT 许可，许可文本随安装包提供。未将依赖源码或示例画面打入 AtlasPatch 库。本例由 AtlasPatch 开发者实现，不代表上游采用或性能承诺。
