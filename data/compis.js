// ===== COMPIS LIST: los niveles más difíciles de los amigos de Abb =====
// EL ORDEN DE ESTA LISTA ES EL RANKING (el primero es el #1), igual que en data/levels.js.
// Pueden ser niveles que NO están en la lista de Abb. Aquí no hay puntos ni más estadísticas.
//
// AÑADIR UN NIVEL: copia UN bloque entero { ... }, (con su coma), pégalo donde quieras que quede en el ranking y cambia sus datos.
//   name     nombre del nivel
//   tier     en MAYÚSCULAS; admite + o - al final: "MERCILESS", "EXTREME+"
//   video    enlace de YouTube (de ahí sale la miniatura)
//   date     "AAAA-MM-DD" (fecha en que se pasó)
//   attempts número SIN comillas
const COMPIS_INFO = {
  welcome: "The hardest levels beaten by Abb's friends, ranked. Levels outside Abb's own list are welcome here too."
};
const COMPIS = [
  {"name": "FRAGILE", "tier": "MERCILESS", "video": "https://youtu.be/Rx6Wjj3F-Tc?si=B-UheZgYUZKDQf7t", "date": "2026-07-04", "attempts": 244685},
];
