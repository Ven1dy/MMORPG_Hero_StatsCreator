/**
 * Вкладка «Какое особое свойство лучше»: кнопки, ход боев и ответ по видам вещей.
 */
import { canUndo } from './actions.js';
import { answerFor, keyNow, special, stopFights } from './run.js';
import { CLASSES } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { SPECIAL_QUALITY } from '../../data/specials.js';
import { FOES } from '../../rules/best-special/fights.js';
import { hasBest, optionsOf } from '../../rules/best-special/options.js';
import { currentBuild } from '../../rules/compare.js';
import { hero } from '../../state.js';
import { slotImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';
import { formatNumber, plural } from '../../../core/text.js';

const PAIRS = { ear: 'Серьги', ring: 'Кольца' };
const titleOf = ({ family, slots }) => (slots.length > 1 ? PAIRS[family] : SLOT_BY_ID[slots[0]][1]);

const foeButton = ([k, n]) => `<button type="button" data-c="bspFoe:${k}" aria-pressed="${k === special.foe}">${n}</button>`;

const signed = v => (Math.round(v) > 0 ? '+' : '') + Math.round(v);

/* Пояснение к строке: лучшее, почти наравне или прибавка не больше погрешности */
function markOf(x, done) {
  if (!done) return '';
  if (x.gain < x.error) return 'в пределах погрешности';
  return x.pick ? 'лучшее' : x.close ? 'почти наравне с лучшим' : '';
}

function rowHtml(x, top, done) {
  const mark = markOf(x, done);
  return `<li class="bsp-row${done && x.pick ? ' bsp-pick' : ''}">
      <h4>${x.name}${mark ? ` <small>${mark}</small>` : ''}</h4>
      <b class="bsp-gain">${signed(x.gain)}</b>
      <p>${x.text}</p>
      <i class="bsp-line" style="--w:${Math.max(0, Math.min(100, (x.gain / top) * 100)).toFixed(0)}%"></i>
    </li>`;
}

function cardHtml(g, top, done) {
  const on = hasBest(hero.by[hero.cls], g),
    many = g.slots.length > 1;
  return `<section class="bsp-card">
      <h3><img src="${slotImage(g.slots[0])}" alt="" loading="lazy">${titleOf(g)}</h3>
      <ol>${g.rows.map(x => rowHtml(x, top, done)).join('')}</ol>
      ${
        !done
          ? ''
          : on
            ? `<p class="bsp-on">${many ? 'Лучшие уже стоят' : 'Лучшее уже стоит'}</p>`
            : `<button class="btn" type="button" data-c="bspPut:${g.family}">${many ? 'Поставить два лучших' : 'Поставить лучшее'}</button>`
      }
    </section>`;
}

const in100 = v => Math.round(v * 100);

function answerHtml({ groups, base, all }, done) {
  const rows = groups.flatMap(g => g.rows),
    top = Math.max(1, ...rows.map(x => x.gain)),
    error = Math.round(rows.reduce((a, x) => a + x.error, 0) / rows.length);
  return `${
    done
      ? `<p class="bsp-sum">Побед из 100 боев: без свойств <b>${in100(base)}</b>, со всеми лучшими <b>${in100(all)}</b>.</p>`
      : ''
  }
    <p class="bsp-note">Число справа - на сколько больше побед из 100 боев. Погрешность около ${error} ${plural(error, 'победы', 'побед', 'побед')} в обе стороны.</p>
    <div class="bsp-grid">${groups.map(g => cardHtml(g, top, done)).join('')}</div>`;
}

function stateText(open, shown) {
  if (!open) return `Особые свойства действуют на вещах качества ${QUALITY[SPECIAL_QUALITY][0]} и выше. Сейчас у героя таких вещей нет.`;
  if (special.running) return shown ? `Идут бои, проведено ${formatNumber(shown.value.fights)}.` : 'Идут бои: подбираются равные противники.';
  if (shown?.done) return `Проведено боев: ${formatNumber(shown.value.fights)}.`;
  return special.msg ? '' : 'До 50 тысяч боев, обычно меньше минуты.';
}

export function renderBestSpecial() {
  const key = keyNow();
  /* вещи, класс или противник изменились: прежние бои уже не о том */
  if (special.running && special.running !== key) stopFights();
  const ready = answerFor(key),
    shown = ready ? { key, value: ready, done: true } : special.running ? special.shown : null,
    open = optionsOf(currentBuild()).length > 0,
    by = hero.by[hero.cls];
  $('bspset').innerHTML = `<div class="kch"><span>Против кого</span><div role="group" aria-label="Против кого">
      ${[['all', 'Все классы'], ...FOES.map(c => [c, CLASSES[c].n])].map(foeButton).join('')}
    </div></div>`;
  $('bsprun').hidden = !open || !!ready;
  $('bsprun').textContent = special.running ? 'Остановить бои' : 'Провести бои';
  $('bspall').hidden = !ready || ready.groups.every(g => hasBest(by, g));
  $('bspundo').hidden = !canUndo();
  $('bspstate').textContent = [special.msg, stateText(open, shown)].filter(Boolean).join(' ');
  $('bspout').innerHTML = shown ? answerHtml(shown.value, shown.done) : '';
}
