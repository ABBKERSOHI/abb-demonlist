# Abb's Extreme Demon List

:3

## Checklist (NLW)
La página `#/checklist` lee `data/checklist.js`, que se genera solo desde la spreadsheet "Non-Listworthy Extreme Demons" (pestaña "Tha Levles").
- `scripts/fetch-checklist.mjs` descarga la hoja y escribe `data/checklist.js` (no editar a mano).
- `.github/workflows/checklist.yml` lo ejecuta cada día en GitHub (también a mano: pestaña Actions > "Actualizar checklist" > Run workflow).
- Un nivel sale marcado cuando existe en `data/levels.js` con el mismo nombre, y se coloca en el tier que Abb le ha puesto.
