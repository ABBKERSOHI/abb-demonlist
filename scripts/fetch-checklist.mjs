// Descarga la pestaña "Tha Levles" de dos spreadsheets del mismo equipo y genera data/checklist.js:
//   - Non-Listworthy Extreme Demons (NLW): de Beginner a Merciless
//   - Listworthy Extreme Demons (LW): de Merciless a Unfathomable
// Uso: node scripts/fetch-checklist.mjs                      (descarga de Google)
//      node scripts/fetch-checklist.mjs nlw.csv lw.csv        (prueba con CSV locales)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const SHEET_NAME = 'Tha Levles';
const SOURCES = [
  {key: 'NLW', id: '1YxUE2kkvhT2E6AjnkvTf-o8iu_shSLbuFkEFcZOvieA', gid: '821869496', minTiers: 8, minLevels: 500},
  {key: 'LW', id: '15YvW2rRQKlkNpdFMTaRt9CWefDkng6BSh6xRDXSw9r8', gid: null, minTiers: 4, minLevels: 80},   // la pestaña se busca por su nombre
];
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'checklist.js');

/* CSV mínimo (comillas, comas y saltos de línea dentro de celdas) */
export function parseCsv(t) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/* Cada tier empieza con una fila cuya columna B es «| Nombre Tier»; los niveles son las filas siguientes */
export function parseTiers(rows) {
  const tiers = []; let cur = null;
  for (const r of rows) {
    const b = (r[1] || '').trim();
    const m = /^\|\s*(.+?)\s*$/.exec(b);
    if (m) {                                                           // cabecera: solo cuentan las que terminan en «Tier» (las demás secciones se ignoran)
      const t = /^(.+?)\s+tier$/i.exec(m[1]); cur = t ? {tier: t[1].trim().toUpperCase(), levels: []} : null; if (cur) tiers.push(cur); continue;
    }
    /* un nivel real tiene creador (col C) y duración (col D); así se descartan avisos, notas, IDs sueltos y filas vacías */
    if (cur && b && (r[2] || '').trim() && (r[3] || '').trim()) cur.levels.push(b.replace(/\s+/g, ' '));
  }
  return tiers;
}

async function get(url) { const r = await fetch(url, {redirect: 'follow'}); if (!r.ok) throw new Error(`HTTP ${r.status} en ${url}`); return r.text(); }
const valid = (tiers, src) => tiers.filter(t => t.levels.length).length >= src.minTiers && tiers.reduce((n, t) => n + t.levels.length, 0) >= src.minLevels;
async function download(src) {
  const urls = [];
  if (src.gid) urls.push(`https://docs.google.com/spreadsheets/d/${src.id}/export?format=csv&gid=${src.gid}`);
  urls.push(`https://docs.google.com/spreadsheets/d/${src.id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(SHEET_NAME)}`);
  let last;
  for (const u of urls) {
    try { const tiers = parseTiers(parseCsv(await get(u))); if (valid(tiers, src)) return tiers; last = new Error(`La hoja ${src.key} no tiene el formato esperado: ${u}`); }
    catch (e) { last = e; }
  }
  throw last;
}
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/* une las dos hojas: si un tier está en las dos (Merciless), se juntan sus niveles sin repetir */
export function merge(lists) {
  const by = new Map();
  for (const tiers of lists) {
    const prev = new Map([...by].map(([k, o]) => [k, new Set(o.seen)]));            // lo que ya venía de hojas anteriores (los repetidos DENTRO de una hoja son niveles distintos con el mismo nombre y se respetan)
    for (const t of tiers) {
      if (!by.has(t.tier)) by.set(t.tier, {tier: t.tier, levels: [], seen: new Set()});
      const o = by.get(t.tier), before = prev.get(t.tier) || new Set();
      for (const l of t.levels) if (!before.has(norm(l))) { o.seen.add(norm(l)); o.levels.push(l); }
    }
  }
  return [...by.values()].map(({tier, levels}) => ({tier, levels}));
}

const files = process.argv.slice(2);
const lists = [];
for (let i = 0; i < SOURCES.length; i++) {
  const src = SOURCES[i];
  const tiers = files[i] ? parseTiers(parseCsv(fs.readFileSync(files[i], 'utf8'))) : await download(src);
  if (!valid(tiers, src)) { console.error(`Formato inesperado en ${src.key}: no se escribe nada.`); process.exit(1); }
  lists.push(tiers);
}
const tiers = merge(lists);
const total = tiers.reduce((n, t) => n + t.levels.length, 0);
const body = '// ===== CHECKLIST (NLW + LW) =====\n// Generado automáticamente desde las spreadsheets "Non-Listworthy Extreme Demons" y "Listworthy Extreme Demons" (pestaña Tha Levles). NO EDITAR A MANO: se sobrescribe.\n'
  + SOURCES.map(s => `// Fuente ${s.key}: https://docs.google.com/spreadsheets/d/${s.id}/\n`).join('')
  + 'const CHECKLIST = [\n' + tiers.map(t => `  {tier: ${JSON.stringify(t.tier)}, levels: ${JSON.stringify(t.levels)}},`).join('\n') + '\n];\n';
const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
if (old !== body) { fs.writeFileSync(OUT, body); console.log(`checklist.js actualizado: ${tiers.length} tiers, ${total} niveles.`); } else console.log('Sin cambios.');
