// ===== COMPIS CHANGELOG =====
// Igual que data/changelog.js, pero para la Compis List. EL DE ARRIBA ES EL MÁS RECIENTE:
// para anunciar un cambio, copia un bloque, pégalo ARRIBA DEL TODO y cambia los datos.
// Los nombres de nivel se escriben tal cual en data/compis.js (si existe, el nombre sale como enlace a su página).
// "date" en formato AAAA-MM-DD. "time" es opcional (por ejemplo "12:45").
//
// TIPOS (los mismos que en el changelog de Abb; aquí no hay Main/Extended, así que no se usa "pushes"):
//   added   -> { date, type: "added",   level, to,       above, below, by }
//   raised  -> { date, type: "raised",  level, from, to, above, below }
//   lowered -> { date, type: "lowered", level, from, to, above, below }
//   swap    -> { date, type: "swap",    a, posA, b, posB }
//   removed -> { date, type: "removed", level, from, above, below }
// above = nivel que queda justo DEBAJO en el ranking, below = nivel justo ENCIMA (bórralo si no hay).
// OPCIONALES: by -> quién lo ha completado, por ejemplo "[HOLA] Tahi" (añade ", completed by ..."); explanation -> texto desplegable.
const COMPIS_CHANGELOG = [
  {date: "2026-12-11", type: "added", level: "Fragile", to: 1, by: "[HOLA] Tahi"},
];
