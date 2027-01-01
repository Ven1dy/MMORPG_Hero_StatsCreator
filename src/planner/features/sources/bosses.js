/**
 * Сцена мировых боссов: кнопки с именами, снимок или 3D-модель, шансы качеств и вещи выбранного босса.
 */
import { bossCell } from '../../../character/features/boss-items/tip.js';
import { CLASSES } from '../../../character/data/classes.js';
import { weaponCell } from '../../../character/features/weapons/tip.js';
import { $ } from '../../../core/dom.js';
import { BOSSES } from '../../data/bosses.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { bossLoot, bossWeapons, chosenBoss } from '../../rules/bosses.js';
import { dropOdds } from '../../rules/drop.js';
import { isDraft } from '../../rules/power.js';
import { sourcePowers } from '../../rules/source-power.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { showBoss } from './boss-scene.js';

const tabs = () =>
  BOSSES.map(
    (b, i) => `<button class="foe-tab" style="--foe:${b.c}" data-foe="${i}" aria-pressed="${b === chosenBoss()}"><i class="ra ra-${b.i}"></i>${b.n}</button>`,
  ).join('');

function card(b) {
  const { lv, t } = SOURCES.find(s => s.id === 'boss'),
    { low, high } = sourcePowers(50).boss;
  return `<h3>${b.n}</h3>
    <p class="foe-where">Уровень: ${lv.toLowerCase()}. ${t}</p>
    <p class="foe-where">Сила вещей ${low}-${high}, формула черновая.</p>
    <button class="btn main" data-try="1">Попробовать добыть</button>`;
}

/* Шансы качеств: полоса тем длиннее, чем выше шанс. Черновые - пунктиром */
function odds() {
  const all = dropOdds('boss', 50),
    top = Math.max(...all);
  return `<h3>Шансы качества</h3>
    ${all
      .map((x, q) =>
        x
          ? `<p class="odd${isDraft('boss', q) ? ' draft' : ''}" style="--c:${QUALITY[q].c};--w:${((x / top) * 100).toFixed(1)}%">${qualityGem(q)}<span>${QUALITY[q].n}</span><i></i><b>${x.toFixed(1).replace('.', ',')}%</b></p>`
          : '',
      )
      .join('')}
    <p class="small">Пунктир: черновик, нужно утвердить</p>`;
}

const loot = b =>
  bossLoot(b.n)
    .map(
      ({ cls, items, set }) => `<div style="--cls:${CLASSES[cls].c};--n:${items.length}">
        <dt>${CLASSES[cls].n}${set ? `<small>набор "${set}"</small>` : ''}</dt>
        ${items.map(x => `<dd>${bossCell(cls, x.slot)}${x.name}</dd>`).join('')}
      </div>`,
    )
    .join('');

/* Оружие падает с любого босса: имена в карточках при наведении, в строку все пятнадцать не помещаются */
const weapons = () =>
  bossWeapons()
    .map(
      ({ cls, names }) => `<div style="--cls:${CLASSES[cls].c};--n:${names.length}">
        <dt>${CLASSES[cls].n}<small>уникальное оружие, с любого босса</small></dt>
        ${names.map((_, i) => `<dd>${weaponCell(cls, i)}</dd>`).join('')}
      </div>`,
    )
    .join('');

/* Вызывается после каждого действия, поэтому меняет только то, что изменилось */
let drawn = null;
export function renderBosses() {
  const b = chosenBoss();
  if (drawn === b) return;
  drawn = b;
  const host = $('foeview'),
    img = host.querySelector('img');
  $('foetabs').innerHTML = tabs();
  $('foecard').innerHTML = card(b);
  $('foeodds').innerHTML = odds();
  $('foeloot').innerHTML = loot(b);
  $('foearms').innerHTML = weapons();
  $('foes').style.setProperty('--foe', b.c);
  img.src = `img/bosses/${b.id}.webp`;
  img.alt = b.n;
  host.setAttribute('aria-label', `3D-модель, ${b.n}: стрелки поворачивают, плюс и минус меняют масштаб`);
  showBoss(host, b.id);
}
