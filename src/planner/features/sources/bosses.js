/**
 * Мировые боссы под таблицей: кнопки с именами, снимок или 3D-модель, вещи выбранного босса.
 */
import { slotImage } from '../../../character/ui/item-image.js';
import { CLASSES } from '../../../character/data/classes.js';
import { $ } from '../../../core/dom.js';
import { BOSSES } from '../../data/bosses.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { bossLoot } from '../../rules/bosses.js';
import { qualityRange } from '../../rules/power.js';
import { showBoss } from './boss-scene.js';

/* Качество имморталок на рисунках - Mythic, как в разделе "Вещи с боссов" */
const LOOK = 7;

/* Номер выбранного босса. В сохранение не попадает */
let now = 0;

export const chooseBoss = i => (now = i);

const tabs = () =>
  BOSSES.map(
    (b, i) => `<button class="foe-tab" style="--foe:${b.c}" data-foe="${i}" aria-pressed="${i === now}"><i class="ra ra-${b.i}"></i>${b.n}</button>`,
  ).join('');

function card(b) {
  const [low, high] = qualityRange('boss'),
    { lv } = SOURCES.find(s => s.id === 'boss');
  return `<h3>${b.n}</h3>
    <p class="foe-where">Мировой босс, уровень: ${lv.toLowerCase()}. За убийство - вещь от ${QUALITY[low].n} до ${QUALITY[high].n} и Сердце босса.</p>
    <dl class="foe-loot">
      ${bossLoot(b.n)
        .map(
          ({ cls, items, set }) => `<div style="--cls:${CLASSES[cls].c}">
        <dt>${CLASSES[cls].n}${set ? `<small>набор "${set}"</small>` : ''}</dt>
        ${items.map(x => `<dd${x.trio ? ' class="trio-part"' : ''}><img src="${slotImage(x.slot, LOOK, cls)}" alt="" loading="lazy" width="44" height="44">${x.name}</dd>`).join('')}
      </div>`,
        )
        .join('')}
    </dl>`;
}

/* Вызывается после каждого действия, поэтому меняет только то, что изменилось */
let drawn = null;
export function renderBosses() {
  if (drawn === now) return;
  drawn = now;
  const b = BOSSES[now],
    host = $('foeview'),
    img = host.querySelector('img');
  $('foetabs').innerHTML = tabs();
  $('foecard').innerHTML = card(b);
  $('foes').style.setProperty('--foe', b.c);
  img.src = `img/bosses/${b.id}.webp`;
  img.alt = b.n;
  host.setAttribute('aria-label', `3D-модель, ${b.n}: стрелки поворачивают, плюс и минус меняют масштаб`);
  showBoss(host, b.id);
}
