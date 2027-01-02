/**
 * Журнал тестов: последние 12 запусков, к каждому можно вернуться.
 */
import { balance, overrideCount } from '../../../balance/overrides.js';
import { CLASSES } from '../../../character/data/classes.js';
import { QUALITY } from '../../../character/data/quality.js';
import { RACES } from '../../../character/data/races.js';
import { SETS } from '../../../character/data/sets.js';
import { $ } from '../../../core/dom.js';
import { formatNumber, percent } from '../../../core/text.js';
import { levelQuality } from '../../rules/fighter.js';
import { fighterProps } from '../../rules/props.js';
import { fighterSpecials } from '../../rules/specials.js';
import { duel, saveDuel } from '../../state.js';
import { fighterColor } from '../../ui/look.js';

/* Подпись бойца для журнала */
export const fighterSummary = f => {
  const [l, q] = levelQuality(f),
    sx = fighterSpecials(f).filter(x => !x.off).length,
    pr = fighterProps(f).filter(x => !x.off).length;
  return `${CLASSES[f.c].n}, ${RACES[f.race][0].toLowerCase()}, ${f.kd === 'n' ? 'квестовые' : f.kd === 'b' ? 'с боссов' : SETS[f.c][+f.kd][0]}, ${l} ур. ${QUALITY[q][0]}${pr ? `, своих характеристик: ${pr}` : ''}${sx ? `, особых свойств: ${sx}` : ''}`;
};

export function renderLog() {
  $('dlog').innerHTML = duel.log.length
    ? `<ol class="dlog">
        ${duel.log
          .map(
            (x, i) => `<li>
                <div>
                  <b>${x.a}</b><b>${x.b}</b>
                </div>
                <strong style="--p:${x.p * 100}%;--a:${x.ca};--b:${x.cb}"><span>${percent(x.p)}</span><span>${percent(1 - x.p)}</span></strong><small>Бой ${formatNumber(x.t)} с. ${x.n ? `Изменено чисел: ${x.n}` : 'Исходные числа'}</small><button data-log="${i}">Вернуть</button>
              </li>`,
          )
          .join('')}
      </ol>`
    : '<p class="dv">Каждый запуск «1000 боев» попадает сюда. К любому тесту можно вернуться вместе с его числами.</p>';
}

/* В журнале последние 12 тестов вместе с настройками и правками чисел */
export function addLog(r) {
  duel.log.unshift({
    a: fighterSummary(duel.f[0]),
    b: fighterSummary(duel.f[1]),
    ca: fighterColor(duel.f[0]),
    cb: fighterColor(duel.f[1]),
    p: r.p,
    t: r.t,
    n: overrideCount(),
    ov: { ...balance.overrides },
    st: JSON.parse(JSON.stringify([duel.f, duel.lv, duel.q, duel.same])),
  });
  duel.log.length = Math.min(12, duel.log.length);
  saveDuel();
  renderLog();
}
