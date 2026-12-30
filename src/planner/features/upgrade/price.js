/**
 * Цена улучшения.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { RESOURCES } from '../../data/resources.js';
import { crystalNames, upgradeNames } from '../../rules/names.js';
import { upgradeCost } from '../../rules/upgrade.js';
import { state } from '../../state.js';

/* Платить не за что: выбрано нынешнее качество или ниже */
const freeText = (it, tq) =>
  tq < it.q
    ? ['Только сравнение', `Сейчас вещь ${QUALITY[it.q].n}, это выше, чем ${QUALITY[tq].n}. Мастер качество не понижает.`]
    : ['Платить не за что', `Вещь уже ${QUALITY[it.q].n}.`];

/* Цена и кнопка улучшения */
export function renderPrice(it, tq, c, no) {
  const all10 = upgradeCost(it, 10),
    src = `${crystalNames()[1]} дают данжи (1-2), сложные данжи (8), мировые боссы (12) и разбор вещей от Magic.`;
  const [title, text] = freeText(it, tq);
  $('pay').innerHTML = tq <= it.q
    ? `<h3>${title}</h3>
      <p style="margin-top:12px">${text} ${it.q > 9 ? 'Улучшить можно другую вещь из ряда сверху.' : 'Чтобы увидеть цену, выбери камень выше нынешнего.'}</p>
      <p class="small">${src}</p>`
    : `<h3>Цена до ${QUALITY[tq].n}</h3>
      <div class="odds need">
        ${RESOURCES.filter(([k]) => c[k])
          .map(
            ([
              k,
              n,
            ]) => `<div class="${state.res[k] < c[k] ? 'no' : ''}" style="--c:${state.res[k] < c[k] ? '#e0604f' : '#72cf5f'}">
                <span>${n}</span><u><span style="width:${Math.min(100, (state.res[k] / c[k]) * 100)}%"></span></u><span>${state.res[k]} / ${c[k]}</span>
              </div>`,
          )
          .join('')}
      </div>
      <button class="btn main" data-rise="1" ${no.length ? 'disabled' : ''}><i class="ra ra-gem"></i>${no.length ? 'Не хватает ресурсов' : upgradeNames()[2] + ' до ' + QUALITY[tq].n}</button>${no.length ? '<button class="btn" data-grant="1">Выдать недостающее для пробы</button>' : ''}
      <p class="small">${tq < 10 ? `Весь путь до Celestial: ${all10.cry} ${crystalNames()[2]}, золото ${all10.gold}, Ядра данжа ${all10.heart}, Сердца босса ${all10.bossh}. ` : ''}Улучшение всегда удается. Уровень вещи не меняется.</p>
      <p class="small">${src}</p>`;
}
