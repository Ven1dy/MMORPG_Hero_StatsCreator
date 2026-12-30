/**
 * Действия кнопок вкладки. Чтобы добавить кнопку: data-c="имя:значение" и строка в actions.
 */
import { ENDGAME_QUALITY, MAX_LEVEL } from './data/game.js';
import { SET_SLOTS } from './data/slots.js';
import { renderCharacter } from './render.js';
import { hero, slotQuality } from './state.js';
import { view } from './view-state.js';
import { $ } from '../core/dom.js';

/* Включить концовку игры: 50 уровень и не ниже Legendary на этих слотах */
export const enableEndgame = slots => {
  hero.lv = MAX_LEVEL;
  if (hero.q < ENDGAME_QUALITY) hero.q = ENDGAME_QUALITY;
  for (const t of slots) if (hero.qs[t] < ENDGAME_QUALITY) delete hero.qs[t];
};

/* Действие кнопки записано в data-c="действие:значение:еще значение" */
export const actions = {
  /* класс */ cls(x) {
    hero.cls = x;
    hero.qs = {};
    view.selectedStat = '';
    if (hero.sel === 'off' && x !== 'w') hero.sel = 'weapon';
  },
  /* раса */ race(x) {
    hero.race = +x;
  },
  /* выбранный слот */ sel(x) {
    hero.sel = x;
  },
  /* характеристика с пояснением */ st(x) {
    view.selectedStat = x;
  },
  /* качество всего шмота */ q(x) {
    hero.q = +x;
    hero.qs = {};
  },
  /* качество одной вещи */ iq(x) {
    hero.qs[hero.sel] = +x;
    if (+x === hero.q) delete hero.qs[hero.sel];
  },
  /* вид оружия, -1 обычное */ wp(x) {
    hero.by[hero.cls].wp = +x;
    hero.sel = 'weapon';
    if (+x >= 0) enableEndgame(['weapon']);
  },
  /* вещь в слоте: номер сета, b - с босса, n - обычная */ k(slot, y) {
    hero.by[hero.cls].k[slot] = y;
    hero.sel = slot;
    if (y !== 'n') enableEndgame([slot]);
  },
  /* надеть сет целиком */ set(x) {
    for (const s of SET_SLOTS) hero.by[hero.cls].k[s] = x;
    hero.sel = 'chest';
    enableEndgame(SET_SLOTS);
  },
  /* вид спутника */ co(slot, y) {
    hero.by[hero.cls].co[slot] = +y;
    hero.sel = slot;
    if (slotQuality(slot) < 1) hero.qs[slot] = 1;
  },
  /* готовая сборка */ pre(x) {
    const by = hero.by[hero.cls];
    for (const s of SET_SLOTS) by.k[s] = ['n', '0', 'b'][x];
    by.wp = x === '0' ? -1 : Math.max(0, by.wp);
    if (x !== '0') enableEndgame([...SET_SLOTS, 'weapon']);
  },
  /* смерть портит прочность */ die() {
    hero.dead = (hero.dead || 0) + 1;
  },
  /* починка */ fix() {
    hero.dead = 0;
  },
  /* кнопка «Включить» под вещью */ end() {
    enableEndgame([...SET_SLOTS, 'weapon']);
  },
};

/* Экран перерисовывается целиком, поэтому фокус возвращается на ту же кнопку */
export function restoreFocus(v, host) {
  const f =
    (host && $(host)?.querySelector(`[data-c="${v}"]`)) || document.querySelector(`#char [data-c="${v}"]`);
  if (f && document.activeElement !== f) f.focus({ preventScroll: true });
}

export function onCharacterClick(e) {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  const v = b.dataset.c,
    [k, x, y] = v.split(':'),
    host = b.parentElement.closest('[id]')?.id;
  actions[k]?.(x, y);
  renderCharacter();
  restoreFocus(v, host);
  if (k === 'set' && !$('cstage').contains(b)) $('cstage').scrollIntoView({ behavior: 'smooth' });
}

export function bindCharacterEvents() {
  $('char').addEventListener('click', onCharacterClick);
  $('clv').addEventListener('input', e => {
    hero.lv = +e.target.value;
    renderCharacter();
  });
}
