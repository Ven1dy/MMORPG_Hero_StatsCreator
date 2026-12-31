/**
 * С кого берется противник: с героя до первой замены из этого раздела. Поменял вещи иначе, уровень или качество - отсчет заново.
 */
import { best } from './panel-state.js';
import { currentBuild } from '../../rules/compare.js';
import { hero } from '../../state.js';

/* Вещи текущего класса и остальное, от чего зависит герой, одним текстом */
export const wornNow = () => JSON.stringify(hero.by[hero.cls]);

export const sameNow = () => JSON.stringify([hero.race, hero.lv, hero.q, hero.qs]);

export function referenceBuild() {
  const build = currentBuild(),
    same = sameNow();
  let now = wornNow();
  for (const x of [...best.undo].reverse()) {
    if (x.cls !== hero.cls) continue;
    if (x.after !== now || x.same !== same) break;
    build.by = x.by;
    now = JSON.stringify(x.by);
  }
  return build;
}
