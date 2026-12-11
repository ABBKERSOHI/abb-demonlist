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
  {date: "2026-12-11", type: "raised", level: "Call Me Maybe", from: 12, to: 11, above: "The Rupture", below: "FRAGILE"},
  {date: "2026-12-11", type: "lowered", level: "Call Me Maybe", from: 11, to: 12, above: "Bloodlust", below: "The Rupture"},
  {date: "2026-12-11", type: "raised", level: "Call Me Maybe", from: 12, to: 11, above: "The Rupture", below: "FRAGILE"},
  {date: "2026-12-11", type: "raised", level: "Call Me Maybe", from: 13, to: 12, above: "Bloodlust", below: "The Rupture"},
  {date: "2026-12-11", type: "added", level: "Jigsaw", to: 9, above: "FRAGILE", below: "SaulGoodman"},
  {date: "2026-12-11", type: "added", level: "The Rupture", to: 10, above: "Bloodlust", below: "FRAGILE"},
  {date: "2026-12-11", type: "added", level: "Bloodlust", to: 10, above: "Call Me Maybe", below: "FRAGILE"},
  {date: "2026-12-11", type: "added", level: "Sakupen Circles", to: 4, above: "Firework", below: "CHIL"},
  {date: "2026-12-11", type: "added", level: "Call Me Maybe", to: 9, above: "Storming Summit", below: "FRAGILE"},
  {date: "2026-12-11", type: "added", level: "Storming Summit", to: 9, below: "FRAGILE"},
];
