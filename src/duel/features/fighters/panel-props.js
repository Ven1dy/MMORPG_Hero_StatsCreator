/**
 * Часть панели бойца: доп. характеристики вещей, стандартные или как у героя с вкладки «Герой».
 */
import { unitOf } from '../../../character/data/secondary.js';
import { formatNumber } from '../../../core/text.js';
import { fighterProps } from '../../rules/props.js';

const propRow = x =>
  `<li>${x.n}${x.off ? '<small>в бою пока не действует</small>' : ''}<b>+${formatNumber(x.v)}${unitOf(x.id)}</b></li>`;

/* Новое по сравнению со стандартными вещами или подсказка, где это выбрать */
function propList(f) {
  const list = fighterProps(f);
  return list.length
    ? `<ul class="dst dprp">${list.map(propRow).join('')}</ul>`
    : '<p class="dnote">Новых характеристик на вещах героя этого класса нет. Выбрать можно на вкладке «Герой» в разделе «Настройка вещи».</p>';
}

export const propButtons = (i, f) => `<div class="kch">
    <span>Доп. характеристики</span>
    <div>
      <button data-d="${i}:pr:0" aria-pressed="${!f.pr}">Стандартные</button><button data-d="${i}:pr:1" aria-pressed="${!!f.pr}">Как у моего героя</button>
    </div>
  </div>
  ${f.pr ? propList(f) : ''}`;
