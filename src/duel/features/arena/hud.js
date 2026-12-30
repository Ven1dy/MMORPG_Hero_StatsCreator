/**
 * Полоски здоровья, маны и время боя.
 */
import { RACES } from '../../../character/data/races.js';
import { $, assetUrl } from '../../../core/dom.js';
import { formatFixed, formatNumber } from '../../../core/text.js';
import { arena } from './arena-state.js';
import { duel } from '../../state.js';
import { fighterColor, fighterName, fighterVisual } from '../../ui/look.js';

/* Полоски здоровья и маны над ареной */
export function renderHud(s, m) {
  $('hud').innerHTML =
    [0, 1]
      .map(i => {
        const f = duel.f[i],
          hp = Math.max(0, s[i][1]);
        return `<div class="hb0 h${i}" style="--c:${fighterColor(f)}">
            <span class="hf" style="--im:url(${assetUrl(`img/character/${fighterVisual(f).look}.webp`)})"></span>
            <div>
              <b>${fighterName(i)}<small>${RACES[f.race][0].toLowerCase()}</small></b><i class="hp"><u></u><s></s><em></em></i><i class="mp"><u></u></i>
            </div>
          </div>`;
      })
      .join('') + '<span class="ht" id="htm"></span>';
  updateHud(s, m);
}

export function updateHud(s, m) {
  [...$('hud').querySelectorAll('.hb0')].forEach((e, i) => {
    const [, hp, mp, sh] = s[i],
      h = Math.max(0, hp);
    e.querySelector('.hp u').style.width = (h / m[i].hpM) * 100 + '%';
    e.querySelector('.hp s').style.width = Math.min(100, (sh / m[i].hpM) * 100) + '%';
    e.querySelector('.hp em').textContent = formatFixed(Math.round(h));
    e.querySelector('.mp u').style.width = (mp / m[i].mpM) * 100 + '%';
  });
  $('htm').textContent = arena.fighters ? formatNumber(Math.min(arena.time, arena.fight.t)) + ' с' : 'VS';
}
