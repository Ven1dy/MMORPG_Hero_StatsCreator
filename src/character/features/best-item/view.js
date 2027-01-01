/**
 * Вкладка «Что надеть лучше»: кнопки выбора, состояние расчета и ответ.
 */
import { editedSince, lastUndo } from './actions.js';
import { best } from './panel-state.js';
import { onesHtml } from './rows.js';
import { answerFor, cancelRun, keyNow, runBest } from './run.js';
import { setHtml } from './set-view.js';
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { SET_SLOTS } from '../../data/slots.js';
import { GOALS } from '../../rules/best/model.js';
import { isEndgame } from '../../rules/quality.js';
import { TARGETS } from '../../rules/worth-fight.js';
import { hero, slotQuality } from '../../state.js';
import { totals } from '../../totals.js';
import { $ } from '../../../core/dom.js';
import { hideTip, openTips } from '../../../items/tip.js';

/* Раздел виден или скоро будет виден. Пока нет - ничего не считается */
let near = false;
let watcher = null;

const group = (title, name, now, list) => `<div class="kch"><span>${title}</span><div role="group" aria-label="${title}">
    ${list.map(([k, n]) => `<button type="button" data-c="${name}:${k}" aria-pressed="${k === now}">${n}</button>`).join('')}
  </div></div>`;

/* Есть ли слоты, где именные вещи еще закрыты */
const hasLocked = () => [...SET_SLOTS, 'weapon'].some(s => !isEndgame(hero.lv, slotQuality(s)));

function drawControls() {
  const locked = hasLocked();
  $('biset').innerHTML = [
    group('Что искать', 'bestMode', best.mode, [
      ['one', 'Лучшая замена'],
      ['set', 'Собрать лучший набор'],
    ]),
    group(
      'Цель',
      'bestGoal',
      best.goal,
      Object.entries(GOALS).map(([k, x]) => [k, x.n]),
    ),
    group(
      'Против кого',
      'bestFor',
      best.target,
      Object.entries(TARGETS).map(([k, x]) => [k, x.n]),
    ),
    locked
      ? group('Именные вещи', 'bestLocked', best.locked ? '1' : '0', [
          ['0', 'Только доступное сейчас'],
          ['1', 'Показать и закрытое'],
        ])
      : '',
  ].join('');
  $('binote').textContent = [
    `Противник: ${TARGETS[best.target].d}. Если надевать вещи отсюда, он остается прежним.`,
    best.goal === 'all' ? '' : 'Вторая сторона героя почти не учитывается и может упасть, это видно в ответе.',
    locked
      ? `Именное оружие, сеты и вещи с боссов работают только на ${MAX_LEVEL} уровне и с качества ${QUALITY[ENDGAME_QUALITY][0]}, поэтому закрытые слоты подбираются без них.`
      : '',
    totals.items.some(x => !x.dur) ? 'Часть вещей сломана: подбор считает их целыми.' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function drawUndo() {
  const last = lastUndo(),
    b = $('biundo');
  b.hidden = !last;
  b.textContent = last && editedSince(last) ? 'Вернуть вещи до «Надеть», поздние правки пропадут' : 'Вернуть прежние вещи';
}

/* Кнопка под фокусом исчезает вместе со старым ответом: фокус переходит на такую же, а без нее - на возврат */
function drawAnswer(key, value) {
  const out = $('biout'),
    focus = out.contains(document.activeElement) && document.activeElement.dataset.c;
  best.shown = { key, value };
  if (openTips.item?.key.startsWith('advice:')) hideTip('item');
  out.innerHTML = best.mode === 'set' ? setHtml(value) : onesHtml(value);
  out.setAttribute('aria-busy', 'false');
  if (focus)
    (out.querySelector(`[data-c="${focus}"]`) || ($('biundo').hidden ? null : $('biundo')))?.focus({ preventScroll: true });
}

const say = text => {
  $('bistate').textContent = [best.msg, text].filter(Boolean).join(' ');
};

function refresh() {
  const key = keyNow(),
    ready = answerFor(key);
  cancelRun();
  if (ready) {
    say('');
    if (best.shown?.key !== key || best.shown.locked !== best.locked) drawAnswer(key, ready);
    best.shown.locked = best.locked;
    return;
  }
  $('biout').setAttribute('aria-busy', 'true');
  say(best.mode === 'set' ? 'Идет подбор набора...' : 'Идет подбор...');
  runBest(key, value => {
    say('');
    drawAnswer(key, value);
    best.shown.locked = best.locked;
  });
}

/* Раздел далеко от экрана: ответ устарел, но посчитается, когда до него долистают */
function watch() {
  watcher = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      if (near) refresh();
      else cancelRun();
    },
    { rootMargin: '300px 0px' },
  );
  watcher.observe($('bibox'));
}

export function renderBestItem() {
  drawControls();
  drawUndo();
  if (!watcher) return watch();
  if (near) refresh();
}
