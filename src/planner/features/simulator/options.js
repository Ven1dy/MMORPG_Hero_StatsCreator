/**
 * Настройки добычи: крафт, уровень героя, пояснение к эндгейму.
 */
import { BRANCHES, BRANCH_MAX_RANK } from '../../data/branches.js';
import { RANK_REQUIRED, UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { QUEST_LEVELS } from '../../data/sources.js';
import { branchOf, branchRank, branchTask, isBranchStuck, itemWorth } from '../../rules/branches.js';
import { multiplierText, openedQualities, pickQuality } from '../../rules/craft.js';
import { MOB_CHANCES, dungeonResources } from '../../rules/drop.js';
import { crystalNames } from '../../rules/names.js';
import { dungeonMaxQuality } from '../../rules/power.js';
import { craftLimit } from '../../rules/professions.js';
import { answer, state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { treatmentChips } from '../../ui/treatment-chips.js';
import { TREATMENTS } from '../../data/treatments.js';

/* Кнопки редкости для крафта: закрытые показывают, чего не хватает */
export const rarityButtons = (p, rk, cq, op) => `<div class="rars">
    ${QUALITY.map((x, q) => (q && (p.lv < 10 || q > 2) ? `<button class="btn rar" style="--c:${x.c}" data-rar="${q}" aria-pressed="${q === cq}" ${op.includes(q) ? '' : 'disabled'}>${qualityGem(q)}<span>${x.n}<small>${op.includes(q) ? 'цена ' + multiplierText(q) : [p.lv < UNLOCK_LEVEL[q] ? 'ур. ' + UNLOCK_LEVEL[q] : '', rk < RANK_REQUIRED[q] ? (p.lv < UNLOCK_LEVEL[q] ? 'ранг ' : 'ранг ветки ') + RANK_REQUIRED[q] : ''].filter(Boolean).join(', ')}</small></span></button>` : '')).join('')}
  </div>`;

/* Что крафт даст ветке */
const branchLine = (k, i, it) => {
  const head = `Ветка "${BRANCHES[k][i]}": ранг ${state.br[k][i]} из ${BRANCH_MAX_RANK}`,
    task = branchTask(k, i),
    worth = task && itemWorth(it);
  if (!task) return head + (isBranchStuck(k, i) ? ', лимит рангов ремесла' : '');
  return `${head}. Задание: ${state.bx[k][i]} из ${task.n}, ${worth ? `эта вещь засчитается за ${worth}` : it.q < task.q ? `нужна ${QUALITY[task.q].n} или выше` : 'уровень вещи слишком низкий'}`;
};

/* Настройки крафта: вид вещи, вес брони, уровень, редкость */
export const craftOptions = () => {
  const T = ITEMS[state.ci],
    p = state.prof[T.k],
    top = craftLimit(p),
    l = Math.min(state.cl, top),
    b = branchOf(T, state.cw),
    rk = branchRank(state.ci, state.cw),
    cq = pickQuality(p.lv, rk),
    op = openedQualities(p.lv, rk);

  return `<div class="wt" style="margin:0">
      ${['Оружие', 'Броня', 'Украшения'].map((n, i) => `<button data-ck="${i}" aria-pressed="${i === T.k}">${n}</button>`).join('')}
    </div>
    <div class="pick">
      ${ITEMS.map((_, i) => i)
        .filter(i => ITEMS[i].k === T.k)
        .map(i => {
          const t = ITEMS[i];
          return `<button data-ci="${i}" aria-pressed="${i === state.ci}" aria-label="${t.n}" title="${t.n}">${itemIcon(t, cq)}</button>`;
        })
        .join('')}
    </div>
    ${
      T.k === 1
        ? `<div class="wt">
            ${['Легкая', 'Средняя', 'Тяжелая'].map((n, i) => `<button data-w="${i}" aria-pressed="${i === state.cw}">${n}</button>`).join('')}
          </div>`
        : ''
    }
    <p class="small" style="margin-top:10px">${branchLine(T.k, b, { t: state.ci, w: state.cw, q: cq, l })}</p>
    <label for="craftlv" style="margin-top:12px"><span>Уровень вещи</span><b id="clo">${l}</b></label><input type="range" id="craftlv" min="1" max="${top}" value="${l}">
    <p class="small">Вещи до ${top} уровня.${top < 50 ? ' Выше - после шедевра в разделе профессий.' : ''}</p>
    ${TREATMENTS[T.k] ? `<b style="display:block;margin-top:12px">${TREATMENTS[T.k].n}</b>${treatmentChips(T.k, b)}` : ''}
    <b style="display:block;margin-top:12px">Редкость</b>${rarityButtons(p, rk, cq, op)}`;
};

export const levelOptions =
  () => `<label for="slv"><span>Уровень героя</span><b id="slo">${state.lv}</b></label><input type="range" id="slv" min="1" max="50" value="${state.lv}">
    <p class="small">
      ${state.src === 'mob' ? `Шанс вещи с моба ${String(MOB_CHANCES[answer('mob')]).replace('.', ',')}%. Уровень вещи ${Math.max(1, state.lv - 3)}-${state.lv}.` : state.src === 'quest' ? `Награда ${[...QUEST_LEVELS].reverse().find(x => x <= state.lv)} уровня, качество Broken${state.lv >= 40 ? ', плюс по 15 ресурсов' : ''}.` : `Уровень вещи ${Math.max(1, state.lv - 2)}-${state.lv}, от Uncommon до ${QUALITY[dungeonMaxQuality(state.lv)].n}. ${crystalNames()[0]} за проход: 1-2, руды, кожи и эссенции по ${dungeonResources(state.lv).ore}.`}
    </p>`;

export const endgameNote = () =>
  `<p>${state.src === 'hard' ? `Вещь 50 уровня, одно Ядро данжа и 8 ${crystalNames()[2]} за прохождение.` : `Вещь 50 уровня, одно Сердце босса и 12 ${crystalNames()[2]} за убийство.`}</p>`;
