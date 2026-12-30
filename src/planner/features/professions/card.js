/**
 * Карточка профессии: уровень, кап, возврат очков.
 */
import { $ } from '../../../core/dom.js';
import { plural } from '../../../core/text.js';
import { UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { CAP_COST, PROFESSIONS } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import { branchList, perkList, rarityList } from './branches.js';
import { answer, state } from '../../state.js';

/* Карточка выбранной профессии */
export function renderProfessionCard(left) {
  const i = state.ps,
    p = PROFESSIONS[i],
    s = state.prof[i],
    st = (s.cap - 10) / 10,
    need = CAP_COST[st],
    rs = answer('resp');
  const canBack = s.cap > 10 && (rs === 0 || state.res.gold >= 500);
  const craft = p.k !== undefined;
  $('pcard').innerHTML = `<header style="--c:${p.c}">
      <i class="ra ra-${p.i}"></i>
      <div>
        <h3>${p.n}: ${s.lv} уровень</h3>
        <p class="small">${p.d}</p>
      </div>
    </header>
    <div class="xp" style="--c:${p.c}">
      <span style="width:${s.lv * 2}%"></span><em style="width:${100 - s.cap * 2}%"></em>
    </div>
    <p>
      ${
        s.lv >= s.cap
          ? s.cap < 50
            ? `Кап ${s.cap}: опыт не идет, нужно ${need} очков.${
                p.k !== undefined
                  ? ` Кап ${s.cap + 10} открывает ${QUALITY.filter(
                      (_, q) => UNLOCK_LEVEL[q] > s.cap && UNLOCK_LEVEL[q] <= s.cap + 10,
                    )
                      .map(x => x.n)
                      .join(', ')}${s.cap >= 20 ? ' при нужном ранге ветки' : ''}.`
                  : ''
              }`
            : 'Вершина профессии.'
          : `Кап ${s.cap}, осталось ${s.cap - s.lv} ${plural(s.cap - s.lv, 'уровень', 'уровня', 'уровней')}.`
      }
    </p>
    <div class="pbtn">
      <button class="btn" data-up="1" ${s.lv >= s.cap ? 'disabled' : ''}>+1 уровень</button><button class="btn" data-up="9" ${s.lv >= s.cap ? 'disabled' : ''}>Качать до капа</button>${s.cap < 50 ? `<button class="btn main" data-cap="1" ${left < need ? 'disabled' : ''}>${left < need ? `Нужно ${need}, есть ${left}` : `Кап ${s.cap + 10} за ${need} ${plural(need, 'очко', 'очка', 'очков')}`}</button>` : ''}${`<button class="btn" data-back="1" ${canBack ? '' : 'disabled'}>Вернуть очки${rs === 1 ? ': 500 золота' : ''}</button>`}
    </div>${craft ? branchList(p) + perkList(p) + rarityList(p, s) : ''}`;
}
