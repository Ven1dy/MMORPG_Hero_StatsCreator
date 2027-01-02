/**
 * Настройка бойцов: кнопки data-d="боец:поле:значение" и ползунки уровня.
 */
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../../character/data/game.js';
import { $ } from '../../../core/dom.js';
import { dressLive } from '../arena/live/boot.js';
import { loadSprites } from '../arena/photo-stage.js';
import { clearArena } from '../arena/playback.js';
import { renderFighters, shown } from './view.js';
import { dropResult, runTests } from '../tests/run.js';
import { cancelScheduledTests, scheduleTests } from '../tests/schedule.js';
import { renderReport } from '../tests/view.js';
import { heroKey } from '../../rules/specials.js';
import { duel, saveDuel } from '../../state.js';

export function onFightersChanged() {
  saveDuel();
  renderFighters();
  clearArena();
  loadSprites();
  dressLive();
  dropResult();
  renderReport();
  cancelScheduledTests();
  if (duel.live) scheduleTests(() => runTests(), 200);
}

/* Показ вкладки: на вкладке героя могли выбрать другие характеристики и особые свойства */
export function syncHeroChoice() {
  if (heroKey() !== shown.hero) onFightersChanged();
}

export function bindFighters() {
  /* Кнопка записана как data-d="боец:поле:значение" */
  $('duel').addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const v = b.dataset.d,
      [i, k, x] = v.split(':'),
      f = duel.f[+i];
    if (k === 'sp') {
      duel.sp = +x;
      saveDuel();
      renderFighters();
      $('dsp').querySelector(`[data-d="${v}"]`)?.focus({ preventScroll: true });
      return;
    }
    const top = () => {
      if (duel.same) {
        duel.lv = MAX_LEVEL;
        duel.q = Math.max(duel.q, ENDGAME_QUALITY);
      } else {
        f.lv = MAX_LEVEL;
        f.q = Math.max(f.q, ENDGAME_QUALITY);
      }
    };
    if (k === 'q') duel.q = +x;
    else if (k === 'fq') f.q = +x;
    else if (k === 'end') top();
    else if (k === 'c') f.c = x;
    else if (k === 'kd') {
      f.kd = x;
      if (x !== 'n') top();
    } else f[k] = +x;
    onFightersChanged();
    document.querySelector(`#duel [data-d="${v}"]`)?.focus({ preventScroll: true });
  });
  $('dlv').addEventListener('input', e => {
    duel.lv = +e.target.value;
    onFightersChanged();
  });
  $('duel').addEventListener('input', e => {
    const i = e.target.dataset.lv;
    if (i === undefined) return;
    duel.f[i].lv = +e.target.value;
    e.target.previousElementSibling.querySelector('b').textContent = e.target.value;
    saveDuel();
    scheduleTests(() => {
      onFightersChanged();
      $('dlv' + i)?.focus({ preventScroll: true });
    }, 160);
  });
  $('dsame').onchange = e => {
    duel.same = +e.target.checked;
    if (!duel.same)
      for (const f of duel.f) {
        f.lv ??= duel.lv;
        f.q ??= duel.q;
      }
    onFightersChanged();
  };
}
