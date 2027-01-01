/**
 * Вкладка «Шмот»: вещи двух бойцов парами по слотам и бонусы наборов.
 */
import { ARMOR_TYPES } from '../../../character/data/armor-types.js';
import { COMPANIONS } from '../../../character/data/companions.js';
import { QUALITY } from '../../../character/data/quality.js';
import { SPECIAL_BY_ID } from '../../../character/data/specials.js';
import { companionImage, slotImage, weaponImage } from '../../../character/ui/item-image.js';
import { formatFixed } from '../../../core/text.js';
import { itemCell, itemPicture } from '../../../items/cell.js';
import { DEFAULT_COMPANIONS } from '../../data/companions.js';
import { versusGear } from '../../rules/versus.js';

/* Рисунок вещи бойца. Спутники и оружие у бойца свои, а не как у героя с вкладки «Герой» */
export function fighterItemImage(it, f) {
  if (COMPANIONS[it.s]) return companionImage(it.s, DEFAULT_COMPANIONS[f.c][it.s], it.q);
  if (it.s === 'weapon' && it.eg && f.wp >= 0) return weaponImage(f.c, f.wp);
  return slotImage(it.s, it.q, it.c);
}

const effect = (name, text) => `<p class="vsw-fx"><b>${name}.</b> ${text}</p>`;

const effects = it =>
  [
    it.imm && effect(...it.imm),
    it.fx && effect('Особенность', it.fx[1]),
    it.sx && effect(it.sx.n + (SPECIAL_BY_ID[it.sx.id].off ? ' (в дуэли не действует)' : ''), it.sx.d),
  ]
    .filter(Boolean)
    .join('');

const kindOf = it =>
  [QUALITY[it.q][0], it.ar && ARMOR_TYPES[it.ar].n.toLowerCase(), (it.set !== undefined || it.trio) && it.kind]
    .filter(Boolean)
    .join(', ');

function itemSide(x, f, best) {
  if (!x) return '<td class="vsw-none">Нет: оружие двуручное</td>';
  const { it, lines } = x;
  return `<td style="--c:${QUALITY[it.q][1]}"><div class="vsw-item">
        ${itemCell({ tag: 'span', q: it.q, pic: itemPicture(fighterItemImage(it, f)), level: it.l })}
        <div>
          <h4>${it.n}</h4>
          <p class="vsw-kind">${kindOf(it)}</p>
          <p class="${best ? 'vsw-best' : ''}">Сила предмета <b>${formatFixed(it.pow)}</b>${best ? ' <i aria-hidden="true">▲</i>' : ''}</p>
          <ul>${lines.map(l => `<li class="${l.more ? 'vsw-best' : ''}"><span>${l.name}</span><b>${l.text}</b></li>`).join('')}</ul>
          ${effects(it)}
        </div>
      </div></td>`;
}

const bonuses = R =>
  `<td>${R.bon.map(([name, n, text]) => effect(`${name}, ${n} предм`, text)).join('') || '<p class="vsw-kind">Нет собранных наборов</p>'}</td>`;

export const gearHtml = (A, B, names, fighters) => `<table class="vsw-gear">
    <thead class="vsw-read"><tr><th scope="col">${names[0]}</th><th scope="col">Слот</th><th scope="col">${names[1]}</th></tr></thead>
    <tbody>
      <tr>${bonuses(A)}<th scope="row">Бонусы наборов</th>${bonuses(B)}</tr>
      ${versusGear(A, B)
        .map(x => `<tr>${itemSide(x.sides[0], fighters[0], x.best === 0)}<th scope="row">${x.name}</th>${itemSide(x.sides[1], fighters[1], x.best === 1)}</tr>`)
        .join('')}
    </tbody>
  </table>`;
