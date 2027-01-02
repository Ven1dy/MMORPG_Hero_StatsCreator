/**
 * Панель характеристик справа от героя: пять основных чисел, здоровье, мана, четыре колонки видов (воин, лучник, маг, хиллер) и общие группы.
 */
import { changeMark, clearMarksLater } from './changes.js';
import { readStat } from './read-stat.js';
import { statTip } from './stat-tip.js';
import { MAIN_STATS, POOL_STATS, STAT_GROUPS } from '../../rules/explain/index.js';
import { hero } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { tipViews } from '../../../items/tip.js';
import { $ } from '../../../core/dom.js';

tipViews.stat = { layer: 'stat', side: 'x', html: statTip };

/* Общие свойства кнопки: подсказка, цвет и спокойное число у нуля */
const attrs = (name, x) =>
  `class="${name}${x.value && !x.foreign ? '' : ' zero'}${x.over > 0 ? ' over' : ''}" data-tip="stat:${x.id}" aria-describedby="tip-stat"${x.color ? ` style="--c:${x.color}"` : ''}`;

/* Строки по списку кодов. Код, которого расчет не знает, пропускается */
const rows = (ids, draw) => ids.map(readStat).filter(Boolean).map(draw).join('');

/* Полоска под числом: какая часть предела набрана. Все сверх предела в бою не действует */
const capLine = x =>
  x.cap && x.value ? `<u class="capline" style="--part:${Math.min(100, (x.value / x.cap) * 100).toFixed(1)}%"></u>` : '';

/* В строке от приписки остается число, слова целиком есть в подсказке: -43,1% урона -> -43,1% */
const shortSub = x => x.sub.match(/^[-+]?\d[\d\s.,]*%?/)?.[0].trim() || '';

const mark = x => changeMark(x.id, x.value, x.text);

const mainStat = x =>
  `<button ${attrs('ms', x)}>${icon(x.icon || '')}<b>${x.text}${mark(x)}</b><span>${x.name}</span></button>`;

const poolBar = x =>
  `<button ${attrs('vb', x)}><span>${x.name}</span><b>${x.text}${mark(x)}</b><i>${x.sub || ''}</i></button>`;

const statRow = x =>
  `<button ${attrs('sr', x)}>${icon(x.icon || '')}<span>${x.name}</span><b>${mark(x)}${x.text}${shortSub(x) ? `<i>${shortSub(x)}</i>` : ''}${capLine(x)}</b></button>`;

const partHtml = x => `<div class="spart"><h5>${x.name}</h5>${rows(x.ids, statRow)}</div>`;

/* Вид атаки - колонка: «Воин: ближний бой» делится на имя и пояснение. Вид класса героя подсвечен */
function kindHtml(g) {
  const [who, what] = g.name.split(': ');
  return `<section class="skind${g.kind === hero.cls ? ' skind-mine' : ''}"><h4>${who}<small>${what}</small></h4>${g.parts.map(partHtml).join('')}</section>`;
}

const groupHtml = g => `<section class="sgr"><h4>${g.name}</h4><div class="sparts">${g.parts.map(partHtml).join('')}</div></section>`;

export function renderStatsPanel() {
  const host = $('cstat');
  host.innerHTML = `<div class="five">${rows(MAIN_STATS, mainStat)}</div>
    <div class="vbs">${rows(POOL_STATS, poolBar)}</div>
    <div class="grps">
      <div class="skinds">${STAT_GROUPS.filter(g => g.kind).map(kindHtml).join('')}</div>
      ${STAT_GROUPS.filter(g => !g.kind).map(groupHtml).join('')}
    </div>`;
  clearMarksLater(host);
}
