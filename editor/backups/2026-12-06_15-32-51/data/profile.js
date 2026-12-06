// ===== DATOS DEL "JUGADOR" (tú) =====
// Los nombres de las listas deben coincidir con el nombre de un nivel de levels.js.
const PROFILE = {
  name: "Abb",
  welcome: "Welcome to my personal extreme demon list! Here you will find every extreme demon I have completed, with stats, notes and ranking.",
  highlights: {
    "Top 5 favourite": ["X84", "Ghoul", "Xronier", "Berserk", "Gravity"],
    "Top 5 least favourite": ["Distraught", "Cloud", "Mystic", "Acu", "Nowdead"],
    "Top 5 luckiest": ["Hyper Liminal", "Delta Interface", "UltraSans", "Aftermath", "Ghoul"],
    "Top 5 least lucky": ["Cloud", "Acu", "Mystic", "Diamond Disco", "Milo"]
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
  {name: "ABB", tag: "KRSH", country: "es", levels: [
    "Artificial Ascent", "X84", "Galaxy Gas", "Sunset Sandstorm", "Ghoul", "Storming Summit", "Arctic Lights", "Eternal Moment", "Omega", "Wasureta",
    "Tapwreck", "Sonic Wave", "Erebus", "Chromatic Haze", "Xronier", "Killbot", "Falling",
    "Delta Interface", "Diamond Disco", "Aesthetic", "Distraught", "Quantum Processing",
    "Black Blizzard", "Cloud", "Hyper Liminal", "Berserk", "Bausha Vortex", "Chroma II",
    "Mystic", "Necrocide", "Milo", "Rash", "Wild Rose", "Darkened", "Summer Sky", "OneAttempt",
    "Blade of Justice", "Artifice", "Infinite Inversion", "Betrayal of Fate", "Bloodbath",
    "Ecstasy", "Elixir", "Gravity", "Moment", "Untitled", "Angel", "Protoflicker", "Karma",
    "Sigma Interface", "Aftermath", "Playing Possum", "Eternal", "To the Blue Moon",
    "Annihilation Nation", "Novalis", "Concaved Memories", "Warios Gold Mine", "Morning Vibe",
    "Nowdead", "Napalm", "Red World Rebirth", "Minions", "Zettabyte", "Stratus", "Voided",
    "UltraSans", "Hidden in the Sand", "Cataclysm", "Misty Mountains", "Niwa", "Troll Level",
    "Neferrous", "Acu", "The Super Hotdog", "Through the Decay", "Red World", "Rauchkamer"
  ]},
  {name: "JustCheesy", tag: "Mikan", country: "es", levels: [
    "Storming Summit", "Black Blizzard", "Rash", "Betrayal of Fate", "Playing Possum", "To the Blue Moon",
    "Annihilation Nation", "Zettabyte", "Hidden in the Sand", "Troll Level", "Acu"
  ]},
  {name: "EMI", tag: "Mikan",country: "cl", levels: [
    "arctic lights", "eternal moment", "omega", "wasureta", "Sonic wave", "Erebus", "Chromatic haze", "Delta Interface", "aesthetic", "distraught",
    "Black blizzard", "chroma ii", "blade of justice", "Bloodbath", "moment", "untitled", "aftermath", "Cataclysm", "niwa", "troll level", "acu", "red world"
  ]},
  {name: "Zesorque", tag: "HOLA", country: "es", levels: [
    "arctic lights", "Sonic wave", "Delta Interface", "Bausha vortex", "chroma ii", "betrayal of fate", "Bloodbath", "sigma interface","aftermath",
   "Cataclysm", "nowdead", "red world rebirth", "niwa", "acu", "redworld"
  ]},
  {name: "Neutrark", tag: "HOLA", country: "es", levels: [
    "arctic lights", "wasureta", "chroma ii", "milo", "infinite inversion", "gravity", "moment", "untitled",
    "annihilation nation", "nowdead", "napalm", "zettabyte", "voided", "cataclysm", "misty mountains",
    "niwa", "troll level", "acu", "the super hotdog", "rauchkamer"
  ]},

  {name: "Tahi", tag: "HOLA", country: "es", levels: [
    "arctic lights", "wasureta", "Moment", "Aftermath", "niwa", "troll level", "Acu", "the super hotdog"
  ]},

  {name: "Sarili", tag: "HOLA", country: "ro", levels: [
    "niwa", "Acu"
  ]},

  {name: "Samule", tag: "HOLA", country: "es", levels: [
    "Storming Summit", "Wasureta", "Rash", "Bloodbath", "Gravity", "Moment", "Untitled", "Sigma Interface", "Nowdead",
    "Napalm", "Cataclysm", "Niwa", "Acu", "Rauchkammer"
  ]},
];
