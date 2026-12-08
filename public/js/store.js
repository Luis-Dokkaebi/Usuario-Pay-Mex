// Persistencia con patrón repositorio: Supabase cuando /api/config entrega URL y
// anon key; localStorage en caso contrario. Nunca se usa service_role en el cliente.

const LS_KEY = 'paymex:v1';
const SUPABASE_ESM = 'https://esm.sh/@supabase/supabase-js@2.45.4';
const MAX_HISTORY = 50;

const DEFAULT_PROFILE = Object.freeze({
  display_name: '',
  preferred_state: 'CHIH',
  preferred_city: 'Chihuahua',
  location_mode: 'manual',
  location_consent: false,
});

function readLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
      saved: Array.isArray(parsed.saved) ? parsed.saved : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      audit: Array.isArray(parsed.audit) ? parsed.audit : [],
    };
  } catch {
    return { profile: { ...DEFAULT_PROFILE }, saved: [], recommendations: [], quotes: [], audit: [] };
  }
}

function writeLocal(next) {
  localStorage.setItem(LS_KEY, JSON.stringify(next));
  return next;
}

function nowIso() {
  return new Date().toISOString();
}

function uid() {
  return (crypto.randomUUID && crypto.randomUUID()) || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function localBackend() {
  const update = (fn) => writeLocal(fn(readLocal()));
  const audit = (state, action, detail) => ({
    ...state,
    audit: [{ id: uid(), action, detail, created_at: nowIso() }, ...state.audit].slice(0, MAX_HISTORY),
  });
  return {
    mode: 'local',
    label: 'Guardado en este dispositivo',
    detail: 'Supabase pendiente: falta configurar SUPABASE_URL y SUPABASE_ANON_KEY en Vercel.',
    async getProfile() { return readLocal().profile; },
    async saveProfile(patch) {
      return update((s) => audit({ ...s, profile: { ...s.profile, ...patch } }, 'profile.update', Object.keys(patch).join(','))).profile;
    },
    async listSaved() { return readLocal().saved; },
    async toggleSaved(productId) {
      const next = update((s) => {
        const has = s.saved.some((x) => x.product_id === productId);
        const saved = has ? s.saved.filter((x) => x.product_id !== productId) : [{ id: uid(), product_id: productId, created_at: nowIso() }, ...s.saved];
        return audit({ ...s, saved }, has ? 'saved.remove' : 'saved.add', productId);
      });
      return next.saved.some((x) => x.product_id === productId);
    },
    async addRecommendation(rec) {
      const row = { id: uid(), created_at: nowIso(), demo_status: 'DEMO', ...rec };
      update((s) => audit({ ...s, recommendations: [row, ...s.recommendations].slice(0, MAX_HISTORY) }, 'recommendation.create', rec.product_id));
      return row;
    },
    async listRecommendations() { return readLocal().recommendations; },
    async addQuote(quote) {
      const row = { id: uid(), created_at: nowIso(), status: 'solicitada', demo_status: 'DEMO', ...quote };
      update((s) => audit({ ...s, quotes: [row, ...s.quotes].slice(0, MAX_HISTORY) }, 'quote.request', quote.product_id));
      return row;
    },
    async listQuotes() { return readLocal().quotes; },
    async deleteQuote(id) {
      update((s) => audit({ ...s, quotes: s.quotes.filter((q) => q.id !== id) }, 'quote.delete', id));
    },
    async listAudit() { return readLocal().audit; },
    async reset() { localStorage.removeItem(LS_KEY); },
  };
}

function check({ data, error }) {
  if (error) throw new Error(error.message || 'Error de base de datos');
  return data;
}

async function supabaseBackend(config) {
  const { createClient } = await import(SUPABASE_ESM);
  const client = createClient(config.supabaseUrl, config.supabaseAnonKey, { auth: { persistSession: true } });
  let { data: { session } } = await client.auth.getSession();
  if (!session) {
    session = check(await client.auth.signInAnonymously()).session;
  }
  const userId = session.user.id;
  const audit = (action, detail) => client.from('audit_log').insert({ user_id: userId, action, detail });
  return {
    mode: 'supabase',
    label: 'Sincronizado con Supabase',
    detail: 'Sesión anónima con Row Level Security por usuario.',
    async getProfile() {
      const row = check(await client.from('profiles').select('*').eq('id', userId).maybeSingle());
      return { ...DEFAULT_PROFILE, ...(row || {}) };
    },
    async saveProfile(patch) {
      const row = check(await client.from('profiles').upsert({ id: userId, ...patch }).select().single());
      await audit('profile.update', Object.keys(patch).join(','));
      return { ...DEFAULT_PROFILE, ...row };
    },
    async listSaved() {
      return check(await client.from('saved_products').select('*').order('created_at', { ascending: false }));
    },
    async toggleSaved(productId) {
      const existing = check(await client.from('saved_products').select('id').eq('product_id', productId));
      if (existing.length) {
        check(await client.from('saved_products').delete().eq('product_id', productId));
        await audit('saved.remove', productId);
        return false;
      }
      check(await client.from('saved_products').insert({ user_id: userId, product_id: productId }));
      await audit('saved.add', productId);
      return true;
    },
    async addRecommendation(rec) {
      const row = check(await client.from('recommendations').insert({ user_id: userId, demo_status: 'DEMO', ...rec }).select().single());
      await audit('recommendation.create', rec.product_id);
      return row;
    },
    async listRecommendations() {
      return check(await client.from('recommendations').select('*').order('created_at', { ascending: false }).limit(MAX_HISTORY));
    },
    async addQuote(quote) {
      const row = check(await client.from('quote_requests').insert({ user_id: userId, demo_status: 'DEMO', ...quote }).select().single());
      await audit('quote.request', quote.product_id);
      return row;
    },
    async listQuotes() {
      return check(await client.from('quote_requests').select('*').order('created_at', { ascending: false }).limit(MAX_HISTORY));
    },
    async deleteQuote(id) {
      check(await client.from('quote_requests').delete().eq('id', id));
      await audit('quote.delete', id);
    },
    async listAudit() {
      return check(await client.from('audit_log').select('*').order('created_at', { ascending: false }).limit(MAX_HISTORY));
    },
    async reset() { await client.auth.signOut(); },
  };
}

export async function createStore() {
  try {
    const res = await fetch('/api/config', { headers: { accept: 'application/json' } });
    if (res.ok) {
      const config = await res.json();
      if (config.supabaseUrl && config.supabaseAnonKey) {
        return await supabaseBackend(config);
      }
    }
  } catch (error) {
    const fallback = localBackend();
    return { ...fallback, detail: `Supabase no disponible (${error.message}). Usando almacenamiento local.` };
  }
  return localBackend();
}
