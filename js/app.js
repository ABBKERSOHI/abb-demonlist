/* El ranking es el orden de LEVELS en data/levels.js */
LEVELS.forEach((l, i) => l.rank = i + 1);
COMPIS.forEach((l, i) => l.rank = i + 1);   /* COMPIS LIST: el orden de data/compis.js es el ranking */
/* PUNTOS: el último nivel de la lista da 1 punto y cada nivel por encima da un poco más.
   puntos = (posición contando desde abajo) ^ POINTS_CURVE  (1 = sube de forma lineal; más de 1 = los de arriba valen más).
   Al añadir/quitar niveles se recalculan todos solos. */
const CURVE = typeof POINTS_CURVE === 'number' ? POINTS_CURVE : 1.3;
LEVELS.forEach(l => l.points = Math.pow(LEVELS.length - l.rank + 1, CURVE));
/* LATEST COMPLETIONS (Stats): cuántos niveles se muestran siempre, los más recientes por fecha.
   Al añadir uno nuevo, el más antiguo de la lista sale solo. */
const LATEST_COUNT = 5;
const pf = n => n.toLocaleString('en-GB', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '—').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ytId = u => (u || '').match(/(?:youtu\.be\/|v=)([\w-]{11})/)?.[1];
const date = d => d ? new Date(d + 'T00:00').toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric'}) : '—';
const num = n => typeof n === 'number' ? n.toLocaleString('en-GB') : esc(n);
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const find = n => LEVELS.find(l => norm(l.name) === norm(n));

/* Tiers: [nombre, color texto, fondo, caja del contador] -- de más difícil a más fácil */
const TIERS = [
  ['UNFATHOMABLE','#ffffff','#000000','#ffffff'], ['NIGHTMARE','#000000','#444444','#a8a8a8'], ['UNREAL','#000000','#808080','#d9d9d9'],
  ['MENACING','#7b6dc4','#1c1744','#8a7bc8'], ['DEMONIC','#c27b9f','#3a1230','#c27b9f'], ['APOCALYPTIC','#cc4a2a','#4a1208','#cc4a2a'],
  ['MONSTROUS','#f9b56e','#6b3a08','#f9b56e'], ['MERCILESS','#8fc47a','#1f4a14','#8fc47a'], ['EXCRUCIATING','#4a9aa8','#0f3a40','#4a9aa8'],
  ['INEXORABLE','#4a86e8','#1a3f8c','#1457d4'], ['CATASTROPHIC','#9a9ad2','#4a4a82','#5e5ea8'], ['TERRIFYING','#5a63ff','#2b2f6b','#5c66ff'],
  ['RELENTLESS','#9a5cff','#3a1f7a','#8a4dff'], ['REMORSELESS','#c76cf2','#5a1f6e','#bd5df0'], ['EXTREME','#ff00ff','#4d1050','#ff00ff'],
  ['INSANE','#ff1a1a','#4d1414','#ff0000'], ['VERY HARD','#ff9900','#5a3300','#ff9900'], ['HARD','#ffff00','#5a5a14','#ffff00'],
  ['MEDIUM','#00ff1a','#0f4a14','#00ff00'], ['EASY','#19ffff','#0f4f55','#00ffff'], ['BEGINNER','#3b4dff','#161b5a','#3b4bff']];
const TM = Object.fromEntries(TIERS.map(([n, t, b, x]) => [n, {t, b, x}]));
const split = s => { const m = /^(.*?)([+-])?$/.exec((s || '').trim()); return [m[1], m[2] || '']; };
const base = s => split(s)[0];
const tier = s => { const [n, m] = split(s), c = TM[n] || {t:'#fff', b:'#333'};
  return `<span class="tier" style="--t:${c.t};--b:${c.b}"><span>${esc(n)}</span>${m ? `<i class="mod fa fa-${m === '+' ? 'plus' : 'minus'}" title="${esc(s)}"></i>` : ''}</span>`; };
const trow = (n, count, extra = '', cls = '') => { const c = TM[n];
  return `<div class="trow ${cls}${count ? '' : ' zero'}" ${extra} style="--t:${c.t};--b:${c.b};--x:${c.x}"><span class="lbl">${n}</span><span class="cnt">${count}</span></div>`; };

/* Miniaturas: se prueba maxresdefault -> hqdefault de YouTube; si no existen (YouTube devuelve un placeholder gris de 120px)
   o no hay internet, se usa el banner local de img/levels/. Se cargan al hacer scroll. */
const probe = u => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 130); i.onerror = () => r(false); i.src = u; });
async function loadThumb(el) {
  let url = el.dataset.img; const id = el.dataset.yt;
  if (id) for (const q of ['maxresdefault', 'mqdefault']) { const u = `https://i.ytimg.com/vi/${id}/${q}.jpg`; if (await probe(u)) { url = u; el.style.backgroundSize = '108% auto'; break; } }
  if (url) el.style.backgroundImage = `url('${url}')`;
}
const thumbAttrs = l => `data-img="${l.img ? esc(l.img) : ''}" ${ytId(l.video) ? `data-yt="${ytId(l.video)}"` : ''}`;
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { loadThumb(e.target); io.unobserve(e.target); } }), {rootMargin: '500px'});
const watch = () => document.querySelectorAll('.thumb[data-img]').forEach(el => io.observe(el));

/* Fecha + hora de completado, para ordenar los "más recientes" (si no hay hora se asume 00:00) */
const stamp = l => (l.date || '') + ' ' + (l.time || '00:00');
function calc() {
  const tiers = {}, years = {};
  LEVELS.forEach(l => { tiers[base(l.tier)] = (tiers[base(l.tier)] || 0) + 1; const y = +(l.date || '').slice(0, 4); if (y) (years[y] ||= []).push(l); });
  const ys = Object.keys(years).map(Number), all = [];
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) all.push({y, list: years[y] || []});
  return {tiers, years: all, latest: [...LEVELS].filter(l => l.date).sort((a, b) => stamp(b).localeCompare(stamp(a)))};
}
const card = (v, k) => `<div class="card"><b>${v}</b><small>${k}</small></div>`;
const panel = (t, h) => `<section class="panel fade" style="text-align:left"><h2 class="underlined pad">${t}</h2>${h}</section>`;
let query = '', picked = '', last = '';

function overview() {
  const list = LEVELS.filter(l => l.name.toLowerCase().includes(query));
  return list.map(l => `<section class="panel big fade flex mobile-col" style="overflow:hidden">
    <a class="thumb ratio-16-9" ${l.video ? `href="${esc(l.video)}" target="_blank" rel="noopener"` : `href="#/${l.rank}"`} style="position:relative" ${thumbAttrs(l)}></a>
    <div class="flex demon-info" style="align-items:center"><div class="demon-byline">
      <h2 style="text-align:left;margin-bottom:0"><a href="#/${l.rank}">#${l.rank} &#8211; ${esc(l.name)}</a></h2>
      <h3 style="text-align:left">${tier(l.tier)}</h3>
      <div class="small-info">Completed ${date(l.date)}<br><b>${num(l.attempts)} attempts</b> &middot; ${pf(l.points)} points</div>
    </div></div></section>`).join('') || '<section class="panel fade"><p>No levels found.</p></section>';
}

/* Bloque de vídeo de la ficha de un nivel. YouTube no deja incrustar vídeos si la página se abre con doble clic (file://): en ese caso se muestra la miniatura con enlace. */
function videoBlock(l) {
  const id = ytId(l.video);
  return !id ? (l.video ? `<div class="flex" style="margin:15px 5%"><a class="button blue hover" href="${esc(l.video)}" target="_blank" rel="noopener">Watch completion</a></div>` : '')
    : location.protocol.startsWith('http')
      ? `<div class="vidwrap"><iframe class="ratio-16-9" src="https://www.youtube.com/embed/${id}?rel=0" title="${esc(l.name)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`
      : `<a class="vidwrap vidlocal thumb ratio-16-9" ${thumbAttrs(l)} href="${esc(l.video)}" target="_blank" rel="noopener" title="Watch on YouTube"><i class="fa fa-play"></i></a>`;
}

function detail(l) {
  const prev = LEVELS.find(x => x.rank === l.rank - 1), next = LEVELS.find(x => x.rank === l.rank + 1), id = ytId(l.video);
  const info = [['Tier', tier(l.tier)], ['Points', pf(l.points)], ['Length', esc(l.length)], ['Completed', date(l.date)],
    ['Attempts', num(l.attempts)], ['Worst death', esc(l.worstDeath)], ['Enjoyment', esc(l.enjoyment) + (typeof l.enjoyment === 'number' ? '/10' : '')], ['Luck', esc(l.luck)],
    ['Recommended?', esc(l.recommend)], ['Level type', esc(l.type)], ['Balance', esc(l.balance)]];
  const video = videoBlock(l);
  return `<section class="panel fade"><div class="underlined lvhead"><h1 class="lvtitle">
    <span class="arr">${prev ? `<a href="#/${prev.rank}"><i class="fa fa-chevron-left"></i></a>` : ''}</span><span class="nm">${esc(l.name)}</span><span class="arr">${next ? `<a href="#/${next.rank}"><i class="fa fa-chevron-right"></i></a>` : ''}</span></h1>
    <h3>#${l.rank} on the list</h3></div>
    ${l.notes ? `<div class="underlined lvquote"><q>${esc(l.notes)}</q></div>` : ''}${video}
    <div class="underlined lvinfo" id="level-info">${info.map(([k, v]) => `<div class="lvcell"><b>${k}</b><span>${v}</span></div>`).join('')}</div>
    <div class="flex" style="margin-top:15px"><a class="button blue hover" href="#/">Back to the list</a></div></section>${records(l)}`;
}

/* Records: jugadores que han pasado este nivel (los datos salen de PLAYERS en data/profile.js) */
function records(l) {
  const who = players().filter(p => p.list.includes(l));
  const rows = who.map(p => `<li>${flag(p.country)}<span>${label(p)}</span></li>`).join('');
  return `<section class="panel fade rec"><h2 class="underlined pad">Records</h2>
    <p class="rec-note">${who.length} ${who.length === 1 ? 'player has' : 'players have'} beaten this level</p>
    ${rows ? `<ul class="rec-list">${rows}</ul>` : '<p class="rec-note">No records yet! Be the first to achieve one!</p>'}</section>`;
}

/* ---------- COMPIS LIST (misma estructura que la Demonlist, sin puntos ni estadísticas extra) ---------- */
let cquery = '';
function compisOverview() {
  const list = COMPIS.filter(l => l.name.toLowerCase().includes(cquery));
  return list.map(l => `<section class="panel big fade flex mobile-col" style="overflow:hidden">
    <a class="thumb ratio-16-9" ${l.video ? `href="${esc(l.video)}" target="_blank" rel="noopener"` : `href="#/compis/${l.rank}"`} style="position:relative" ${thumbAttrs(l)}></a>
    <div class="flex demon-info" style="align-items:center"><div class="demon-byline">
      <h2 style="text-align:left;margin-bottom:0"><a href="#/compis/${l.rank}">#${l.rank} &#8211; ${esc(l.name)}</a></h2>
      <h3 style="text-align:left">${tier(l.tier)}</h3>
      <div class="small-info">Completed ${date(l.date)}<br><b>${num(l.attempts)} attempts</b></div>
    </div></div></section>`).join('') || '<section class="panel fade"><p>No levels found.</p></section>';
}
function compisDetail(l) {
  const prev = COMPIS.find(x => x.rank === l.rank - 1), next = COMPIS.find(x => x.rank === l.rank + 1);
  const info = [['Tier', tier(l.tier)], ['Completed', date(l.date)], ['Attempts', num(l.attempts)]];
  return `<section class="panel fade"><div class="underlined lvhead"><h1 class="lvtitle">
    <span class="arr">${prev ? `<a href="#/compis/${prev.rank}"><i class="fa fa-chevron-left"></i></a>` : ''}</span><span class="nm">${esc(l.name)}</span><span class="arr">${next ? `<a href="#/compis/${next.rank}"><i class="fa fa-chevron-right"></i></a>` : ''}</span></h1>
    <h3>#${l.rank} on the Compis list</h3></div>
    ${videoBlock(l)}
    <div class="underlined lvinfo" id="level-info">${info.map(([k, v]) => `<div class="lvcell"><b>${k}</b><span>${v}</span></div>`).join('')}</div>
    <div class="flex" style="margin-top:15px"><a class="button blue hover" href="#/compis">Back to the list</a></div></section>`;
}
function compisSide() {
  return panel('Welcome', `<p>${esc(COMPIS_INFO.welcome)}</p><div class="flex"><a class="button blue hover" href="#/">Open Abb's list</a></div>`)
    + `<section class="panel fade" style="text-align:left"><div class="search"><input type="text" id="cq" placeholder="Search level…" value="${esc(cquery)}"></div></section>`;
}

function listSide() {
  return panel('Welcome', `<p>${esc(PROFILE.welcome)}</p><div class="flex"><a class="button blue hover" href="#/stats">Open Abb's stats</a></div>`)
    + `<section class="panel fade" style="text-align:left"><div class="search"><input type="text" id="q" placeholder="Search level…" value="${esc(query)}"></div></section>`;
}

/* ---------- Página STATS ---------- */
function statsPage(s) {
  const act = Object.entries(s.tiers).sort((a, b) => TIERS.findIndex(t => t[0] === a[0]) - TIERS.findIndex(t => t[0] === b[0]));
  const hardest = LEVELS[0], recent = s.latest[0];
  const yh = s.years.map(o => { const h = o.list.length ? o.list.reduce((a, b) => b.rank < a.rank ? b : a) : null;
    return `<li><b>${o.y}</b><span>${h ? `<a href="#/${h.rank}">${esc(h.name)}</a>` : '&mdash;'}</span></li>`; }).join('');
  const yc = s.years.map(o => `<li><b>${o.y}</b><span>${o.list.length}</span></li>`).join('');
  const hl = Object.entries(PROFILE.highlights || {}).map(([t, names]) => panel(t, `<ol class="hl">${names.map((n, i) => { const l = find(n);
    return `<li><b>${i + 1}</b>${l ? `<a href="#/${l.rank}">${esc(l.name)}</a>` : esc(n)}</li>`; }).join('')}</ol>`)).join('');
  return `<div class="stats-grid">
    <div class="span2">${panel('Overview', `<div class="cards c3">${card(LEVELS.length, 'Levels beaten')}${card(`<a href="#/${hardest.rank}">${esc(hardest.name)}</a>`, 'Hardest demon')}${card(recent ? `<a href="#/${recent.rank}">${esc(recent.name)}</a>` : '&mdash;', 'Most recent completion')}</div>`)}</div>
    <div class="span2">${panel('Tier breakdown', `<ul class="yh">${act.map(([n, c]) => `<li>${tier(n)}<b>${c}</b></li>`).join('')}</ul>`)}</div>
    ${panel('Levels per year', `<ul class="yh">${yc}</ul>`)}
    ${panel('Yearly hardest', `<ul class="yh">${yh}</ul>`)}
    <div class="span2">${panel('Latest completions', `<div class="lvlist">${s.latest.slice(0, LATEST_COUNT).map(l => `<a class="lrow" href="#/${l.rank}"><div class="thumb ratio-16-9" ${thumbAttrs(l)}></div><span><b>#${l.rank} ${esc(l.name)}</b><small>${date(l.date)}</small></span></a>`).join('')}</div>`)}</div>
    ${hl}
  </div>`;
}

/* ---------- Página RATING ---------- */
const rf = n => +n.toFixed(2);
const rating = r => r.gameplay * RATING_WEIGHTS.gameplay + r.deco * RATING_WEIGHTS.deco + r.song * RATING_WEIGHTS.song;
function ratingPage() {
  const w = k => Math.round(RATING_WEIGHTS[k] * 100) + '%';
  const rows = RATINGS.map(r => ({...r, l: find(r.level)})).map(r => r.l ? `<section class="panel big fade flex mobile-col" style="overflow:hidden">
    <a class="thumb ratio-16-9" href="#/${r.l.rank}" style="position:relative" ${thumbAttrs(r.l)}></a>
    <div class="rate-info"><h2><a href="#/${r.l.rank}">${esc(r.l.name)}</a></h2>
      ${r.l.notes ? `<q class="rate-q">${esc(r.l.notes)}</q>` : ''}
      <div class="rate-stats"><div><b>Gameplay</b><span>${rf(r.gameplay)}</span></div><div><b>Deco</b><span>${rf(r.deco)}</span></div><div><b>Song</b><span>${rf(r.song)}</span></div><div class="final"><b>Rating</b><span>${rf(rating(r))}</span></div></div>
    </div></section>` : '').join('');
  return `<section class="panel fade"><h1 class="sv-top" style="margin-bottom:6px">Rating</h1><p class="rate-note">Rating = Gameplay ${w('gameplay')} + Deco ${w('deco')} + Song ${w('song')}</p></section>${rows}`;
}

/* ---------- Página CHANGELOG (estilo canal "changelog" del Discord de Pointercrate) ---------- */
let clCompis = false;   /* true mientras se dibuja el Compis changelog: los nombres se buscan en COMPIS y el texto dice "Compis List" */
const clName = n => { const l = clCompis ? COMPIS.find(x => norm(x.name) === norm(n)) : find(n);
  return l ? `<a href="#/${clCompis ? 'compis/' : ''}${l.rank}">${esc(n)}</a> <span class="cl-tier">${tier(l.tier)}</span>` : `<b>${esc(n)}</b>`; };
function clText(e) {
  const LST = clCompis ? 'Compis List' : 'List';
  const push = e.pushes ? ` This pushes ${clName(e.pushes)} into the ${esc(e.into || 'Extended')} List.` : '';
  if (e.type === 'swap') return `${clName(e.a)} and ${clName(e.b)} have been swapped on the ${LST}, with ${clName(e.a)} now above at #${e.posA}, and ${clName(e.b)} below at #${e.posB}.${push}`;
  const ab = [e.above && `above ${clName(e.above)}`, e.below && `below ${clName(e.below)}`].filter(Boolean).join(' and ');
  if (e.type === 'removed') return `${clName(e.level)} has been removed from the ${LST} (it was #${e.from}${ab ? ', ' + ab : ''}).${e.brings ? ` This moves ${clName(e.brings)} up into the ${esc(e.into || 'Main')} List.` : ''}`;
  const head = {added: `placed at #${e.to}`, raised: `raised from #${e.from} to #${e.to}`, lowered: `lowered from #${e.from} to #${e.to}`}[e.type];
  const hardest = e.type === 'added' && e.to === 1 && !clCompis ? ', making this the hardest level beaten by ABB' : '';
  const by = e.by ? `, completed by ${esc(e.by)}` : '';
  return `${clName(e.level)} has been ${head} on the ${LST}${ab ? ', ' + ab : ''}${hardest}${by}.${push}`;
}
const clDate = e => { const [y, m, d] = e.date.split('-'); return `${d}/${m}/${y.slice(2)}${e.time ? ', ' + e.time : ''}`; };
function changelogPage(compis = false) {
  clCompis = compis;
  const entries = compis ? COMPIS_CHANGELOG : CHANGELOG;
  return `<section class="panel fade"><h1 class="sv-top" style="margin-bottom:6px">${compis ? 'Compis Changelog' : 'Changelog'}</h1><p class="rate-note">Every change made to the ${compis ? 'Compis list' : 'list'}, newest first.</p>
    <div class="cl-list">${entries.map((e, i) => `<article class="cl-msg"><img class="cl-av" src="img/avatar.jpg" alt="Abb"><p class="cl-text">${clText(e)}</p><span class="cl-sep"></span><time class="cl-date">${clDate(e)}</time>
      <span class="cl-slot">${e.explanation ? `<button type="button" class="cl-toggle" aria-expanded="false" aria-controls="cl-x${i}" aria-label="Show explanation of the change" title="Explanation of the change"><i class="fa fa-chevron-down"></i></button>` : ''}</span>
      ${e.explanation ? `<div class="cl-more" id="cl-x${i}"><div><p><b>Explanation of the change</b>${esc(e.explanation)}</p></div></div>` : ''}</article>`).join('')}</div></section>`;
}
document.addEventListener('click', e => {
  const btn = e.target.closest('.cl-toggle'); if (!btn) return;
  const open = btn.closest('.cl-msg').classList.toggle('open');
  btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', (open ? 'Hide' : 'Show') + ' explanation of the change');
});

/* ---------- Stats Viewer (lista de jugadores a la izquierda, perfil a la derecha) ---------- */
const MAIN = typeof MAIN_LIMIT === 'number' ? MAIN_LIMIT : 50;
const isMain = l => l.rank <= MAIN;
const flag = c => c ? `<img class="flag" src="https://flagcdn.com/w40/${esc(c.toLowerCase())}.png" alt="${esc(c)}">` : '';
const players = () => PLAYERS.map(p => {
  const list = (p.levels ? p.levels.map(find).filter(Boolean) : [...LEVELS]).sort((a, b) => a.rank - b.rank);
  return {...p, list, score: p.score ?? list.reduce((t, l) => t + l.points, 0)};
}).sort((a, b) => b.score - a.score).map((p, i) => ({...p, pos: i + 1}));
let selPlayer = 0, pquery = '';
const label = p => `${p.tag ? `[${esc(p.tag)}] ` : ''}${esc(p.name)}`;

function playerList() {
  const list = players().map((p, i) => ({p, i})).filter(({p}) => (p.name + ' ' + (p.tag || '')).toLowerCase().includes(pquery));
  return list.map(({p, i}) => `<li class="${i === selPlayer ? 'on' : ''}" data-p="${i}">${flag(p.country)}<b>#${p.pos}</b> ${label(p)} <i>${pf(p.score)}</i></li>`).join('') || '<li class="none">No players found.</li>';
}

function profile(p) {
  if (!p) return '';
  const main = p.list.filter(isMain).length;
  const done = [...p.list].sort((a, b) => a.name.localeCompare(b.name, 'en', {sensitivity: 'base'})).map(l => `<a class="${isMain(l) ? 'b' : 'x'}" href="#/${l.rank}">${esc(l.name)}</a>`).join(' - ');
  return `<div class="sv-head">${flag(p.country)}<h1>${label(p)}</h1></div>
    <div class="sv-grid">
      <div><h3>Demonlist rank</h3><span>${p.pos}</span></div>
      <div><h3>Demonlist score</h3><span>${pf(p.score)}</span></div>
      <div><h3>Demonlist stats</h3><span>${main} Main, ${p.list.length - main} Extended</span></div>
      <div><h3>Hardest demon</h3><span>${p.list[0] ? `<a href="#/${p.list[0].rank}"><b>${esc(p.list[0].name)}</b></a>` : '—'}</span></div>
    </div>
    <h3 class="sv-title">Demons completed</h3><p class="sv-done">${done}</p>`;
}

function statsView() {
  return `<section class="panel fade sv"><h1 class="sv-top">Stats Viewer <span>&ndash;</span> <em>International</em></h1>
    <div class="sv-body"><div class="sv-left"><div class="sv-search"><i class="fa fa-search"></i><input type="text" id="pq" placeholder="Enter to search..." value="${esc(pquery)}"><i class="fa fa-times-circle" id="pclr"></i></div>
      <ul id="plist">${playerList()}</ul></div>
      <div class="sv-right" id="pprof">${profile(players()[selPlayer])}</div></div></section>`;
}


/* ---------- CHECKLIST (niveles de la NLW por tiers; los que Abb ha pasado salen marcados en SU tier) ---------- */
function checklistPage() {
  const order = TIERS.map(t => t[0]).reverse();                       /* de más fácil a más difícil, como en la spreadsheet */
  const cols = Object.fromEntries(order.map(n => [n, []]));
  const byName = {}, entries = [];
  (typeof CHECKLIST !== 'undefined' ? CHECKLIST : []).forEach(t => t.levels.forEach(name => {
    const e = {name, tier: cols[t.tier] ? t.tier : null, done: null}; if (!e.tier) return;
    entries.push(e); (byName[norm(name)] ||= []).push(e);
  }));
  /* cada nivel de Abb se empareja por nombre; si hay varios niveles con el mismo nombre, el de tier más cercano al suyo */
  LEVELS.forEach(l => {
    const t = base(l.tier), c = (byName[norm(l.name)] || []).filter(e => !e.done);
    if (!c.length) { if (cols[t]) entries.push({name: l.name, tier: t, done: l}); return; }   /* niveles que no están en la NLW (sin rating o sin colocar): se añaden igualmente en su tier */
    const d = e => Math.abs(order.indexOf(e.tier) - order.indexOf(t));
    c.sort((a, b) => d(a) - d(b)); const e = c[0]; e.done = l; if (cols[t]) e.tier = t;
  });
  entries.forEach(e => cols[e.tier].push(e));
  const total = entries.length, done = entries.filter(e => e.done).length;
  const col = n => { const c = TM[n], items = cols[n].sort((a, b) => a.name.localeCompare(b.name, 'en', {sensitivity: 'base', numeric: true})), d = items.filter(e => e.done).length;
    return `<div class="ck-col${items.length ? '' : ' empty'}" style="--t:${c.t};--b:${c.b};--x:${c.x}"><div class="ck-head"><span>${n}</span><b>${d}/${items.length}</b></div>
      <ul class="ck-list">${items.length ? items.map(e => `<li class="${e.done ? 'done' : ''}"><i class="ck-box">${e.done ? '<i class="fa fa-check"></i>' : ''}</i>${e.done ? `<a href="#/${e.done.rank}">${esc(e.name)}</a>` : `<span>${esc(e.name)}</span>`}</li>`).join('') : '<li class="none">No levels</li>'}</ul></div>`; };
  return `<section class="panel fade"><h1 class="sv-top" style="margin-bottom:6px">Checklist</h1>
    <p class="rate-note">All the non-list-worthy extreme demons, by tier. A level is ticked when Abb has beaten it, and it sits in the tier she places it in.</p>
    <div class="ck-total"><b>${done}</b> / ${total} levels beaten</div>
    <div class="ck-cols">${order.map(col).join('')}</div>
    <p class="rate-note ck-credit">Level lists from the <a href="https://docs.google.com/spreadsheets/d/1YxUE2kkvhT2E6AjnkvTf-o8iu_shSLbuFkEFcZOvieA/" target="_blank" rel="noopener">Non-Listworthy</a> and <a href="https://docs.google.com/spreadsheets/d/15YvW2rRQKlkNpdFMTaRt9CWefDkng6BSh6xRDXSw9r8/" target="_blank" rel="noopener">Listworthy</a> Extreme Demons spreadsheets, made by the NLW team. Updated automatically.</p></section>`;
}

function render() {
  const s = calc(), route = location.hash, r = route.replace('#/', ''), l = LEVELS.find(x => x.rank === parseInt(r));
  const cm = /^compis(?:\/(\d+))?$/.exec(r), cl = cm && cm[1] ? COMPIS.find(x => x.rank === +cm[1]) : null;
  const page = cm ? (cl ? 'compislevel' : 'compis') : ['stats', 'rating', 'viewer', 'changelog', 'compischangelog', 'checklist'].includes(r) ? r : l ? 'level' : 'list';
  const wide = !['list', 'level', 'compis', 'compislevel'].includes(page), isCompis = ['compis', 'compislevel', 'compischangelog'].includes(page);
  document.body.classList.toggle('wide', wide);
  document.body.classList.toggle('is-list', page === 'list' || page === 'compis');
  document.documentElement.classList.toggle('theme-compis', isCompis);   /* tema verde de la Compis list */
  $('#main').innerHTML = page === 'compis' ? compisOverview() : page === 'compislevel' ? compisDetail(cl) : page === 'stats' ? statsPage(s) : page === 'rating' ? ratingPage() : page === 'viewer' ? statsView() : page === 'changelog' ? changelogPage() : page === 'compischangelog' ? changelogPage(true) : page === 'checklist' ? checklistPage() : l ? detail(l) : overview();
  $('#side').innerHTML = wide ? '' : isCompis ? compisSide() : listSide();
  watch();
  document.querySelectorAll('nav [data-r]').forEach(a => a.classList.toggle('active', a.dataset.r === (page === 'level' ? 'list' : page === 'compislevel' ? 'compis' : page)));
  /* barra con scroll horizontal: se centra el apartado activo */
  const ai = document.querySelector('nav .nav-item.active'), ag = ai && ai.parentElement;
  if (ag && ag.scrollWidth > ag.clientWidth) ag.scrollLeft = ai.offsetLeft - (ag.clientWidth - ai.offsetWidth) / 2;
  const names = {stats: "Abb's Stats", rating: 'Rating', viewer: 'Stats Viewer', changelog: 'Changelog', compis: 'Compis list', compischangelog: 'Compis changelog', checklist: 'Checklist'};
  document.title = (page === 'level' ? `#${l.rank} ${l.name}` : page === 'compislevel' ? `#${cl.rank} ${cl.name}` : names[page] || "Abb's Extreme Demonlist") + (page === 'list' ? '' : " · Abb's Demonlist");
  const q = $('#q'); if (q) q.oninput = e => { query = e.target.value.toLowerCase(); if (route.length > 2) location.hash = '#/'; else { $('#main').innerHTML = overview(); watch(); } };
  const cq = $('#cq'); if (cq) cq.oninput = e => { cquery = e.target.value.toLowerCase(); if (page !== 'compis') location.hash = '#/compis'; else { $('#main').innerHTML = compisOverview(); watch(); } };
  const pq = $('#pq'); if (pq) {
    const upd = () => { $('#plist').innerHTML = playerList(); };
    pq.oninput = e => { pquery = e.target.value.toLowerCase(); upd(); };
    $('#pclr').onclick = () => { pquery = ''; pq.value = ''; upd(); };
    $('#plist').onclick = e => { const li = e.target.closest('[data-p]'); if (li) { selPlayer = +li.dataset.p; upd(); $('#pprof').innerHTML = profile(players()[selPlayer]); } };
  }
  if (route !== last) { scrollTo(0, 0); last = route; }
}
window.onhashchange = render;
render();