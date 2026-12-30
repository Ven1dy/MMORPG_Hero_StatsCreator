/**
 * Фоны разделов. Рисуются в браузере, картинок для них нет.
 */
import { clothTile, parchTile, slateTile, wallTile, woodTile } from './tiles.js';

/* Стена и сланец нужны всем вкладкам */
const COMMON = [
  [wallTile, w => `#src,#prof,#done,#sim,#up,#gear,.cband{background-image:${w}}`],
  [slateTile, s => `.frame,.plate{background-image:linear-gradient(180deg,rgba(120,190,200,.10),rgba(0,0,0,.28)),${s}}`],
];

/* Остальное видно только в планировщике */
const PLANNER = [
  [parchTile, p => `.sheet,.tome{background-image:${p}}`],
  [woodTile, w => `#road{background-image:${w}}`],
  [clothTile, c => `#ask{background-image:${c}}`],
];

/* Рисование одного фона занимает до секунды, поэтому между ними страница успевает ответить на действия */
async function paint(rules) {
  const st = document.createElement('style');
  document.head.append(st);
  for (const [tile, rule] of rules) {
    st.append(rule(tile()));
    await new Promise(r => setTimeout(r, 30));
  }
}

export const applyMaterials = () => paint(COMMON);

export const applyPlannerMaterials = () => paint(PLANNER);
