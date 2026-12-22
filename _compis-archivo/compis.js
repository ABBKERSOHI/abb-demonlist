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
  {"name": "andromeda", "tier": "UNREAL", "video": "https://youtu.be/OSLSecQKCZM?si=I1BPbDX1j-pVmYtO", "date": "2026-05-26", "attempts": 83874},
  {"name": "Deimos", "tier": "MENACING", "video": "https://youtu.be/647WuhUrH6Y?si=EqLbutxELzyrLHwt", "date": "2026-01-17", "attempts": 49164},
  {"name": "CHIL", "tier": "MENACING", "video": "https://youtu.be/D0DhiKXeGXA?si=CCUoUOM5CCdD4ZEa", "date": "2026-12-11", "attempts": 29800},
  {"name": "Sakupen Circles", "tier": "MENACING", "video": "https://youtu.be/hO-85nsa8SE?si=iIVdiY5oTCtTZn7A", "date": "2026-08-10", "attempts": 69000},
  {"name": "Firework", "tier": "DEMONIC", "video": "https://youtu.be/SOJwJm72ULQ?si=0soo2z8CrFjv7duP", "date": "2022-08-30", "attempts": 42280},
  {"name": "poocubed", "tier": "DEMONIC", "video": "https://youtu.be/niwW_ss2tt0?si=85keIq-V-5HrB0gg", "date": "2026-10-13", "attempts": 40000},
  {"name": "MINUSdry", "tier": "DEMONIC", "video": "https://youtu.be/LIK2GMI5d8E?si=rW4rse5czbG7-qzF", "date": "2024-08-22", "attempts": 40000},
  {"name": "SaulGoodman", "tier": "DEMONIC", "video": "https://youtu.be/iwtqUCOjAM8?si=d4MZ960TFi1olYUo", "date": "2026-04-19", "attempts": 254659},
  {"name": "Jigsaw", "tier": "MONSTROUS", "video": "https://youtu.be/ARf4s0n7NLA?si=-abP1eP_yl00nE7n", "date": "2026-08-24", "attempts": 50000},
  {"name": "FRAGILE", "tier": "MERCILESS", "video": "https://youtu.be/Rx6Wjj3F-Tc?si=B-UheZgYUZKDQf7t", "date": "2026-07-04", "attempts": 244685},
  {"name": "Call Me Maybe", "tier": "INEXORABLE", "video": "https://youtu.be/TdIHqiqaULo?si=gf3v-iOZ_vo9U-7u", "date": "2025-12-30", "attempts": 104405},
  {"name": "The Rupture", "tier": "INEXORABLE", "video": "https://youtu.be/-WoWbVykJ2M?si=Vq6SJ-nor-oDYBMW", "date": "2026-05-28", "attempts": 43115},
  {"name": "Bloodlust", "tier": "INEXORABLE", "video": "https://youtu.be/Jsx5FlK7OF4?si=zE6SCq9OWvqn6YLM", "date": "2026-04-04", "attempts": 22585},
  {"name": "Storming Summit", "tier": "CATASTROPHIC", "video": "https://youtu.be/LK4k0cTU0FE?si=1iWLxuq_-7N0rl9R", "date": "2026-02-06", "attempts": 21371},
];
