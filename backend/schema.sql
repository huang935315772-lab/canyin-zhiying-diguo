-- 餐饮直营帝国 · 云存档表结构（Supabase / PostgreSQL）
-- 在 Supabase 项目的 SQL Editor 中整段执行一次即可。

create table if not exists public.game_saves (
  user_id    uuid not null references auth.users (id) on delete cascade,
  slot_key   text not null,               -- 存档槽位：auto / 1 / 2 / 3 ... 与游戏内 dct_save_<slot> 对应
  payload    jsonb not null,              -- 完整存档内容，即游戏 buildSavePayload() 产出的对象
  digest     text,                        -- 存档摘要（对应游戏内 _saveDigest），用于判断云端/本地谁更新
  game_day   integer,                     -- 冗余字段：存档内游戏天数，方便以后做排行榜/列表展示
  updated_at timestamptz not null default now(),
  primary key (user_id, slot_key)
);

alter table public.game_saves enable row level security;

-- 每位玩家只能读写自己的存档
create policy "read own saves"
  on public.game_saves for select
  using (auth.uid() = user_id);

create policy "insert own saves"
  on public.game_saves for insert
  with check (auth.uid() = user_id);

create policy "update own saves"
  on public.game_saves for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "delete own saves"
  on public.game_saves for delete
  using (auth.uid() = user_id);
