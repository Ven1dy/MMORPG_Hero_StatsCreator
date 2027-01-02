/**
 * Числа карточки: основные характеристики в ряд с силой предмета и строки свойств. Каждая помечена data-tip="stat:код".
 */
import { QUALITY } from '../../data/quality.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { cardRow, cardSummary } from '../../../items/card.js';
import { formatNumber } from '../../../core/text.js';

/* Код итоговой характеристики для основного числа вещи. Урон у каждого класса свой: ATKW, ATKA, ATKM */
const BASE_ID = { pd: 'PD', md: 'MD', wsp: 'WSP' };

const baseId = (id, cls) => (id === 'atk' ? 'ATK' + cls.toUpperCase() : BASE_ID[id] || id);

/* В закрепленной карточке до строк можно дойти с клавиатуры */
const tipOf = (id, pinned) => `data-tip="stat:${id}"${pinned ? ' tabindex="0"' : ''}`;

const secondaryText = ([id, v]) => `+${formatNumber(v)}${unitOf(id)}`;

/* Бонус типа брони лежит среди основных чисел под именем «Ткань: перезарядка умений, %» */
const isArmorBonus = x => x[1].includes(': ');

/* Основные характеристики равны между собой: { id, name, text }. Единица из имени «Блок, %» переходит к числу */
const mainNumbers = it =>
  it.base
    .filter(x => x[2] && !isArmorBonus(x))
    .map(([id, n, v]) => ({
      id: baseId(id, it.c),
      name: n.replace(', %', ''),
      text: formatNumber(v) + (n.endsWith(', %') ? '%' : ''),
    }));

const summaryHtml = (it, main, pinned) =>
  cardSummary([
    ...main.map(x => ({ text: x.text, name: x.name, attrs: tipOf(x.id, pinned) })),
    { text: formatNumber(it.pow), name: 'Сила предмета', look: 'ipow' },
  ]);

const statRow = ([id, v], pinned) => cardRow({ text: `+${formatNumber(v)} ${STATS[id].n}`, attrs: tipOf(id, pinned) });

const armorRow = ([id, n, v], pinned) =>
  cardRow({ text: `+${formatNumber(v)}${unitOf(id)} ${SECONDARY[id][0]}`, note: n.split(': ')[0], look: 'iarm', attrs: tipOf(id, pinned) });

/* Доп. характеристика [код, число]: цвет качества вещи. Код без описания в SECONDARY пропускается */
const secondaryRow = (x, it, pinned, fresh) =>
  SECONDARY[x[0]]
    ? cardRow({ text: `${secondaryText(x)} ${SECONDARY[x[0]][0]}`, note: fresh.includes(x[0]) ? 'Новая' : 'Доп.', color: QUALITY[it.q][1], attrs: tipOf(x[0], pinned) })
    : '';

/* Сет и особенность оружия описаны своими блоками ниже, здесь только босс или пометка обычной вещи */
const kindNote = it => (it.kind && it.set === undefined && it.s !== 'weapon' ? `<p class="nosec">${it.kind}</p>` : '');

/* fresh - коды доп. характеристик, которых нет у надетой вещи: они помечены */
export function numbersHtml(it, pinned, fresh = []) {
  const main = mainNumbers(it),
    rows = [
      ...Object.entries(it.a)
        .filter(x => x[1])
        .map(x => statRow(x, pinned)),
      ...it.base.filter(x => x[2] && isArmorBonus(x)).map(x => armorRow(x, pinned)),
      ...it.sec.map(x => secondaryRow(x, it, pinned, fresh)),
    ].join('');
  return `${summaryHtml(it, main, pinned)}
    ${rows ? `<ul class="ilines">${rows}</ul>` : ''}
    ${it.sec.length ? '' : '<p class="nosec">Доп. характеристик нет: они появляются с Uncommon.</p>'}
    ${kindNote(it)}`;
}
