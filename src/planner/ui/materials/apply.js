/**
 * Фоны разделов. Рисуются в браузере, картинок для них нет.
 */
import { clothTile, parchTile, slateTile, wallTile, woodTile } from './tiles.js';

/* Какой материал какому разделу */
export function applyMaterials() {
  const wall = wallTile(),
    slate = slateTile(),
    wood = woodTile(),
    parch = parchTile(),
    cloth = clothTile();
  const st = document.createElement('style');
  st.textContent = `#src,#prof,#done{background-image:${wall}}#sim,#up,#gear,.cband{background-image:${wall}}#road{background-image:${wood}}#ask{background-image:${cloth}}.sheet,.tome{background-image:${parch}}.frame,.plate{background-image:linear-gradient(180deg,rgba(120,190,200,.10),rgba(0,0,0,.28)),${slate}}`;
  document.head.append(st);
}
