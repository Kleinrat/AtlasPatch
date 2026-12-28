# pygame-ce 车队的图集热更新

24 辆车分六条车道行驶。用坐标命中测试选中 `van-00`，筛选后它从物理页 100 搬到 103，再收到优先配送的红色涂装。车的位置、速度和选中对象都由 pygame-ce 保留。图集只负责提供每辆车当前的图像。

## 复现

从完整源码根目录运行，需要 Python 3.9+、Node.js 22+。推荐在独立 Python 环境安装，`pygame` 和 `pygame-ce` 占用同一个导入名。已含配套引擎时无需编译。改过 MoonBit 源码时先用 `sh scripts/build.sh` 更新引擎。

```sh
python3 -m pip install -r requirements.txt pygame-ce==2.5.6
python3 examples/pygame_ce/run.py
```

第二条命令无需联网、显示器或音频设备。它打印 JSON，任一检查未通过便以非零退出。要看图，另执行 `python3 examples/pygame_ce/run.py --frames out/fleet` 将六张已校验的 PNG 写入新目录。成功后才交付该目录，失败时可用原路径重试。将 `dispatch.png`、`repeat.png` 和 `hidden-rgb.png` 对照，画面应完全相同。

## 接入已有精灵组

[适配器](sprite_atlas.py) 只需同步的 `request(command, payload)` 回调。仓库现有 [engine_session](../../cli/atlas_io.py) 通过同一 Node 进程调用 MoonBit 的 [refresh_grid](../../docs/refresh-grid.md) 和 [plan_migration](../../docs/migration-core.md)。以下片段可放在 [run.py](run.py) 的主入口之前，在同一会话中连续调用 `refresh`。

```python
with engine_session() as request:
    atlas = SpriteAtlas(request, (96, 64), (32, 32))
    atlas.refresh({"van-00": icon(0), "van-01": icon(1)})
    van = Van(atlas, "van-00", 0)
    group = pg.sprite.LayeredUpdates(van)
    group.update()
    receipt = atlas.refresh({"van-00": icon(0, priority=True)}, move_budget=1)
    group.draw(road())
    print(receipt["upload_bytes"], van.rect)
```

- 每轮提供完整的 `ID → Surface` 映射。示例支持等大、每通道 8 位的 32 位图块，要求逐像素透明、不设色键和额外整体透明度。加载前单独核验默认 32 位 Surface 在半透明背景的合成，拒绝 16 位有损格式并检查旧图块仍可用。非默认通道排列绘制时可能因 SDL 取整差异而有一档偏差。像素内容键用全部 RGBA8 字节的 SHA-256 计算，包含透明处的 RGB。适用于可信本地引擎与素材。
- 在两帧间同步更新。先给新页分配清零缓冲，按计划用 [Surface.blit](https://pyga.me/docs/ref/surface.html#pygame.Surface.blit) 执行原始字节复制。Pillow 另从所有原图完整重建目标，供上传和逐页核验。任一步失败就保留旧图集。执行成功后依据 `receipt["grid"]["removed"]`、`added` 维护精灵组，保留其余对象。
- `Van.image` 每次按 ID 读取当前 `atlas[key]`，返回与页共享内存的只读用途子图。请勿写入或跨版本缓存。迁移时关闭混合，绘制子图时启用逐像素透明。每次 [LayeredUpdates.draw](https://pyga.me/docs/ref/sprite.html#pygame.sprite.LayeredUpdates) 都从实际提交的图集采样。对照路径只用原始单车图像和按时刻直接算出的位置，逐个绘制，绕开图集和精灵组。

## 一次回放

每页 96 × 64，每格 32 × 32。每辆车的原始图块、整页像素以及 33 帧 432 × 272 的整幅画面均逐字节核对。右栏另开一套图集，按同样输入设 `allow_copy=False` 并实际执行。两条路径都保留没变化的整页。

| 操作 | 物理页号 | 旧页复制 B | 原图上传 B | 禁用复制时上传 B |
|---|---|---:|---:|---:|
| 首次载入 24 辆车 | 100、101、102、103 | 0 | 98,304 | 98,304 |
| 筛选 12 辆，搬动 2 辆 | 102、103 | 24,576 | 0 | 24,576 |
| 移除 21 号、新增 24 号、00 号换色 | 102、103 | 16,384 | 8,192 | 24,576 |
| 重复调度 | 102、103 | 0 | 0 | 0 |
| 仅改 06 号一个透明像素的 RGB | 102、103 | 20,480 | 4,096 | 24,576 |
| 新增 25 号 | 102、103、104 | 0 | 4,096 | 4,096 |

- 筛选后 12 辆车的逻辑位置全部改变，仅 00 和 06 号改变物理位置。锁定的 13 号所在的物理页 102 被整页复用。扩容时分配 104。重复调度的迁移调用和新增暂存均为零。
- 筛选前分别把暂存预算限制到 24,575 B、篡改一次复制的源坐标、指示向复用页写入。三次均检查拒绝原因、旧页、选中对象的图像与重新绘制的完整画面，再重试有效更新。
- 表中数字按实际迁移 `blit` 返回的矩形面积 × 4 统计。“上传”指从新原图拼成的参考页写入 CPU 图集。这里没有 GPU 上传或网络传输。核验、原图重建、内存分配和每帧绘制另计。此例展示数据来源的变化，未测耗时收益。

测试环境为 macOS arm64、moonc 1.0.0-rc3、Node.js 24.24.0、Python 3.12.14、[Pillow 13.0.0](https://pypi.org/project/pillow/13.0.0/)（MIT-CMU）、[pygame-ce 2.5.6](https://pypi.org/project/pygame-ce/2.5.6/)（LGPL-2.1-or-later，SDL 2.32.10，[上游源码](https://github.com/pygame-community/pygame-ce/tree/a17caaef2ae155713b0f6de77cbb4998446e8b2e)）。依赖由使用者安装。车与道路由本例用绘图 API 生成。此例为 AtlasPatch 编写的下游集成测试，无上游采纳或外部用户试用记录。
