// ===== CHANGELOG =====
// Cada bloque { ... } es UN anuncio (como los mensajes del canal "changelog" del Discord de Pointercrate).
// EL DE ARRIBA ES EL MÁS RECIENTE. Para anunciar un cambio nuevo: copia un bloque del mismo tipo, pégalo ARRIBA DEL TODO y cambia los datos.
// Los nombres de nivel se escriben tal cual en data/levels.js (si existe, el nombre sale como enlace a su página).
// "date" en formato AAAA-MM-DD. "time" es opcional (por ejemplo "12:45") y sale junto a la fecha.
//
// TIPOS DE ANUNCIO:
//   added   -> nivel nuevo:   { date, type: "added",   level, to,       above, below }
//   raised  -> sube puestos:  { date, type: "raised",  level, from, to, above, below }
//   lowered -> baja puestos:  { date, type: "lowered", level, from, to, above, below }
//   swap    -> intercambio:   { date, type: "swap",    a, posA, b, posB }   (a queda por encima de b)
//
//   from / to / posA / posB -> puestos (números).  above = nivel que queda justo DEBAJO en el ranking (el más fácil),
//   below = nivel que queda justo ENCIMA (el más difícil). Si no hay uno de los dos (primer o último puesto), bórralo.
//
// CAMPOS OPCIONALES (valen para cualquier tipo):
//   pushes      -> nombre del nivel que el cambio empuja de la Main List a la Extended List. Añade al final
//                  "This pushes X into the Extended List."  (con  into: "Legacy"  se cambia el nombre de la lista).
//   explanation -> texto largo. Si lo pones, el anuncio muestra una flecha que despliega "Explanation of the change".
const CHANGELOG = [
  {date: "2026-11-30", type: "raised",  level: "Protoflicker",  from: 45, to: 43, above: "Untitled",   below: "Moment"},
  {date: "2026-11-30", type: "lowered", level: "Bausha Vortex", from: 22, to: 24, above: "Chroma II",  below: "Berserk"},
  {date: "2026-11-30", type: "swap",    a: "Storming Summit", posA: 3, b: "Arctic Lights", posB: 4,
   explanation: "As a result of analyzing these levels and completions by time to time, seeing the experiences and overall difficulty of the levels, we've come to the conclusion that Storming Summit is probably harder than Arctic Lights (this change is highly subject to change)."},
  {date: "2026-11-27", type: "added",   level: "Milo",          to: 28,           above: "Rash",       below: "Necrocide", pushes: "To the Blue Moon"},
];
