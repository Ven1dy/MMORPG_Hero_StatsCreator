/**
 * Выбор особого свойства вещи: варианты слота, числа на качестве вещи и почему свойство нельзя поставить.
 */
import { qualityName } from './places.js';
import { QUALITY } from '../../data/quality.js';
import { SPECIAL_QUALITY } from '../../data/specials.js';
import { chosenSpecial, specialText, specialsFor, whyNotSpecial } from '../../rules/specials.js';
import { hero } from '../../state.js';

/* say - подпись для панели «Было - стало»: на низком качестве герой от выбора не меняется, подпись говорит почему */
const optionButton = ({ slot, id = '', name, text, on, why = '', marks = [], locked }) =>
  `<button class="ipsx" data-c="sx:${slot}:${id}" data-say="${name}${id && locked ? `, откроется с ${QUALITY[SPECIAL_QUALITY][0]}` : ''}" aria-pressed="${on}"${why ? ' disabled' : ''}>
      <b>${name}</b><span>${text}</span>${[why, ...marks]
        .filter(Boolean)
        .map(x => `<small>${x}</small>`)
        .join('')}
    </button>`;

/* У слотов без особых свойств блока нет */
export function specialsHtml(it) {
  const list = specialsFor(it.s);
  if (!list.length) return '';
  const by = hero.by[it.c],
    chosen = chosenSpecial(it.s, by),
    locked = it.q < SPECIAL_QUALITY,
    top = qualityName(SPECIAL_QUALITY);
  return `<h3>Особое свойство</h3>
    <p class="ipsxnote">${
      locked
        ? `<b>Откроется с ${top}.</b> Выбрать можно сейчас, числа показаны для ${top}.`
        : 'На вещи действует одно свойство. Числа для ее качества.'
    }</p>
    <div class="ipsxs" role="group" aria-label="Особое свойство">
      ${optionButton({ slot: it.s, name: 'Без свойства', text: 'Вещь дает только характеристики.', on: !chosen })}
      ${list
        .map(sp =>
          optionButton({
            slot: it.s,
            id: sp.id,
            name: sp.n,
            text: specialText(sp, it.q),
            on: sp === chosen,
            why: whyNotSpecial(it.s, sp.id, by),
            marks: [sp.off && 'В дуэли не действует'],
            locked,
          }),
        )
        .join('')}
    </div>`;
}
