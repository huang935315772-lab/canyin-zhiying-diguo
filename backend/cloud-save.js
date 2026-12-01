/* 餐饮直营帝国 · 云存档模块（Supabase）
 *
 * 设计原则：本地存档永远优先可用，云存档是同步层。
 * - 游戏现有存档逻辑（localStorage: direct_chain_tycoon_v2 / dct_save_<slot>）不改动；
 * - 本模块在 writeSaveSlot / 自动存档成功后，把同一份 payload 异步推到云端；
 * - 登录后先拉云端存档，按 updated_at / digest 与本地比较，新的一方覆盖旧的一方，
 *   覆盖前把本地旧档备份到 direct_chain_tycoon_corrupt_backup 同级的键，避免误覆盖丢档。
 *
 * 使用前：把下面两个常量替换为自己 Supabase 项目的值（Project Settings > API）。
 * anon key 是公开键，安全靠数据库 RLS 策略（见 schema.sql），不要放 service_role 密钥。
 */
const SUPABASE_URL = 'https://privqohqybglepkherpw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_jAAVQA89CIX8DwoIfshrhQ_pV2Jww0c';

// 通过 CDN 引入官方 SDK 后可用：<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// 若不想引入 SDK，可把本模块的请求改写为 fetch 直调 REST / Auth 接口。
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const CloudSave = {
  user: null,

  async init() {
    if (!sb) return;
    const { data } = await sb.auth.getSession();
    this.user = data.session ? data.session.user : null;
    sb.auth.onAuthStateChange((_e, session) => {
      this.user = session ? session.user : null;
    });
  },

  // 邮箱魔法链接登录（免密码，后续可换成手机号/微信等）
  async signInWithEmail(email) {
    return sb.auth.signInWithOtp({ email });
  },

  async signOut() {
    return sb.auth.signOut();
  },

  // 上传一个槽位。payload 必须是游戏 buildSavePayload() 产出的对象（可 JSON 序列化）
  async push(slotKey, payload, digest, gameDay) {
    if (!sb || !this.user) return { skipped: true };
    return sb.from('game_saves').upsert({
      user_id: this.user.id,
      slot_key: String(slotKey),
      payload,
      digest: digest || null,
      game_day: typeof gameDay === 'number' ? gameDay : null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,slot_key' });
  },

  // 拉取当前用户全部槽位
  async pullAll() {
    if (!sb || !this.user) return { data: [] };
    return sb.from('game_saves')
      .select('slot_key, payload, digest, game_day, updated_at')
      .order('updated_at', { ascending: false });
  },

  async remove(slotKey) {
    if (!sb || !this.user) return { skipped: true };
    return sb.from('game_saves')
      .delete()
      .eq('user_id', this.user.id)
      .eq('slot_key', String(slotKey));
  },
};

window.CloudSave = CloudSave;
