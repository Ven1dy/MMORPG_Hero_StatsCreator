/**
 * Ремесла в старых сохранениях: лишние очки, уровни между ступенями и опыт веток.
 */
import { CRAFTS, TOTAL_POINTS } from '../data/professions.js';
import { state } from '../state.js';
import { fillShowcase } from './masterpiece.js';
import { pointsUsed, setCraftLevel } from './professions.js';

/* Поля, которых не было в старых сохранениях. Пустые, чтобы пример нового игрока туда не попал */
export const emptyCraftFields = () => ({ pk: {}, bk: {}, gems: {}, show: [{}, {}, {}], trt: [null, null] });

/* s - сохранение, как оно было прочитано */
export function fixCrafts(s) {
  /* старый бюджет: ступени снимаются с последних ремесел */
  for (let i = CRAFTS.length - 1; i >= 0 && pointsUsed() > TOTAL_POINTS; i--)
    while (state.prof[i].cap > 10 && pointsUsed() > TOTAL_POINTS) state.prof[i].cap -= 10;
  /* раньше уровень рос отдельно от капа. Очки за кап уже заплачены, поэтому уровень равен ему */
  CRAFTS.forEach((_, k) => {
    const { lv, cap } = state.prof[k];
    setCraftLevel(k, cap > 10 ? cap : lv < 10 ? 1 : 10);
  });
  /* до книги мастера в bx лежал опыт */
  if (!s.bk) state.bx = CRAFTS.map(() => [0, 0, 0]);
  fillShowcase();
}
