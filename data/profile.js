// ===== DATOS DEL "JUGADOR" (tú) =====
// Los nombres de las listas deben coincidir con el nombre de un nivel de levels.js.
const PROFILE = {
  name: "Abb",
  welcome: "Welcome to my personal extreme demon list! Here you will find every extreme demon I have completed, with stats, notes and ranking.",
  highlights: {
    "Top 5 favourite": ["X84", "Ghoul", "Xronier", "Berserk", "gravity"],
    "Top 5 least favourite": ["distraught", "cloud", "Mystic", "Acu", "Prismatic Haze"],
    "Top 5 luckiest": ["Hyper Liminal", "Delta Interface", "UltraSans", "aftermath", "Ghoul"],
    "Top 5 least lucky": ["cloud", "Acu", "Mystic", "Diamond Disco", "milo"]
  }
};

// ===== PUNTOS =====
// Cada nivel da puntos según su posición CONTANDO DESDE ABAJO: el último da 1 punto y cada nivel por encima da un poco más.
// puntos = (posición desde abajo) ^ POINTS_CURVE.   1 = sube de forma lineal;  1.3 = los niveles de arriba valen algo más;  2 = mucho más.
// Si añades un nivel, los que quedan por encima suben de valor solos (hay un escalón más). La puntuación de un jugador es la suma de sus niveles.
const POINTS_CURVE = 1.1;

// ===== STATS VIEWER: JUGADORES =====
// Cada jugador sale en la lista de la izquierda del Stats Viewer (el buscador filtra por nombre o tag).
//   name    -> nombre
//   tag     -> clan/equipo que sale entre corchetes (vacío = sin tag)
//   country -> código de país de 2 letras para la bandera ("es", "us"...). Vacío = sin bandera
//   levels  -> NIVELES QUE HA PASADO: escribe el nombre tal cual sale en data/levels.js
//              (da igual mayúsculas/minúsculas). Los puntos del jugador son la suma de los puntos de esos niveles.
//
// Los jugadores se ordenan SOLOS por puntos: si a otro jugador le metes niveles que sumen más, sube en el ranking.
//
// AÑADIR UN JUGADOR: copia una línea {name: ..., levels: [...]}, pégala dentro de PLAYERS y cambia sus datos.
// AÑADIR UN NIVEL A UN JUGADOR: escribe su nombre dentro de su lista "levels" (no importa el orden).
// QUITAR UN NIVEL A UN JUGADOR: borra su nombre de la lista.
// Si una vez metido el nivel no aparece, revisa que esté escrito igual que en data/levels.js.
const PLAYERS = [
  {name: "ABB", tag: "KRSH", country: "es"},
  {name: "JustCheesy", tag: "Mikan", country: "es", levels: [
    "I NEVER DREAM", "Storming Summit", "Black Blizzard", "RASH", "Betrayal of Fate", "playing possum", "To The Blue Moon",
    "Annihilation Nation", "Zettabyte", "Hidden in the Sand", "troll levle", "Acu"
  ]},
  {name: "EMI", tag: "Mikan",country: "cl", levels: [
    "Prismatic Haze", "arctic lights", "eternal moment", "omega", "wasureta", "Sonic wave", "Erebus", "Chromatic haze", "Delta Interface", "aesthetic", "distraught",
    "Black blizzard", "chroma ii", "blade of justice", "Bloodbath", "moment", "untitled", "aftermath", "Cataclysm", "niwa", "troll levle", "acu", "red world"
  ]},
  {name: "Zesorque", tag: "HOLA", country: "es", levels: [
    "Volume", "Cat Planet", "Prismatic Haze", "arctic lights", "Sonic wave", "Delta Interface", "Bausha vortex", "chroma ii",
    "betrayal of fate", "Bloodbath", "sigma interface", "aftermath", "Cataclysm", "nowdead", "red world rebirth", "niwa",
    "acu", "redworld"
  ]},
  {name: "Neutrark", tag: "HOLA", country: "es", levels: [
    "Prismatic Haze", "arctic lights", "wasureta", "chroma ii", "milo", "infinite inversion", "gravity", "moment", "untitled",
    "annihilation nation", "nowdead", "napalm", "zettabyte", "voided", "cataclysm", "misty mountains",
    "niwa", "troll levle", "acu", "the super hotdog", "rauchkammer"
  ]},

  {name: "Tahi", tag: "QUIERO UNA PANCHA", country: "es", levels: [
    "Chromatic Haze", "Prismatic Haze", "arctic lights", "wasureta", "moment", "aftermath", "niwa", "Acu", "the super hotdog"
  ]},

  {name: "Sarili", tag: "HOLA", country: "ro", levels: [
    "I NEVER DREAM", "Prismatic Haze", "niwa", "Acu"
  ]},

  {name: "Samule", tag: "HOLA", country: "es", levels: [
    "Storming Summit", "Wasureta", "RASH", "Bloodbath", "gravity", "moment", "Untitled", "Sigma Interface", "nowdead",
    "Napalm", "Cataclysm", "niwa", "Acu", "rauchkammer"
  ]},
  {name: "DeividG", tag: "HOLA", country: "es", levels: [
    "Arctic Lights", "Wasureta", "Erebus", "Delta Interface", "Quantum Processing", "Black Blizzard", "Bausha Vortex",
    "Blade of Justice", "Bloodbath", "Prismatic Haze", "Sigma Interface", "aftermath", "Cat Planet", "Annihilation Nation",
    "Heartbeat", "nowdead", "Red World Rebirth", "UltraSans", "Cataclysm", "Misty Mountains", "niwa", "troll levle", "Acu",
    "the super hotdog", "Red World", "rauchkammer"
  ]},
  {name: "TheSantyy", tag: "HOLA", country: "es", levels: [
    "Wasureta", "Untitled", "nowdead", "Napalm", "Voided", "UltraSans", "Cataclysm", "Misty Mountains", "niwa", "troll levle",
    "Acu"
  ]},
  {name: "Nines", tag: "HOLA", country: "es", levels: [
    "Sonic Wave", "Quantum Processing", "Black Blizzard", "Blade of Justice", "Bloodbath", "gravity", "moment",
    "Conical Depression", "aftermath", "Heartbeat", "Fair Morning", "I NEVER DREAM", "Red World Rebirth",
    "Hidden in the Sand", "Cataclysm", "niwa", "troll levle", "Acu", "Through The Decay", "Red World", "rauchkammer"
  ]},
  {name: "RubenChuGD", tag: "HOLA", country: "es", levels: [
    "Arctic Lights", "Sunset Sandstorm", "Sonic Wave", "Artificial Ascent", "Delta Interface", "Quantum Processing",
    "Black Blizzard", "Blade of Justice", "Bloodbath", "moment", "Conical Depression", "Galaxy Gas", "Sigma Interface",
    "aftermath", "To The Blue Moon", "Annihilation Nation", "Heartbeat", "Glide", "nowdead", "Volume", "Red World Rebirth",
    "Hidden in the Sand", "Cataclysm", "Misty Mountains", "Acu", "Through The Decay", "Red World", "rauchkammer"
  ]},
  {name: "Kimmerz", tag: "QW3", country: "es", levels: [
    "Wasureta", "Sonic Wave", "Quantum Processing", "milo", "Blade of Justice", "Bloodbath", "gravity", "moment", "aftermath",
    "Cat Planet", "Heartbeat", "Hidden in the Sand", "Cataclysm", "niwa", "Acu", "the super hotdog", "Through The Decay",
    "rauchkammer"
  ]},
  {name: "VPR", tag: "HOLA", country: "es", levels: [
    "Quantum Processing", "Blade of Justice", "Bloodbath", "aftermath", "Heartbeat", "Red World Rebirth",
    "Hidden in the Sand", "Cataclysm", "niwa", "Acu", "the super hotdog", "Through The Decay", "Red World", "rauchkammer"
  ]},
];
