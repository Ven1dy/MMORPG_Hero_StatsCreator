/**
 * Окно сравнения бойцов: открытие кнопками data-versus, вкладки, закрытие. Пока оно открыто, бой стоит.
 */
import { gearHtml } from './gear-view.js';
import { statsHtml } from './stats-view.js';
import { versusWindow } from './template.js';
import { QUALITY } from '../../../character/data/quality.js';
import { RACES } from '../../../character/data/races.js';
import { setCover } from '../../../core/cover.js';
import { $, assetUrl } from '../../../core/dom.js';
import { buildFighter, levelQuality } from '../../rules/fighter.js';
import { duel } from '../../state.js';
import { fighterColor, fighterLook, fighterName } from '../../ui/look.js';

const VIEW_HTML = { stats: statsHtml, gear: gearHtml };

let box = null;

function portrait(f, i) {
  const [level, q] = levelQuality(f);
  return `<div style="--c:${fighterColor(f)}">
      <span class="vsw-face" style="--im:url(${assetUrl(`img/hero/${fighterLook(f)}.webp`)})"></span>
      <div>
        <h3>${fighterName(i)}</h3>
        <p>${RACES[f.race][0]}, ${level} уровень, <b style="color:${QUALITY[q][1]}">${QUALITY[q][0]}</b></p>
      </div>
    </div>`;
}

function show(view) {
  const [A, B] = duel.f.map(f => buildFighter(f).R);
  for (const b of box.querySelectorAll('[data-vswtab]')) b.setAttribute('aria-pressed', b.dataset.vswtab === view);
  $('vswpane').innerHTML = VIEW_HTML[view](A, B, [0, 1].map(fighterName), duel.f);
  $('vswpane').scrollTop = 0;
}

function makeWindow() {
  box = document.createElement('dialog');
  box.className = 'vsw';
  box.setAttribute('aria-labelledby', 'vswname');
  box.innerHTML = versusWindow;
  document.body.append(box);
  let pressed = null;
  /* Фон - сам dialog. Выделение текста, которое закончилось на фоне, окно не закрывает */
  box.addEventListener('pointerdown', e => (pressed = e.target));
  box.addEventListener('click', e => {
    const tab = e.target.closest('[data-vswtab]');
    if (tab) show(tab.dataset.vswtab);
    else if (e.target.closest('[data-vswclose]') || (e.target === box && pressed === box)) box.close();
  });
  box.addEventListener('close', () => setCover(false));
  addEventListener('hashchange', () => box.close());
}

export function openVersus(view) {
  if (!box) makeWindow();
  $('vswduo').innerHTML = duel.f.map(portrait).join('');
  show(view);
  box.showModal();
  setCover(true);
  $('vswpane').scrollTop = 0;
  box.querySelector(`[data-vswtab="${view}"]`).focus({ preventScroll: true });
}

export function bindVersus() {
  $('duel').addEventListener('click', e => {
    const b = e.target.closest('[data-versus]');
    if (b) openVersus(b.dataset.versus);
  });
}
