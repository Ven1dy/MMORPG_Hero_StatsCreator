/**
 * «Где взять»: блок в карточке вещи, строка обо всем шмоте под героем и строка о виде вещей в каталоге.
 */
import { ENDGAME_QUALITY, MAX_LEVEL } from '../data/game.js';
import { KIND_SOURCES } from '../data/item-sources.js';
import { QUALITY } from '../data/quality.js';
import { SOURCES } from '../../planner/data/sources.js';
import { kindQualities, kindOf, kitSources, whereToGet } from '../rules/where.js';
import { formatChance, plural } from '../../core/text.js';

const lower = s => s[0].toLowerCase() + s.slice(1);

const chanceText = (x, q) =>
  x.chance === null ? 'качество выбираешь сам' : x.chance > 99 ? 'гарантировано' : `шанс ${QUALITY[q][0]} ${formatChance(x.chance)}%`;

const wayRow = (x, q) =>
  `<li><i class="ra ra-${x.icon}"></i><b>${x.name}</b><small>${x.open ? chanceText(x, q) : `с ${x.from} уровня`}</small></li>`;

/* Блок карточки вещи */
export function whereHtml(it) {
  const ways = whereToGet(it),
    lowest = ways.length || QUALITY[kindQualities(kindOf(it))[0]][0];
  return `<div class="ieff iwhere"><small>${ways.length && !ways[0].open ? `Где взять: на ${it.l} уровне пока нигде` : 'Где взять'}</small>
    ${ways.length ? `<ul>${ways.map(x => wayRow(x, it.q)).join('')}</ul>` : `<p>${QUALITY[it.q][0]} не падает, самое низкое качество - ${lowest}.</p>`}
    ${ways.length && it.q ? '<p>Или возвысить у мастера такую же вещь качеством ниже.</p>' : ''}
  </div>`;
}

const KIND_TEXT = { set: 'сет', plain: 'обычные', companion: 'крылья и спутники' };

/* Что именно берется: у вещей с боссов и оружия слоты по именам, у остальных вид и количество */
const kitItems = ({ kind, items }) =>
  KIND_TEXT[kind]
    ? `${KIND_TEXT[kind]}, ${items.length} ${plural(items.length, 'вещь', 'вещи', 'вещей')}`
    : items.map(x => x.sn.toLowerCase()).join(', ');

const kitNames = ways =>
  ways.length ? ways.map((x, i) => (i ? lower(x.name) : x.name) + (x.open ? '' : ` с ${x.from} уровня`)).join(', ') : 'Не падает';

/* Весь надетый шмот по источникам */
export const kitHtml = items =>
  `<b>Где взять</b><ul>${kitSources(items).map(x => `<li><b>${kitNames(x.ways)}:</b> ${kitItems(x)}</li>`).join('')}</ul>`;

/* Строка каталога о виде вещей. Именные вещи бывают только в концовке, у них есть наименьшие уровень и качество */
export function kindWhere(kind) {
  const names = KIND_SOURCES[kind].map(id => SOURCES.find(x => x.id === id).n),
    low = kind === 'companion' ? kindQualities(kind)[0] : Math.max(ENDGAME_QUALITY, kindQualities(kind)[0]);
  return `<p class="kindfrom"><b>Где взять:</b> ${names.map((n, i) => (i ? lower(n) : n)).join(', ')}. Качество от ${QUALITY[low][0]}${kind === 'companion' ? '' : `, ${MAX_LEVEL} уровень`}.</p>`;
}
