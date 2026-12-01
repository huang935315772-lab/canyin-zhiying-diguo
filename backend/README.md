# 云存档（后端）

目标：存档不再只存在浏览器本地，换设备、清缓存后登录即可找回。

## 现状（V19）

游戏存档全部在本地，已摸清结构：

| 内容 | 位置 |
| --- | --- |
| 主存档 | `localStorage` 键 `direct_chain_tycoon_v2` |
| 手动存档槽 | `localStorage` 键 `dct_save_<slotKey>`，值为 `JSON.stringify(buildSavePayload())` |
| 自动存档开关 | `dct_auto_save` |
| 损坏备份 | `direct_chain_tycoon_corrupt_backup` |
| 关键函数 | `buildSavePayload()`、`writeSaveSlot()`、`readSaveSlot()`、`saveGame()`、`loadGame()`、`validateSaveData()`、`migrateSaveData()` |

另有 IndexedDB 镜像（`_idbSaveMirror`）。

## 方案（Supabase）

前端不变（GitHub Pages 静态托管），后端用 Supabase：自带账号登录、PostgreSQL 数据库和接口，免费额度足够起步，不用自己运维服务器。

文件：

- `schema.sql` — 云存档表 `game_saves`（按 用户 × 槽位 存一份完整 payload）+ RLS 行级安全策略（每人只能读写自己的档）
- `cloud-save.js` — 前端云存档模块：登录、上传、拉取、删除；本地存档逻辑不动，云端只做同步

## 同步规则

1. 未登录：与现在完全一致，只存本地；
2. 保存时：先写本地（现有逻辑），成功后异步把同一 payload 推云端，推失败不影响游戏；
3. 登录时：拉云端全部槽位，与本地按 `updated_at` / 存档摘要比较，新的一方为准；覆盖本地前先备份本地旧档；
4. 冲突（两台设备都改过）：默认取更新时间较新的一份，并保留被覆盖一方的备份，可人工恢复。

## 落地步骤

1. 注册 Supabase 并新建项目；
2. 在项目 SQL Editor 执行 `schema.sql`；
3. 把项目 URL 和 anon key 填入 `cloud-save.js` 顶部常量；
4. 在游戏 HTML 中引入 Supabase SDK 与 `cloud-save.js` 的内嵌版本，在 `writeSaveSlot` / 自动存档后调用 `CloudSave.push(...)`，在存档界面加登录与“云端恢复”入口；
5. 按 `VERSIONING.md` 流程完整测试（重点：存档保存/读取、旧档兼容、手机端）后发布新版本。

## 安全说明

- 前端只能放 anon key（公开键），权限靠 RLS 策略收口；`service_role` 密钥绝不能进前端或仓库；
- 存档内容是玩家自己的游戏数据，不含支付等敏感信息；后续做排行榜时，分数需服务端校验，不能直接信任前端上报。
