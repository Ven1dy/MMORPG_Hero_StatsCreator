/**
 * Действия раздела «Настройка вещи»: характеристики на местах, тип брони, особое свойство, возврат к стандартным.
 */
import { panel } from './panel-state.js';
import { setArmor, setProp, whyNot } from '../../rules/props.js';
import { chosenSpecial, setSpecial, whyNotSpecial } from '../../rules/specials.js';
import { hero, slotsFor } from '../../state.js';

const own = () => hero.by[hero.cls];

/* Слоты, где игрок поменял характеристики, тип брони или особое свойство */
export const changedSlots = () => {
  const { p = {}, ar = {} } = own();
  return slotsFor(hero.cls).filter(s => p[s] || ar[s] || chosenSpecial(s, own()));
};

export function resetSlot(slot) {
  delete own().p?.[slot];
  delete own().ar?.[slot];
  setSpecial(slot, '', own());
}

export const resetAll = () => changedSlots().forEach(resetSlot);

export const itemPropsActions = {
  /* раскрыть или закрыть список характеристик места */ propopen(place) {
    panel.open = panel.open === +place ? -1 : +place;
  },
  /* характеристика на место */ prop(slot, place, id) {
    if (!whyNot(hero.cls, slot, +place, id, own(), slotsFor(hero.cls)))
      setProp(hero.cls, slot, +place, id, own());
  },
  /* тип брони */ armor(slot, type) {
    setArmor(hero.cls, slot, type, own());
  },
  /* особое свойство, пустой id убирает его */ sx(slot, id) {
    if (!whyNotSpecial(slot, id, own())) setSpecial(slot, id, own());
  },
  /* стандартные характеристики и тип брони, без особого свойства, у одной вещи */ propreset(slot) {
    resetSlot(slot);
  },
  /* то же у всех вещей, со второго нажатия */ propresetall() {
    if (panel.confirm) resetAll();
    panel.confirm = !panel.confirm;
  },
};
