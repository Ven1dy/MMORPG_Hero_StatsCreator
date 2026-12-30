/**
 * Раздел «Восстановление»: график трех классов.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME, REGEN_TICK } from '../../data/game.js';
import { calcHero } from '../../rules/calc.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { $ } from '../../../core/dom.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

export function renderRegen() {
  const w = 900,
    h = 270,
    A = Object.keys(CLASSES).map(k =>
      k === hero.cls ? totals : calcHero(k, hero.race, hero.lv, () => hero.q),
    ),
    mx = Math.max(...A.map(x => x.hp)) * 1.08,
    X = m => 70 + (m * (w - 190)) / GAME.FULL,
    Y = v => h - 34 - (v / mx) * (h - 56);
  $('rsvg').setAttribute('viewBox', `0 0 ${w} ${h}`);
  $('rsvg').innerHTML = `${[0, 0.2, 0.4, 0.6, 0.8, 1]
    .map(m => m * GAME.FULL)
    .map(
      m => `<path d="M${X(m)} ${Y(0)}V22" stroke="#5f929b" stroke-opacity=".28"/>
        <text x="${X(m)}" y="${h - 10}" text-anchor="middle">${formatNumber(m)} мин</text>`,
    )
    .join('')}${[0, 0.5, 1]
    .map(k => {
      const v = Math.round((mx * k) / 1.08 / 100) * 100;
      return `<text x="60" y="${Y(v) + 5}" text-anchor="end">${formatFixed(v)}</text>`;
    })
    .join('')}${A.map(x => {
    const T = Math.min(GAME.FULL, ((100 / x.hpr) * REGEN_TICK) / 60),
      on = x.c === hero.cls;
    return `<path d="M${X(0)} ${Y(0)}L${X(T)} ${Y(x.hp)}H${X(GAME.FULL)}" fill="none" stroke="${CLASSES[x.c].c}" stroke-width="${on ? 6 : 3}" stroke-opacity="${on ? 1 : 0.75}" stroke-linejoin="round"/>
      <circle cx="${X(T)}" cy="${Y(x.hp)}" r="${on ? 8 : 5}" fill="#fff" stroke="${CLASSES[x.c].c}" stroke-width="3"/>
      <text x="${X(GAME.FULL) + 14}" y="${Y(x.hp) + 5}" style="fill:#fff;${on ? 'font-weight:700' : ''}">${CLASSES[x.c].n}</text>`;
  }).join('')}`;
  const M = x => Math.round(((100 / x) * REGEN_TICK) / 60);
  $('rtxt').innerHTML = `<div>
      <b>${M(totals.hpr)} мин</b><span>до полного здоровья с нуля, по ${formatFixed((totals.hp * totals.hpr) / 100)} за раз</span>
    </div>
    <div>
      <b>${M(totals.mpr)} мин</b><span>до полной маны с нуля, по ${formatFixed((totals.mp * totals.mpr) / 100)} за раз</span>
    </div>`;
  $('rwarn').textContent = 'В бою это почти ничего не дает: там лечат вампиризм, умения и зелья.';
}
