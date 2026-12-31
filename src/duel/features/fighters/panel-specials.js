/**
 * Часть панели бойца: особые свойства вещей, выключены или как у героя с вкладки «Герой».
 */
import { QUALITY } from '../../../character/data/quality.js';
import { SPECIAL_QUALITY } from '../../../character/data/specials.js';
import { levelQuality } from '../../rules/fighter.js';
import { fighterSpecials } from '../../rules/specials.js';

/* Имя видно сразу, текст - при наведении или по нажатию */
const specialRow = x => `<li>
      <details>
        <summary title="${x.d}">${x.n}${x.off ? '<small>в дуэли не действует</small>' : ''}</summary>
        <p>${x.d}</p>
      </details>
    </li>`;

/* Действующие свойства или причина, почему их нет */
function specialList(f) {
  if (levelQuality(f)[1] < SPECIAL_QUALITY)
    return `<p class="dnote">Откроются с ${QUALITY[SPECIAL_QUALITY][0]}.</p>`;
  const list = fighterSpecials(f);
  return list.length
    ? `<ul class="dspc">${list.map(specialRow).join('')}</ul>`
    : '<p class="dnote">У героя этого класса ничего не выбрано. Выбрать можно на вкладке «Герой» в разделе «Настройка вещи».</p>';
}

export const specialButtons = (i, f) => `<div class="kch">
    <span>Особые свойства</span>
    <div>
      <button data-d="${i}:sx:0" aria-pressed="${!f.sx}">Нет</button><button data-d="${i}:sx:1" aria-pressed="${!!f.sx}">Как у моего героя</button>
    </div>
  </div>
  ${f.sx ? specialList(f) : ''}`;
