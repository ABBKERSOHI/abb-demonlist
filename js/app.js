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
const tierSel = new Set();   /* filtro por tier de la Demonlist (tier base: EXTREME incluye EXTREME+ y EXTREME-) */

/* ---------- TIME MACHINE (como en Pointercrate): la Demonlist tal y como estaba en una fecha ----------
   Se repite el changelog hasta esa fecha: así salen solo los niveles ya completados y en el puesto que tenían entonces.
   Los puntos se recalculan con la lista de aquel momento. Solo afecta a la página de la Demonlist. */
/* ---------- ORDEN de la Demonlist: dificultad (por defecto), intentos o fecha de completado ---------- */
const SORTS = {
  rank: ['Difficulty', 'Hardest first', 'Easiest first', 'asc'],
  attempts: ['Attempts', 'Most first', 'Fewest first', 'desc'],
  date: ['Date', 'Newest first', 'Oldest first', 'desc'],
  name: ['Name', 'A → Z', 'Z → A', 'asc'],
  length: ['Length', 'Longest first', 'Shortest first', 'desc'],
  enjoyment: ['Enjoyment', 'Highest first', 'Lowest first', 'desc'],
  death: ['Worst death', 'Highest % first', 'Lowest % first', 'desc']
};   /* [nombre, etiqueta normal, etiqueta inversa, sentido numérico del normal] */
let sortBy = 'rank', sortDir = 'asc';   /* sortDir 'asc' = el sentido normal de cada criterio (difícil→fácil, más intentos, más reciente...); 'desc' = al revés */
const sortActive = () => sortBy !== 'rank' || sortDir !== 'asc';
/* valor de cada criterio; null = sin dato (esos niveles van siempre al final) */
const SORT_VAL = {
  rank: l => l.rank,
  attempts: l => +l.attempts > 0 ? +l.attempts : null,
  date: l => l.date ? stamp(l) : null,
  name: l => norm(l.name),
  length: l => { const m = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(String(l.length || '').trim()); return m ? (m[3] !== undefined ? +m[1] * 3600 + +m[2] * 60 + +m[3] : +m[1] * 60 + +m[2]) : null; },
  enjoyment: l => typeof l.enjoyment === 'number' ? l.enjoyment : null,   /* -999 cuenta como la nota más baja (distraught) */
  /* "97%" → 97 · "97x2%" / "79%x5" / "97%x17 or so" → % + veces/1e6: a igual %, cuantas más veces moriste ahí, más arriba · "X" = sin dato */
  death: l => { const t = String(l.worstDeath || ''), m = /\d+(?:\.\d+)?/.exec(t); if (!m) return null; const c = /x\s*(\d+)/i.exec(t); return +m[0] + Math.min(c ? +c[1] : 1, 999999) / 1e6; }
};
/* Fechas iguales (mismo día y hora): se desempata con el orden del changelog, igual que hace el Position History
   (en el mismo día, el anuncio que está más arriba en data/changelog.js es el más reciente). */
let _addIdx = null;
const addIdx = l => { if (!_addIdx) { _addIdx = {}; CHANGELOG.forEach((e, i) => { if (e.type === 'added' && !(norm(e.level) in _addIdx)) _addIdx[norm(e.level)] = i; }); } return _addIdx[norm(l.name)] ?? 1e9; };
function sortList(list) {
  if (!sortActive()) return list;
  const f = SORT_VAL[sortBy], nat = SORTS[sortBy][3] === 'asc' ? 1 : -1, dir = sortDir === 'asc' ? nat : -nat, nrm = sortDir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const x = f(a), y = f(b); if ((x === null) !== (y === null)) return x === null ? 1 : -1; if (x === null) return a.rank - b.rank;
    const c = (x < y ? -1 : x > y ? 1 : 0) * dir; if (c) return c;
    if (sortBy === 'date') { const d = (addIdx(a) - addIdx(b)) * nrm; if (d) return d; }
    return a.rank - b.rank;
  });
}
function sortPanel() {
  const label = sortDir === 'asc' ? SORTS[sortBy][1] : SORTS[sortBy][2];
  return `<section class="panel fade" style="text-align:left"><h2 class="tf-title">Sort by</h2>
    <select class="so-sel" id="sosel" aria-label="Sort by">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${sortBy === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select>
    <button type="button" class="so-dir" id="sodir"><i class="fa fa-sort"></i> <span id="sodirl">${label}</span> <small>(tap to reverse)</small></button></section>`;
}
const fold = {tf: false, tm: false};   /* en móvil los paneles de filtros van plegados para que la lista se vea enseguida */
const wide1072 = () => matchMedia('(min-width:1072px)').matches;
const foldOpen = k => wide1072() || fold[k] ? ' open' : '';
let tm = null;   /* null = presente; si no, {date:'AAAA-MM-DD', time:'HH:MM' | ''} */
const tmStamp = e => (e.date || '') + ' ' + (e.time || '00:00');
function tmNames(cut) {
  const order = CHANGELOG.map((e, i) => [e, i]).sort((a, b) => tmStamp(a[0]).localeCompare(tmStamp(b[0])) || b[1] - a[1]).map(x => x[0]);
  const list = [], pos = n => list.findIndex(x => norm(x) === norm(n)) + 1;
  for (const e of order) {
    if (tmStamp(e) > cut) break;
    if (e.type === 'added') list.splice(Math.min(e.to - 1, list.length), 0, e.level);
    else if (e.type === 'removed') { const p = pos(e.level); if (p) list.splice(p - 1, 1); }
    else if (e.type === 'swap') { const a = pos(e.a), b = pos(e.b); if (a && b) [list[a - 1], list[b - 1]] = [list[b - 1], list[a - 1]]; }
    else { const p = pos(e.level); if (!p) continue; list.splice(p - 1, 1); list.splice(Math.min(e.to - 1, list.length), 0, e.level); }
  }
  return list;
}
function tmList() {
  const names = tmNames(tm.date + ' ' + (tm.time || '23:59')), n = names.length;
  return names.map((nm, i) => { const l = LEVELS.find(x => norm(x.name) === norm(nm)); return l ? {...l, rank: i + 1, now: l.rank, points: Math.pow(n - i, CURVE)} : null; }).filter(Boolean);
}
const curList = () => tm ? tmList() : LEVELS;
const tmDates = () => [...new Set(CHANGELOG.filter(e => e.type === 'added').map(e => e.date))].sort();
const tmToday = () => new Date().toISOString().slice(0, 10);
function timeMachine() {
  const ds = tmDates(), v = tm ? tm.date : '';
  return `<section class="panel fade" style="text-align:left"><details class="mfold" data-fold="tm"${foldOpen('tm')}><summary class="tf-title">Time Machine${tm ? `<em>${date(tm.date)}</em>` : ''}</summary>
    <p class="tm-hint">See the list as it was on any day, using the date each level was completed.</p>
    <div class="tm-row"><input type="date" id="tmd" min="${ds[0] || ''}" max="${tmToday()}" value="${v}" aria-label="Date">
      <input type="time" id="tmt" value="${tm ? tm.time : ''}" aria-label="Time (optional)"></div>
    <div class="tm-row"><button type="button" class="tm-btn" id="tmprev" title="Previous completion">&larr;</button><button type="button" class="tm-btn tm-go" id="tmgo">Go</button><button type="button" class="tm-btn" id="tmnext" title="Next completion">&rarr;</button></div>
    <button type="button" class="tf-clear" id="tmnow"${tm ? '' : ' hidden'}>Back to the present</button></details></section>`;
}
function tmBanner() {
  if (!tm) return '';
  const n = tmNames(tm.date + ' ' + (tm.time || '23:59')).length;
  return `<section class="panel fade tm-banner"><i class="fa fa-history"></i> <b>Time Machine</b> &mdash; the list as it was on <b>${date(tm.date)}${tm.time ? ' at ' + tm.time : ''}</b> &middot; ${n} level${n === 1 ? '' : 's'}
    <a class="tm-back" href="#/" id="tmback">Back to the present</a></section>`;
}

/* ---------- VISTAS de la Demonlist: tarjetas (por defecto), compacta y cuadrícula; y agrupar por tier ---------- */
const VIEWS = {cards: 'Cards', compact: 'Compact', grid: 'Grid'};
let viewMode = 'cards', groupTier = false;
/* dato del criterio de orden que se resalta en cada nivel (null = no hay nada que resaltar) */
function sortMetric(l) {
  switch (sortBy) {
    case 'attempts': return ['Attempts', num(l.attempts)];
    case 'date': return ['Date', date(l.date)];
    case 'length': return ['Length', esc(l.length) || '—'];
    case 'enjoyment': return ['Enjoyment', typeof l.enjoyment === 'number' ? (l.enjoyment <= -999 ? '-999' : l.enjoyment) + '/10' : '—'];
    case 'death': return ['Worst death', esc(l.worstDeath) || '—'];
    default: return null;
  }
}
const metricChip = l => { const m = sortMetric(l); return m ? `<div class="sk"><span>${m[0]}</span><b>${m[1]}</b></div>` : ''; };
function levelCard(l) {
  const cur = l.now || l.rank;
  return `<section class="panel big fade flex mobile-col" style="overflow:hidden">
    <a class="thumb ratio-16-9" ${l.video ? `href="${esc(l.video)}" target="_blank" rel="noopener"` : `href="#/${cur}"`} style="position:relative" ${thumbAttrs(l)}></a>
    <div class="flex demon-info" style="align-items:center"><div class="demon-byline">
      <h2 style="text-align:left;margin-bottom:0"><a href="#/${cur}">#${l.rank} &#8211; ${esc(l.name)}</a></h2>
      <h3 style="text-align:left">${tier(l.tier)}</h3>${metricChip(l)}
      <div class="small-info">Completed ${date(l.date)}<br><b>${num(l.attempts)} attempts</b> &middot; ${pf(l.points)} points${l.now && l.now !== l.rank ? `<br><span class="tm-now">Now #${l.now}</span>` : ''}</div>
    </div></div></section>`;
}
function levelRow(l) {
  const m = sortMetric(l);
  return `<a class="lv-row panel fade" href="#/${l.now || l.rank}"><b class="lv-rk">#${l.rank}</b><span class="lv-nm">${esc(l.name)}</span>${tier(l.tier)}<span class="lv-mt">${m ? `<small>${m[0]}</small>${m[1]}` : `${pf(l.points)} pts`}</span></a>`;
}
function levelCell(l) {
  const m = sortMetric(l), cur = l.now || l.rank;
  return `<a class="lv-cell panel fade" href="#/${cur}"><span class="thumb ratio-16-9" ${thumbAttrs(l)}></span><span class="lv-cap"><b>#${l.rank} ${esc(l.name)}</b>${tier(l.tier)}${m ? `<span class="lv-mt"><small>${m[0]}</small>${m[1]}</span>` : ''}</span></a>`;
}
function overview() {
  const list = sortList(curList().filter(l => l.name.toLowerCase().includes(query) && (!tierSel.size || tierSel.has(base(l.tier)))));
  const one = viewMode === 'compact' ? levelRow : viewMode === 'grid' ? levelCell : levelCard;
  const gc = groupTier ? ' is-grouped' : '', wrap = h => viewMode === 'compact' ? `<div class="lv-compact${gc}">${h}</div>` : viewMode === 'grid' ? `<div class="lv-grid${gc}">${h}</div>` : h;
  let body;
  if (!list.length) body = '<section class="panel fade"><p>No levels found.</p></section>';
  else if (groupTier) {
    const order = TIERS.map(t => t[0]); if (sortBy === 'rank' && sortDir === 'desc') order.reverse();
    body = order.map(t => { const g = list.filter(l => base(l.tier) === t); return g.length ? `<h2 class="grp-h">${tier(t)}<small>${g.length} level${g.length > 1 ? 's' : ''}</small></h2>${wrap(g.map(one).join(''))}` : ''; }).join('');
  } else body = wrap(list.map(one).join(''));
  return tmBanner() + activeBar() + body;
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
  { const pk = packsOf(l); if (pk.length) info.push([pk.length > 1 ? 'Packs' : 'Pack', pk.map(x => `<a href="#/packs">${esc(x.name)}</a>`).join(', ')]); }
  const video = videoBlock(l);
  return `<section class="panel fade"><div class="underlined lvhead"><h1 class="lvtitle">
    <span class="arr">${prev ? `<a href="#/${prev.rank}"><i class="fa fa-chevron-left"></i></a>` : ''}</span><span class="nm">${esc(l.name)}</span><span class="arr">${next ? `<a href="#/${next.rank}"><i class="fa fa-chevron-right"></i></a>` : ''}</span></h1>
    <h3>#${l.rank} on the list</h3></div>
    ${l.notes ? `<div class="underlined lvquote"><q>${esc(l.notes)}</q></div>` : ''}${video}
    <div class="underlined lvinfo" id="level-info">${info.map(([k, v]) => `<div class="lvcell"><b>${k}</b><span>${v}</span></div>`).join('')}</div>
    <div class="flex" style="margin-top:15px"><a class="button blue hover" href="#/">Back to the list</a></div></section>${records(l)}${history(l)}`;
}


/* ---------- POSITION HISTORY (como en Pointercrate): se calcula sola a partir de data/changelog.js ----------
   Se repite el changelog desde el principio (del anuncio más antiguo al más nuevo) y se apunta cada vez que un nivel cambia de puesto:
   porque lo han movido a él, o porque otro nivel se ha añadido / quitado / movido por encima o por debajo de él. */
let _hist = null;
function buildHistory() {
  if (_hist) return _hist;
  const H = {}, add = (n, r) => (H[norm(n)] ||= []).push(r);
  const order = CHANGELOG.map((e, i) => [e, i]).sort((a, b) => ((a[0].date || '') + ' ' + (a[0].time || '00:00')).localeCompare((b[0].date || '') + ' ' + (b[0].time || '00:00')) || b[1] - a[1]).map(x => x[0]);   /* mismo día: el que está más abajo en el archivo es el más antiguo */
  let list = [];
  const pos = n => list.findIndex(x => norm(x) === norm(n)) + 1;
  for (const e of order) {
    const before = Object.fromEntries(list.map((n, i) => [norm(n), i + 1]));
    const subj = [];   /* niveles a los que el propio anuncio les ha hecho algo */
    if (e.type === 'added') { list.splice(Math.min(e.to - 1, list.length), 0, e.level); subj.push(e.level); }
    else if (e.type === 'removed') { const p = pos(e.level); if (p) list.splice(p - 1, 1); }
    else if (e.type === 'swap') { const a = pos(e.a), b = pos(e.b); if (a && b) { [list[a - 1], list[b - 1]] = [list[b - 1], list[a - 1]]; subj.push(e.a, e.b); } }
    else { const p = pos(e.level); if (!p) continue; list.splice(p - 1, 1); list.splice(Math.min(e.to - 1, list.length), 0, e.level); subj.push(e.level); }
    list.forEach((n, i) => {
      const k = norm(n), now = i + 1, was = before[k], isSubj = subj.some(s => norm(s) === k);
      if (was === now && !(e.type === 'added' && isSubj)) return;
      let reason, change = was ? now - was : null;
      if (e.type === 'added') reason = isSubj ? 'Added to list' : `${clName(e.level)} was added above`;
      else if (e.type === 'removed') reason = `${clName(e.level)} was removed from the list`;
      else if (e.type === 'swap') reason = `Swapped with ${clName(norm(n) === norm(e.a) ? e.b : e.a)}`;
      else if (isSubj) reason = 'Moved';
      else reason = `${clName(e.level)} was moved ${e.type === 'raised' ? 'up' : 'down'} past this demon`;
      add(n, {date: e.date, change, pos: now, reason});
    });
  }
  const bad = LEVELS.filter(l => pos(l.name) !== l.rank).map(l => l.name);
  if (bad.length) console.warn('Position history: el changelog no cuadra con el ranking actual en:', bad.join(', '));
  return (_hist = H);
}
function history(l) {
  clCompis = false;
  const rows = buildHistory()[norm(l.name)] || [];
  const body = rows.map(r => `<tr class="${r.change === null ? 'h-add' : r.change < 0 ? 'h-up' : 'h-down'}"><td>${r.date}</td><td>${r.change === null ? '-' : r.change < 0 ? '&uarr; ' + -r.change : '&darr; ' + r.change}</td><td>${r.pos}</td><td>${r.reason}</td></tr>`).join('');
  return `<section class="panel fade hist" id="hist"><button type="button" class="hist-head" aria-expanded="false" aria-controls="hist-body"><h2>Position History</h2><i class="fa fa-chevron-down"></i></button>
    <div class="hist-body" id="hist-body"><div><table id="history-table"><thead><tr><th>Date</th><th>Change</th><th>New Position</th><th>Reason</th></tr></thead><tbody>${body || '<tr><td colspan="4">No history yet.</td></tr>'}</tbody></table></div></div></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.hist-head'); if (!b) return;
  b.setAttribute('aria-expanded', b.closest('.hist').classList.toggle('open'));
});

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


let sheetOpen = false;
const activeCount = () => tierSel.size + (sortActive() ? 1 : 0) + (tm ? 1 : 0) + (query ? 1 : 0) + (viewMode !== 'cards' ? 1 : 0) + (groupTier ? 1 : 0);
function activeBar() {
  if (wide1072() || !(tierSel.size || sortActive() || query || viewMode !== 'cards' || groupTier)) return '';
  const parts = [];
  if (query) parts.push(`“${esc(query)}”`);
  if (tierSel.size) parts.push(`${tierSel.size} tier${tierSel.size > 1 ? 's' : ''}`);
  if (sortActive()) parts.push(`${SORTS[sortBy][0]}: ${sortDir === 'asc' ? SORTS[sortBy][1] : SORTS[sortBy][2]}`);
  if (viewMode !== 'cards') parts.push(VIEWS[viewMode] + ' view');
  if (groupTier) parts.push('Grouped by tier');
  return `<section class="panel fade active-bar"><span>${parts.join(' &middot; ')}</span><button type="button" id="abclr">Reset</button></section>`;
}
const searchPanel = () => `<section class="panel fade side-search" style="text-align:left"><div class="search"><input type="text" id="q" placeholder="Search level…" value="${esc(query)}"></div></section>`;
function viewPanel() {
  return `<section class="panel fade" style="text-align:left"><h2 class="tf-title">View</h2>
    <div class="so" id="vw">${Object.entries(VIEWS).map(([k, v]) => `<button type="button" class="sochip${viewMode === k ? ' on' : ''}" data-view="${k}">${v}</button>`).join('')}</div>
    <label class="grp-sw"><input type="checkbox" id="grp"${groupTier ? ' checked' : ''}><span>Group by tier</span></label></section>`;
}
const controls = () => searchPanel() + sortPanel() + viewPanel() + tierFilter() + timeMachine();
/* ---------- Modo claro / oscuro (se recuerda en este navegador) ---------- */
const getMode = () => document.documentElement.getAttribute('data-mode') === 'light' ? 'light' : 'dark';
function setMode(m) {
  if (m === 'light') document.documentElement.setAttribute('data-mode', 'light'); else document.documentElement.removeAttribute('data-mode');
  try { localStorage.setItem('abb-mode', m); } catch (e) {}
  paintMode();
}
const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
function paintMode() {
  const m = getMode(), b = document.getElementById('modebtn');
  if (b) { b.innerHTML = m === 'light' ? MOON : SUN; b.title = m === 'light' ? 'Switch to dark mode' : 'Switch to light mode'; }
  document.querySelectorAll('[data-mode-set]').forEach(x => x.classList.toggle('on', x.dataset.modeSet === m));
}
const modePanel = () => `<section class="panel fade" style="text-align:left"><h2 class="tf-title">Appearance</h2><div class="mode-seg" role="group" aria-label="Colour mode"><button type="button" data-mode-set="dark">${MOON} Dark</button><button type="button" data-mode-set="light">${SUN} Light</button></div></section>`;
document.addEventListener('click', e => {
  const ms = e.target.closest('[data-mode-set]'); if (ms) return setMode(ms.dataset.modeSet);
  if (e.target.closest('#modebtn')) setMode(getMode() === 'light' ? 'dark' : 'light');
});

/* ---------- Packs ---------- */
const packLevels = pk => pk.levels.map(find).filter(Boolean).sort((a, b) => a.rank - b.rank);
const packsOf = l => (typeof PACKS === 'undefined' ? [] : PACKS).filter(pk => pk.levels.some(n => norm(n) === norm(l.name)));
function packsPage() {
  const list = typeof PACKS === 'undefined' ? [] : PACKS;
  const cards = list.map(pk => {
    const ls = packLevels(pk), pts = ls.reduce((t, l) => t + l.points, 0), hardest = ls[0];
    return `<section class="panel fade pack" style="text-align:left"><div class="pack-head"><h2>${esc(pk.name)}</h2><span class="pack-meta">${ls.length} ${ls.length === 1 ? 'level' : 'levels'} &middot; ${pf(pts)} pts</span></div>
      ${pk.description ? `<p class="pack-desc">${esc(pk.description)}</p>` : ''}
      <ul class="pack-lv">${ls.map(l => `<li><a href="#/${l.rank}"><b>#${l.rank}</b><em>${esc(l.name)}</em>${tier(l.tier)}<i>${pf(l.points)}</i></a></li>`).join('')}</ul>
      <div class="pack-bar" title="Beaten ${ls.length}/${pk.levels.length}"><span style="width:${pk.levels.length ? Math.round(ls.length / pk.levels.length * 100) : 0}%"></span></div>
      <p class="pack-note">Beaten ${ls.length}/${pk.levels.length}${hardest ? ` &middot; hardest: <a href="#/${hardest.rank}">${esc(hardest.name)}</a>` : ''}</p></section>`;
  }).join('');
  return `<section class="panel fade"><h1 class="sv-top" style="margin-bottom:6px">Packs</h1><p class="rate-note">Groups of levels that share something. Their points and positions update with the list.</p></section>${cards || '<section class="panel fade"><p>No packs yet.</p></section>'}`;
}

/* ---------- Línea temporal de ABB (sale sola de las fechas de los niveles) ---------- */
function timelinePanel(s) {
  const by = {};
  s.latest.forEach(l => (by[l.date.slice(0, 4)] ||= []).push(l));
  const ys = Object.keys(by).sort((a, b) => b - a);
  const body = ys.map((y, i) => `<details class="tl-year"${i === 0 ? ' open' : ''}><summary><b>${y}</b><span>${by[y].length} ${by[y].length === 1 ? 'level' : 'levels'}</span></summary>
    <ol class="tl">${by[y].map(l => `<li><time>${new Date(l.date + 'T00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})}</time><a href="#/${l.rank}"><b>${esc(l.name)}</b><small>#${l.rank}</small></a>${tier(l.tier)}</li>`).join('')}</ol></details>`).join('');
  return panel('Timeline', `<p class="rate-note" style="margin-top:0">Every level in the order it was beaten, newest first.</p>${body}`);
}
function fabHtml(isList) {
  const n = isList ? activeCount() : 0;
  return `<button type="button" class="fab" id="fab" aria-label="Menu" aria-expanded="${sheetOpen}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>${n ? `<span class="fab-n">${n}</span>` : ''}</button>
  <div class="sheet${sheetOpen ? ' open' : ''}" id="sheet"><div class="sheet-back" id="sheetback"></div>
    <div class="sheet-box" role="dialog" aria-label="Menu"><div class="sheet-head"><b>${isList ? 'Menu' : 'Menu'}</b><button type="button" id="sheetx" aria-label="Close">&times;</button></div><div class="sheet-body">${isList ? controls() : ''}${modePanel()}</div></div></div>`;
}
function resetControls() { query = ''; tierSel.clear(); sortBy = 'rank'; sortDir = 'asc'; viewMode = 'cards'; groupTier = false; }
function listSide() {
  if (!wide1072()) return '';
  return `<div class="side-welcome">${panel('Welcome', `<p>${esc(PROFILE.welcome)}</p><div class="flex"><a class="button blue hover" href="#/stats">Open Abb's stats</a></div>`)}</div>` + controls();
}
function tierFilter() {
  const n = {}; curList().forEach(l => n[base(l.tier)] = (n[base(l.tier)] || 0) + 1);
  const chips = TIERS.filter(t => n[t[0]]).map(([k, t, b, x]) => `<button type="button" class="tchip${tierSel.has(k) ? ' on' : ''}" data-ft="${k}" style="--t:${t};--b:${b};--x:${x}">${k}<b>${n[k]}</b></button>`).join('');
  return `<section class="panel fade" style="text-align:left"><details class="mfold" data-fold="tf"${foldOpen('tf')}><summary class="tf-title">Filter by tier${tierSel.size ? `<em>${tierSel.size} selected</em>` : ''}</summary><div class="tf${tierSel.size ? ' has-sel' : ''}" id="tf">${chips}</div>
    <button type="button" class="tf-clear" id="tfclr"${tierSel.size ? '' : ' hidden'}>Clear filter</button></details></section>`;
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
    <div class="span2">${timelinePanel(s)}</div>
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
/* Abb (la dueña de la lista) sale en un recuadro aparte, SIN rango; el ranking numerado es solo de los demás jugadores */
const isOwner = p => norm(p.name) === norm(PROFILE.name);
const players = () => {
  const all = PLAYERS.map(p => {
    const list = (p.levels ? p.levels.map(find).filter(Boolean) : [...LEVELS]).sort((a, b) => a.rank - b.rank);
    return {...p, list, score: p.score ?? list.reduce((t, l) => t + l.points, 0)};
  });
  const rest = all.filter(p => !isOwner(p)).sort((a, b) => b.score - a.score).map((p, i) => ({...p, pos: i + 1}));
  return [...all.filter(isOwner).map(p => ({...p, pos: 0, owner: true})), ...rest];   /* el índice 0 es Abb si está en PLAYERS */
};
let selPlayer = 0, pquery = '';
const label = p => `${p.tag ? `[${esc(p.tag)}] ` : ''}${esc(p.name)}`;

const pMatch = p => (p.name + ' ' + (p.tag || '')).toLowerCase().includes(pquery);
function playerList() {
  const list = players().map((p, i) => ({p, i})).filter(({p}) => !p.owner && pMatch(p));
  return list.map(({p, i}) => `<li class="${i === selPlayer ? 'on' : ''}" data-p="${i}">${flag(p.country)}<b>#${p.pos}</b> ${label(p)} <i>${pf(p.score)}</i></li>`).join('') || '<li class="none">No players found.</li>';
}
function ownerBox() {
  const o = players()[0]; if (!o || !o.owner || !pMatch(o)) return '';
  return `<ul class="sv-owner"><li class="${selPlayer === 0 ? 'on' : ''}" data-p="0">${flag(o.country)}<b>#0</b> ${label(o)} <i>${pf(o.score)}</i></li></ul>`;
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
      <div id="pown">${ownerBox()}</div><ul id="plist">${playerList()}</ul></div>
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
  const page = cm ? (cl ? 'compislevel' : 'compis') : ['stats', 'rating', 'viewer', 'changelog', 'compischangelog', 'checklist', 'packs'].includes(r) ? r : l ? 'level' : 'list';
  const wide = !['list', 'level', 'compis', 'compislevel'].includes(page), isCompis = ['compis', 'compislevel', 'compischangelog'].includes(page);
  document.body.classList.toggle('wide', wide);
  document.body.classList.toggle('is-list', page === 'list' || page === 'compis');
  document.documentElement.classList.toggle('theme-compis', isCompis);   /* tema verde de la Compis list */
  $('#main').innerHTML = page === 'compis' ? compisOverview() : page === 'compislevel' ? compisDetail(cl) : page === 'stats' ? statsPage(s) : page === 'rating' ? ratingPage() : page === 'viewer' ? statsView() : page === 'changelog' ? changelogPage() : page === 'compischangelog' ? changelogPage(true) : page === 'checklist' ? checklistPage() : page === 'packs' ? packsPage() : l ? detail(l) : overview();
  $('#side').innerHTML = wide ? '' : isCompis ? compisSide() : listSide();
  const fw = $('#fabwrap') || document.body.appendChild(Object.assign(document.createElement('div'), {id: 'fabwrap'}));
  fw.innerHTML = !wide1072() ? fabHtml(page === 'list') : '';
  paintMode();
  watch();
  document.querySelectorAll('nav [data-r]').forEach(a => a.classList.toggle('active', a.dataset.r === (page === 'level' ? 'list' : page === 'compislevel' ? 'compis' : page)));
  /* barra con scroll horizontal: se centra el apartado activo */
  const ai = document.querySelector('nav .nav-item.active'), ag = ai && ai.parentElement;
  if (ag && ag.scrollWidth > ag.clientWidth) ag.scrollLeft = ai.offsetLeft - (ag.clientWidth - ai.offsetWidth) / 2;
  const names = {stats: "Abb's Stats", rating: 'Rating', viewer: 'Stats Viewer', changelog: 'Changelog', compis: 'Compis list', compischangelog: 'Compis changelog', checklist: 'Checklist', packs: 'Packs'};
  document.title = (page === 'level' ? `#${l.rank} ${l.name}` : page === 'compislevel' ? `#${cl.rank} ${cl.name}` : names[page] || "Abb's Extreme Demonlist") + (page === 'list' ? '' : " · Abb's Demonlist");
  const q = $('#q'); if (q) q.oninput = e => { query = e.target.value.toLowerCase(); if (route.length > 2) location.hash = '#/'; else { $('#main').innerHTML = overview(); watch(); } };
  const tf = $('#tf'); if (tf) {
    const apply = () => { if (route.length > 2) { location.hash = '#/'; return; } $('#main').innerHTML = overview(); watch();
      { const bn = $('.fab-n'); if (bn) bn.textContent = activeCount(); }
      tf.classList.toggle('has-sel', tierSel.size > 0); tf.querySelectorAll('.tchip').forEach(c => c.classList.toggle('on', tierSel.has(c.dataset.ft))); $('#tfclr').hidden = !tierSel.size; };
    tf.onclick = e => { const c = e.target.closest('[data-ft]'); if (!c) return; tierSel.has(c.dataset.ft) ? tierSel.delete(c.dataset.ft) : tierSel.add(c.dataset.ft); apply(); };
    $('#tfclr').onclick = () => { tierSel.clear(); apply(); };
  }
  document.querySelectorAll('#side details[data-fold]').forEach(d => d.ontoggle = () => { if (!wide1072()) fold[d.dataset.fold] = d.open; });
  const fab = $('#fab'); if (fab) {
    const setSheet = v => { sheetOpen = v; $('#sheet').classList.toggle('open', v); fab.setAttribute('aria-expanded', v); };
    fab.onclick = () => setSheet(!sheetOpen); $('#sheetback').onclick = $('#sheetx').onclick = () => setSheet(false);
  }
  const sosel = $('#sosel'); if (sosel) {
    sosel.onchange = () => { sortBy = sosel.value; sortDir = 'asc'; if (route.length > 2) { location.hash = '#/'; return; } render(); };
    $('#sodir').onclick = () => { sortDir = sortDir === 'asc' ? 'desc' : 'asc'; if (route.length > 2) { location.hash = '#/'; return; } render(); };
  }
  const vw = $('#vw'); if (vw) {
    vw.onclick = e => { const c = e.target.closest('[data-view]'); if (!c) return; viewMode = c.dataset.view; if (route.length > 2) { location.hash = '#/'; return; } render(); };
    $('#grp').onchange = e => { groupTier = e.target.checked; if (route.length > 2) { location.hash = '#/'; return; } render(); };
  }
  const abc = $('#abclr'); if (abc) abc.onclick = () => { resetControls(); render(); };
  const tmd = $('#tmd'); if (tmd) {
    const go = d => { if (!d) return; fold.tm = false; sheetOpen = false; tm = {date: d > tmToday() ? tmToday() : d, time: $('#tmt').value}; if (route.length > 2) location.hash = '#/'; else render(); };
    const step = dir => { const ds = tmDates(), cur = tm ? tm.date : tmToday(), c = dir < 0 ? ds.filter(x => x < cur).pop() : ds.find(x => x > cur); if (c) { $('#tmt').value = ''; go(c); } };
    $('#tmgo').onclick = () => go(tmd.value); tmd.onchange = () => go(tmd.value); $('#tmt').onchange = () => tmd.value && go(tmd.value);
    $('#tmprev').onclick = () => step(-1); $('#tmnext').onclick = () => step(1);
    $('#tmnow').onclick = () => { tm = null; sheetOpen = false; render(); };
  }
  const tmb = $('#tmback'); if (tmb) tmb.onclick = e => { e.preventDefault(); tm = null; render(); };
  const cq = $('#cq'); if (cq) cq.oninput = e => { cquery = e.target.value.toLowerCase(); if (page !== 'compis') location.hash = '#/compis'; else { $('#main').innerHTML = compisOverview(); watch(); } };
  const pq = $('#pq'); if (pq) {
    const upd = () => { $('#plist').innerHTML = playerList(); $('#pown').innerHTML = ownerBox(); };
    pq.oninput = e => { pquery = e.target.value.toLowerCase(); upd(); };
    $('#pclr').onclick = () => { pquery = ''; pq.value = ''; upd(); };
    const pick = e => { const li = e.target.closest('[data-p]'); if (li) { selPlayer = +li.dataset.p; upd(); $('#pprof').innerHTML = profile(players()[selPlayer]); } };
    $('#plist').onclick = pick; $('#pown').onclick = pick;
  }
  if (route !== last) { scrollTo(0, 0); last = route; }
}
window.onhashchange = render;
matchMedia('(min-width:1072px)').addEventListener('change', render);
addEventListener('keydown', e => { if (e.key === 'Escape' && sheetOpen) { sheetOpen = false; const sh = $('#sheet'); if (sh) sh.classList.remove('open'); } });
render();