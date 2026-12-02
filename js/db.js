/* ===== CONEXIÓN CON SUPABASE (base de datos) =====
   Antes de dibujar la web, este archivo pide los niveles, jugadores y completados a Supabase
   y sustituye con ellos lo que viene de data/levels.js y de PLAYERS en data/profile.js.
   Si Supabase no responde (caído, proyecto pausado, sin internet) la web usa los archivos de data/ como copia de seguridad,
   así que nunca se queda en blanco.
   La clave "publishable" es PÚBLICA por diseño: solo puede LEER (lo garantizan las reglas RLS de las tablas).
   NUNCA pegues aquí la clave "secret" (sb_secret_...). */
const SUPABASE_URL = 'https://sovlfphamfgaswctrnqj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_wJ82PF0_7siVNG76-QX--A_5vdU9v5j';
const DB_TIMEOUT_MS = 5000;

async function sbGet(table, query) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), DB_TIMEOUT_MS);
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {headers: {apikey: SUPABASE_KEY}, signal: ctl.signal});
    if (!r.ok) throw new Error(`${table}: HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function loadFromSupabase() {
  const [lv, pl, co] = await Promise.all([
    sbGet('levels', 'select=*&order=position.asc'),
    sbGet('players', 'select=*&order=id.asc'),
    sbGet('completions', 'select=player_id,level_id&limit=10000')]);
  if (!lv.length) throw new Error('la tabla levels está vacía');
  const nameById = Object.fromEntries(lv.map(l => [l.id, l.name]));
  const levels = lv.map(l => ({name: l.name, tier: l.tier, length: l.length, date: l.completed || '',
    attempts: l.attempts !== null && l.attempts !== '' && !isNaN(l.attempts) ? Number(l.attempts) : l.attempts,
    worstDeath: l.worst_death, enjoyment: l.enjoyment, luck: l.luck, recommend: l.recommend, type: l.type,
    balance: l.balance, video: l.video, notes: l.notes, img: l.img}));
  const players = pl.map(p => ({id: p.id, uid: p.auth_user_id, name: p.name, tag: p.tag || '', country: p.country || '',
    levels: co.filter(c => c.player_id === p.id).map(c => nameById[c.level_id]).filter(Boolean)}));
  /* LEVELS y PLAYERS son const: se rellenan "por dentro" en vez de reasignarlos */
  LEVELS.splice(0, LEVELS.length, ...levels);
  PLAYERS.splice(0, PLAYERS.length, ...players);
}

(async () => {
  try { await loadFromSupabase(); console.info('Datos cargados desde Supabase'); }
  catch (e) { console.warn('Supabase no disponible, se usan los archivos de data/:', e.message); }
  /* auth.js (login) y después app.js, siempre en este orden */
  const load = src => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = ok; document.body.appendChild(s); });
  await load('js/auth.js'); await load('js/app.js');
})();
