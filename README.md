# Abb's Extreme Demon List

Web estática (HTML + CSS + JS), sin instalar nada. El diseño usa el CSS original de
[pointercrate](https://github.com/stadust/pointercrate) (licencia MIT, ver `LICENSE-pointercrate.txt`).

## Verla
Abre `index.html` con doble clic. (El vídeo incrustado, las miniaturas de YouTube y las banderas solo aparecen con internet / la web publicada.)

## Páginas
- **Demonlist** (`#/`): la lista de niveles; cada nivel tiene su página (`#/12`).
- **Stats** (`#/stats`): total completados, hardest, tier breakdown, niveles por año, hardest de cada año, últimas completaciones y los Top 5 (favoritos, etc.).
- **Rating** (`#/rating`): la nota de cada nivel (gameplay, deco, song) con su miniatura.
- **Stats Viewer** (`#/viewer`): perfiles de jugadores.
- El Chandelure (`img/chandelure.gif`) está fijo a la izquierda en todas las páginas cuando la pantalla es lo bastante ancha.

## Guía rápida de edición
Solo hay que tocar 2 archivos de la carpeta `data/`. Todo lo demás (puestos, Main/Extended,
puntuación, contadores, tiers, niveles por año, últimos completados…) se recalcula solo.

### Añadir un nivel nuevo (p. ej. al #12)
1. Abre `data/levels.js`.
2. Copia **un bloque entero** `{ "name": ..., },` (con su coma final) de cualquier nivel.
3. Pégalo **en el sitio donde quieres que quede**: **el orden de la lista ES el ranking**.
   Si lo pegas entre el nivel 11 y el 12, será el nuevo #12 y los de abajo bajan un puesto solos.
4. Cambia sus datos (name, tier, length, date, attempts, video, notes…).
5. Guarda su banner en `img/levels/` y pon su ruta en `"img"` (ej. `"img/levels/76.jpg"`).

No hay que renumerar nada. Si el nuevo nivel empuja al #50 al #51, ese nivel pasa solo de Main a Extended.

### Quitar o mover un nivel
- Quitar: borra su bloque entero.
- Mover: corta su bloque y pégalo en otro sitio de la lista.

### Cambiar un dato
Modifica el texto entre comillas de ese nivel.

### Puntos
Cada nivel da puntos según su posición **contando desde abajo**: el último de la lista da 1 punto y cada nivel por encima da un poco más.
Si añades un nivel, todos los que quedan por encima suben de valor solos. Los puntos salen en la lista (por completar al 100%),
en la página de cada nivel y como puntuación de cada jugador (suma de los puntos de sus niveles).
La curva se ajusta con `POINTS_CURVE` en `data/profile.js` (1 = lineal, 1.3 = los de arriba valen algo más, 2 = mucho más).

### Rating
Archivo `data/rating.js`: una línea por nivel con sus notas (`gameplay`, `deco`, `song`, de 0 a 10).
La nota final se calcula sola con los pesos del Excel (60% gameplay, 25% deco, 15% song), que se cambian en `RATING_WEIGHTS`.
Para valorar un nivel nuevo, añade una línea (el orden de la lista es el orden de la página). El nombre debe coincidir con `data/levels.js`.

### Los Top 5 de la página Stats
En `data/profile.js`, dentro de `highlights`.

### Dónde termina la Main List
En `data/profile.js`: `const MAIN_LIMIT = 50;` (todo lo de abajo es Extended).

### Stats Viewer: jugadores y sus niveles
Todo está en `data/profile.js`, lista `PLAYERS`. Cada jugador lleva su nombre, `tag`, `country` (bandera, 2 letras: "es", "us"…)
y `levels`: **la lista de niveles que ha pasado**, escritos como en `data/levels.js` (da igual mayúsculas/minúsculas).
- Añadir un nivel a un jugador: escribe su nombre en su lista `levels`.
- Quitarlo: borra su nombre de la lista.
- Añadir un jugador: copia una línea `{name: ..., levels: [...]}` dentro de `PLAYERS`.
- Su puntuación es la suma de los puntos de sus niveles, y el ranking de jugadores se ordena solo por puntos.
- Si añades un nivel nuevo a `levels.js`, hay que escribir su nombre en la lista de cada jugador que lo haya pasado.
- El buscador filtra por nombre o tag entre todos los jugadores.

### Otros ajustes
- Favoritos / menos favoritos / más suertudos / menos suertudos: `data/profile.js` (`highlights`).
- Colores de cada tier: lista `TIERS` al principio de `js/app.js`. El `+` y el `-` (p. ej. `RELENTLESS+`) se muestran solos.
- Cada nivel tiene su página: `index.html#/12` abre el #12.

## Publicarla gratis
1. Crea un repositorio en github.com y sube esta carpeta.
2. Settings → Pages → Branch: `main` → Save.
