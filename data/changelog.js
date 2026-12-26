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
//   removed -> nivel eliminado: { date, type: "removed", level, from, above, below }   (from = puesto que tenía; above/below = los niveles entre los que estaba)
//                 opcional: brings: "Nivel"  -> añade "This moves X up into the Main List." (el nivel que sube de la Extended a la Main)
//
//   from / to / posA / posB -> puestos (números).  above = nivel que queda justo DEBAJO en el ranking (el más fácil),
//   below = nivel que queda justo ENCIMA (el más difícil). Si no hay uno de los dos (primer o último puesto), bórralo.
//
// CAMPOS OPCIONALES (valen para cualquier tipo):
//   pushes      -> nombre del nivel que el cambio empuja de la Main List a la Extended List. Añade al final
//                  "This pushes X into the Extended List."  (con  into: "Legacy"  se cambia el nombre de la lista).
//   explanation -> texto largo. Si lo pones, el anuncio muestra una flecha que despliega "Explanation of the change".
const CHANGELOG = [
  {date: "2026-12-26", type: "raised", level: "Down Bass", from: 48, to: 45, above: "PROTOFLICKER", below: "moment"},
  {date: "2026-12-26", type: "added", level: "Down Bass", to: 48, above: "Untitled", below: "Galaxy Gas", pushes: "Karma"},
  {date: "2026-12-24", type: "added", level: "Conical Depression", to: 46, above: "Galaxy Gas", below: "PROTOFLICKER", pushes: "Prismatic Haze"},
  {date: "2026-12-23", type: "added", level: "vast waters", to: 62, above: "Fair Morning", below: "Concaved Memories"},
  {date: "2026-12-21", type: "added", level: "Cat Planet", to: 55, above: "To The Blue Moon", below: "ETERNAL"},
  {date: "2026-12-20", type: "added", level: "Heartbeat", to: 58, above: "Glide", below: "Novalis"},
  {date: "2026-12-19", type: "added", level: "Glide", to: 58, above: "Concaved Memories", below: "Novalis"},
  {date: "2026-12-17", type: "added", level: "Fair Morning", to: 59, above: "Warios Gold MinE", below: "Concaved Memories"},
  {date: "2026-12-17", type: "added", level: "NecropoliX", to: 62, above: "nowdead", below: "morning vibe"},
  {date: "2026-12-16", type: "added", level: "I NEVER DREAM", to: 64, above: "Volume", below: "Napalm"},
  {date: "2026-12-15", type: "added", level: "Under lavaland", to: 60, above: "morning vibe", below: "Warios Gold MinE"},
  {date: "2026-12-14", type: "added", level: "Volume", to: 63, above: "Red World Rebirth", below: "Napalm"},
  {date: "2026-12-12", type: "added", level: "Decay", to: 71, above: "Misty Mountains", below: "Fun Friday"},
  {date: "2026-12-11", type: "added", level: "Fun Friday", to: 70, above: "Misty Mountains", below: "Cataclysm"},
  {date: "2026-12-07", type: "raised", level: "Summer Sky", from: 34, to: 25, above: "Bausha Vortex", below: "Berserk",
    explanation: "Considering the opinions of some players who beat the level and other who have significant progress, we came to the obvious conclussion that Summer Sky is so much harder. Summer Sky won against: #33 - Darkened, #32 - Wild Rose, #31 - Rash, #30 - Milo, #29 - Necrocide, #28 - Mystic, #27 - Chroma II, #26 - Cloud #25, - Bausha Vortex. Summer Sky lost against: #24 - Berserk, #23 - Hyper Liminal, #22 - Black Blizzard. Conclusion: Summer Sky sits best placed over Bausha Vortex, at #25."
  },
  {date: "2026-12-06", type: "added", level: "Prismatic Haze", to: 50, above: "Sigma Interface", below: "Karma", pushes: "Sigma Interface"},
  {date: "2026-12-06", type: "lowered", level: "Minions", from: 63, to: 72, above: "Neferrous", below: "troll levle",
    explanation: "The level was initially placed at that spot beacuse of the horrendous chokepoint at the end of the level, looking back at it... its not that interesting of a chokepoint. So it was decided to move the level down by a ton, winning just so ever slightly over the bottom of the list to levels such as Acu and Neferrous, but losing to Troll Level."
  },
  {date: "2026-12-06", type: "added", level: "Artificial Ascent", to: 14, above: "Xronier", below: "Killbot", pushes: "aftermath"},
  {date: "2026-12-04", type: "added", level: "Galaxy Gas", to: 45, above: "Untitled",  below: "PROTOFLICKER", pushes: "playing possum"},
  {date: "2026-12-02", type: "added", level: "Sunset Sandstorm", to: 8, above: "Tapwreck",  below: "Wasureta", pushes: "ETERNAL"},
  {date: "2026-12-01", type: "lowered", level: "cloud", from: 21, to: 24, above: "Bausha Vortex",  below: "Berserk",
    explanation: "One of the main factors for Cloud's initial placement was the horrendous balancing the level has combined with its skill-based nature + the experience that came with it, looking at it now and analyzing the levels near it, its 100% not close to Black Blizzard. After that, we studied more levels that were placed under Cloud, the level lost against Hyper Liminal and Berserk, for it to win against CHROMA II and mystic."
  },
  {date: "2026-11-30", type: "swap",    a: "Killbot", posA: 12, b: "Xronier", posB: 13,
    explanation: "Looking back at both levels being so close together, the debate of \"Xronier's actual difficulty\" returned, as it is a very weird level to rank properly beacuse of the experience and the type of level, its a very learny, fast paced, muscle memory demon that is also really, REALLY short, so its first placement was very weird to calculate. Looking down at Killbot (level directly below) Xronier felt really off by the passing of time, so after a long while, it was decided to study the levels of similar difficulty as Xronier. The results concluded on Xronier winning against Diamond disco, Delta interface, and Falling being the last level to lose against it, then losing to Killbot directly, as the next level to judge would be Chromatic haze, which is a whole tier higher. All this meant that the best possible outcome was to just swap Killbot and Xronier, moving Killbot up one spot."
  },
  {date: "2026-11-30", type: "raised",  level: "PROTOFLICKER",  from: 44, to: 43, above: "Untitled",   below: "moment"},
  {date: "2026-11-30", type: "lowered", level: "Bausha Vortex", from: 22, to: 24, above: "CHROMA II",  below: "Berserk"},
  {date: "2026-11-30", type: "swap",    a: "Storming Summit", posA: 3, b: "Arctic Lights", posB: 4,
   explanation: "As a result of analyzing these levels and completions by time to time, seeing the experiences and overall difficulty of the level, we've come to the conclusion that Storming Summit is probably harder than Arctic Lights (this change is highly subject to change)."},
  {date: "2026-11-27", type: "added",   level: "milo",          to: 28,           above: "RASH",       below: "Necrocide", pushes: "To The Blue Moon"},

  // ===== HISTORIAL RECONSTRUIDO (niveles añadidos por orden de fecha de completado, según el ranking actual) =====
  {date: "2026-11-25", type: "added", level: "X84", to: 1, above: "Ghoul", pushes: "Annihilation Nation"},
  {date: "2026-10-17", type: "added", level: "playing possum", to: 47, above: "ETERNAL", below: "aftermath", pushes: "Novalis"},
  {date: "2026-10-12", type: "added", level: "Bausha Vortex", to: 21, above: "Hyper Liminal", below: "cloud", pushes: "Concaved Memories"},
  {date: "2026-10-03", type: "added", level: "Chromatic Haze", to: 10, above: "Xronier", below: "Erebus", pushes: "Warios Gold MinE"},
  {date: "2026-10-02", type: "added", level: "Betrayal of Fate", to: 33, above: "Bloodbath", below: "Infinite Inversion", pushes: "morning vibe"},
  {date: "2026-09-24", type: "added", level: "Tapwreck", to: 7, above: "Sonic Wave", below: "Wasureta", pushes: "nowdead"},
  {date: "2026-09-22", type: "added", level: "distraught", to: 15, above: "Quantum Processing", below: "Aesthetic", pushes: "Napalm"},
  {date: "2026-09-21", type: "added", level: "Aesthetic", to: 14, above: "Quantum Processing", below: "Diamond Disco", pushes: "Red World Rebirth"},
  {date: "2026-09-17", type: "added", level: "Hyper Liminal", to: 17, above: "Berserk", below: "cloud", pushes: "Minions"},
  {date: "2026-09-04", type: "added", level: "Red World Rebirth", to: 49, above: "Minions", below: "Napalm", pushes: "Zettabyte"},
  {date: "2026-09-04", type: "added", level: "Red World", to: 63, above: "rauchkammer", below: "Through The Decay"},
  {date: "2026-08-29", type: "added", level: "rauchkammer", to: 63, below: "Through The Decay"},
  {date: "2026-07-18", type: "added", level: "Diamond Disco", to: 13, above: "Quantum Processing", below: "Delta Interface", pushes: "STRATUS"},
  {date: "2026-07-11", type: "added", level: "Summer Sky", to: 23, above: "OneAttempt", below: "DARKENED", pushes: "Voided"},
  {date: "2026-07-01", type: "added", level: "Arctic Lights", to: 2, above: "Storming Summit", below: "Ghoul", pushes: "UltraSans"},
  {date: "2026-06-26", type: "added", level: "cloud", to: 14, above: "Berserk", below: "Black Blizzard", pushes: "Hidden in the Sand"},
  {date: "2026-06-26", type: "added", level: "angel", to: 32, above: "Karma", below: "Untitled", pushes: "Cataclysm"},
  {date: "2026-05-25", type: "added", level: "nowdead", to: 42, above: "Napalm", below: "morning vibe", pushes: "Misty Mountains"},
  {date: "2026-05-23", type: "added", level: "Falling", to: 10, above: "Delta Interface", below: "Killbot", pushes: "niwa"},
  {date: "2026-05-17", type: "added", level: "Quantum Processing", to: 11, above: "Black Blizzard", below: "Delta Interface", pushes: "troll levle"},
  {date: "2026-05-16", type: "added", level: "Xronier", to: 8, above: "Killbot", below: "Erebus", pushes: "Neferrous"},
  {date: "2026-05-15", type: "added", level: "Warios Gold MinE", to: 37, above: "morning vibe", below: "Concaved Memories", pushes: "Acu"},
  {date: "2026-05-13", type: "added", level: "To The Blue Moon", to: 33, above: "Annihilation Nation", below: "ETERNAL", pushes: "the super hotdog"},
  {date: "2026-05-12", type: "added", level: "Blade of Justice", to: 19, above: "Artifice", below: "OneAttempt", pushes: "Through The Decay"},
  {date: "2026-05-01", type: "added", level: "Killbot", to: 8, above: "Delta Interface", below: "Erebus"},
  {date: "2026-02-22", type: "added", level: "Omega", to: 4, above: "Wasureta", below: "Eternal Moment"},
  {date: "2026-02-14", type: "added", level: "Storming Summit", to: 2, above: "Eternal Moment", below: "Ghoul"},
  {date: "2026-02-06", type: "added", level: "Eternal Moment", to: 2, above: "Wasureta", below: "Ghoul"},
  {date: "2026-01-31", type: "added", level: "Sonic Wave", to: 3, above: "Erebus", below: "Wasureta"},
  {date: "2026-01-27", type: "added", level: "aftermath", to: 25, above: "ETERNAL", below: "Sigma Interface"},
  {date: "2026-01-26", type: "added", level: "Wild Rose", to: 11, above: "DARKENED", below: "RASH"},
  {date: "2026-01-24", type: "added", level: "Necrocide", to: 9, above: "RASH", below: "Mystic"},
  {date: "2026-01-21", type: "added", level: "Delta Interface", to: 4, above: "Black Blizzard", below: "Erebus"},
  {date: "2025-12-31", type: "added", level: "Ghoul", to: 1, above: "Wasureta"},
  {date: "2025-12-23", type: "added", level: "Napalm", to: 26, above: "Minions", below: "morning vibe"},
  {date: "2025-12-19", type: "added", level: "Through The Decay", to: 39, below: "the super hotdog"},
  {date: "2025-12-18", type: "added", level: "Voided", to: 29, above: "UltraSans", below: "STRATUS"},
  {date: "2025-12-17", type: "added", level: "Berserk", to: 4, above: "CHROMA II", below: "Black Blizzard"},
  {date: "2025-12-17", type: "added", level: "PROTOFLICKER", to: 17, above: "Karma", below: "Untitled"},
  {date: "2025-11-30", type: "added", level: "morning vibe", to: 23, above: "Minions", below: "Concaved Memories"},
  {date: "2025-11-23", type: "added", level: "Erebus", to: 2, above: "Black Blizzard", below: "Wasureta"},
  {date: "2025-11-10", type: "added", level: "Wasureta", to: 1, above: "Black Blizzard"},
  {date: "2025-09-19", type: "added", level: "Ecstasy", to: 10, above: "Elixir", below: "Bloodbath"},
  {date: "2025-09-11", type: "added", level: "Untitled", to: 13, above: "Karma", below: "moment"},
  {date: "2025-09-02", type: "added", level: "DARKENED", to: 5, above: "OneAttempt", below: "RASH"},
  {date: "2025-05-24", type: "added", level: "Concaved Memories", to: 17, above: "Minions", below: "Novalis"},
  {date: "2025-05-11", type: "added", level: "the super hotdog", to: 28, below: "Acu"},
  {date: "2025-04-12", type: "added", level: "OneAttempt", to: 5, above: "Artifice", below: "RASH"},
  {date: "2025-04-06", type: "added", level: "RASH", to: 4, above: "Artifice", below: "Mystic"},
  {date: "2025-02-17", type: "added", level: "Minions", to: 15, above: "Zettabyte", below: "Novalis"},
  {date: "2025-02-16", type: "added", level: "Elixir", to: 7, above: "gravity", below: "Bloodbath"},
  {date: "2025-02-09", type: "added", level: "Infinite Inversion", to: 5, above: "Bloodbath", below: "Artifice"},
  {date: "2025-02-05", type: "added", level: "Novalis", to: 12, above: "Zettabyte", below: "Annihilation Nation"},
  {date: "2025-02-05", type: "added", level: "Acu", to: 21, below: "Neferrous"},
  {date: "2025-02-03", type: "added", level: "Black Blizzard", to: 1, above: "CHROMA II"},
  {date: "2025-02-03", type: "added", level: "ETERNAL", to: 9, above: "Annihilation Nation", below: "Sigma Interface"},
  {date: "2025-01-12", type: "added", level: "Mystic", to: 2, above: "Artifice", below: "CHROMA II"},
  {date: "2025-01-03", type: "added", level: "Neferrous", to: 17, below: "troll levle"},
  {date: "2024-12-22", type: "added", level: "UltraSans", to: 11, above: "Hidden in the Sand", below: "STRATUS"},
  {date: "2024-12-22", type: "added", level: "Hidden in the Sand", to: 11, above: "Cataclysm", below: "STRATUS"},
  {date: "2024-12-22", type: "added", level: "Cataclysm", to: 11, above: "Misty Mountains", below: "STRATUS"},
  {date: "2024-12-21", type: "added", level: "Annihilation Nation", to: 8, above: "Zettabyte", below: "Sigma Interface"},
  {date: "2024-11-15", type: "added", level: "Karma", to: 6, above: "Sigma Interface", below: "moment"},
  {date: "2024-09-25", type: "added", level: "Sigma Interface", to: 6, above: "Zettabyte", below: "moment"},
  {date: "2024-09-23", type: "added", level: "Misty Mountains", to: 8, above: "niwa", below: "STRATUS"},
  {date: "2024-08-29", type: "added", level: "niwa", to: 8, above: "troll levle", below: "STRATUS"},
  {date: "2024-08-14", type: "added", level: "gravity", to: 4, above: "moment", below: "Bloodbath"},
  {date: "2024-07-29", type: "added", level: "CHROMA II", to: 1, above: "Artifice"},
  {date: "2024-07-24", type: "added", level: "Bloodbath", to: 2, above: "moment", below: "Artifice"},
  {date: "2024-07-18", type: "added", level: "Artifice", to: 1, above: "moment"},
  {date: "2024-07-11", type: "added", level: "Zettabyte", to: 2, above: "STRATUS", below: "moment"},
  {date: "2024-07-10", type: "added", level: "moment", to: 1, above: "STRATUS"},
  {date: "2024-02-24", type: "added", level: "STRATUS", to: 1, above: "troll levle"},
  {date: "2022-11-02", type: "added", level: "troll levle", to: 1},
];
