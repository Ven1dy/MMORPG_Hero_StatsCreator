/**
 * Панели двух бойцов по бокам арены и общие настройки под ней.
 */
import { QUALITY } from '../../../character/data/quality.js';
import { qualityGem } from '../../../character/ui/quality-gem.js';
import { $ } from '../../../core/dom.js';
import {
  classButtons,
  fighterNote,
  gearButtons,
  ownLevel,
  raceButtons,
  statList,
  weaponButtons,
} from './panel-parts.js';
import { propButtons } from './panel-props.js';
import { specialButtons } from './panel-specials.js';
import { duel } from '../../state.js';
import { heroKey } from '../../rules/specials.js';
import { fighterColor } from '../../ui/look.js';

/* Какой выбор с вкладки героя сейчас на панелях */
export const shown = { hero: '' };

export function renderFighter(i) {
  const f = duel.f[i];
  $('dp' + i).style.setProperty('--ac', fighterColor(f));
  $('dp' + i).innerHTML = `${classButtons(i, f)}
  ${raceButtons(i, f)}
  ${gearButtons(i, f)}
  ${weaponButtons(i, f)}
  ${fighterNote(i, f)}
  ${propButtons(i, f)}
  ${specialButtons(i, f)}
  ${ownLevel(i, f)}
  ${statList(f)}`;
}

/* Общие уровень, качество и скорость боя под ареной */
export function renderSharedControls() {
  $('dsame').checked = !!duel.same;
  $('dctl2').hidden = !duel.same;
  $('dlv').value = duel.lv;
  $('dlvo').textContent = duel.lv;
  $('dqn').textContent = QUALITY[duel.q][0];
  $('dqn').style.color = QUALITY[duel.q][1];
  $('dq').innerHTML = QUALITY.map(
    (x, i) =>
      `<button data-d="0:q:${i}" aria-pressed="${i === duel.q}" title="${x[0]}" aria-label="${x[0]}">${qualityGem(i)}</button>`,
  ).join('');
  $('dsp').innerHTML = [
    [0.5, 'x0,5'],
    [1, 'x1'],
    [2, 'x2'],
    [4, 'x4'],
  ]
    .map(([v, t]) => `<button data-d="0:sp:${v}" aria-pressed="${duel.sp === v}">${t}</button>`)
    .join('');
}

export function renderFighters() {
  shown.hero = heroKey();
  renderFighter(0);
  renderFighter(1);
  renderSharedControls();
}
