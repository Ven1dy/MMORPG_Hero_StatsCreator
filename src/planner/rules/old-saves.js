/**
 * Старые сохранения: лишние очки, уровни между ступенями и опыт веток, слоты прежних версий.
 */
import { CRAFTS, TOTAL_POINTS } from '../data/professions.js';
import { SLOTS, SPECIAL_FAMILIES, slotFamily } from '../data/slots.js';
import { state } from '../state.js';
import { fillShowcase } from './masterpiece.js';
import { itemPower } from './power.js';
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

/* Раньше серьга и кольцо были одни, а особых предметов по пять каждого вида */
export function fixSlots() {
  for (const f of ['ring', 'ear'])
    if (state.worn[f]) {
      if (state.worn[f + 1]) state.bag.push(state.worn[f]);
      else state.worn[f + 1] = state.worn[f];
      delete state.worn[f];
    }
  /* на герое остается сильнейший, остальные уходят в сумку, даже если она полная */
  for (const f of SPECIAL_FAMILIES) {
    const old = Object.keys(state.worn).filter(k => slotFamily(k) === f),
      [best, ...rest] = old.map(k => state.worn[k]).filter(Boolean).sort((a, b) => itemPower(b) - itemPower(a));
    for (const k of old) delete state.worn[k];
    if (best) state.worn[f] = best;
    state.bag.push(...rest);
  }
  if (!SLOTS.includes(state.gs)) state.gs = SPECIAL_FAMILIES.find(f => f === slotFamily(state.gs)) ?? 'wings';
}
