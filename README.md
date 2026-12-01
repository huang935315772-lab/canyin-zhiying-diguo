# 餐饮直营帝国

真实连锁模拟经营游戏：单文件餐饮连锁模拟，日内损益按 250ms 连续结算，配合实时经营时钟、38 城真实省界战略地图与月度年度经营总表。

## 当前版本

- **V20（云存档版）** - 2026-12-01
- 最新版入口：[`index.html`](index.html)（始终为最新版）
- 本版存档：[`versions/v20/index.html`](versions/v20/index.html)

## 仓库结构

```text
.
├── index.html          # 最新版游戏（只替换，不改名）
├── versions/           # 历史版本存档，放进去后不再修改
│   ├── v19/
│   │   └── V19.html
│   └── v20/
│       └── index.html
├── backend/            # 云存档后端（Supabase 表结构与方案）
├── CHANGELOG.md        # 版本更新日志
├── VERSIONING.md       # 版本迭代流程
└── README.md
```

## 版本迭代流程

所有新版本按 [`VERSIONING.md`](VERSIONING.md) 执行，共六步：

1. **开发新版本**：在现有版本基础上修改，完成新功能、UI、修复；
2. **完整测试**：检查白屏、报错、核心经营逻辑、存档、手机端；
3. **版本归档**：测试通过的 HTML 保存到 `versions/vXX/index.html`（如 `versions/v20/index.html`）；
4. **更新最新版本**：正式发布版更新到根目录 `index.html`；
5. **更新日志**：在 `CHANGELOG.md` 记录新增、调整、修复、已知问题；
6. **发布 GitHub Release**：含版本号、发布日期、更新说明、可下载文件。

旧版本永远保留在 `versions/` 中，可随时找回，不会与新版互相覆盖。

## 版本历史

| 版本 | 日期 | 说明 | 存档 |
| --- | --- | --- | --- |
| V20 | 2026-12-01 | 云存档版：邮箱登录 + 主存档自动同步云端 | [versions/v20/index.html](versions/v20/index.html) |
| V19 | 2026-12-01 | 秒级实时版，单文件首次入库 | [versions/v19/V19.html](versions/v19/V19.html) |
