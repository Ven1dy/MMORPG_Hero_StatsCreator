/**
 * Настройки добычи: крафт, уровень героя, пояснение к эндгейму.
 */
import { BOSSES, UNIQUE_CHANCE } from '../../data/bosses.js';
import { BRANCHES, BRANCH_MAX_RANK } from '../../data/branches.js';
import { RANK_REQUIRED, UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { QUEST_LEVELS } from '../../data/sources.js';
import { branchOf, branchRank, branchTask, isBranchStuck, itemWorth } from '../../rules/branches.js';
import { chosenBoss } from '../../rules/bosses.js';
import { multiplierText, openedQualities, pickQuality } from '../../rules/craft.js';
import { MOB_CHANCE, dungeonResources } from '../../rules/drop.js';
import { dungeonMaxQuality } from '../../rules/power.js';
import { craftLimit } from '../../rules/professions.js';
import { state } from '../../state.js';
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

  const choice = (key, names, now) =>
    `<div class="wt">${names.map((n, i) => `<button data-${key}="${i}" aria-pressed="${i === now}">${n}</button>`).join('')}</div>`;

  return `<div class="craft-set">
    <div class="craft-kind">${choice('ck', ['Оружие', 'Броня', 'Украшения'], T.k)}${T.k === 1 ? choice('w', ['Легкая', 'Средняя', 'Тяжелая'], state.cw) : ''}</div>
    <div class="pick">
      ${ITEMS.map((_, i) => i)
        .filter(i => ITEMS[i].k === T.k)
        .map(i => {
          const t = ITEMS[i];
          return `<button data-ci="${i}" aria-pressed="${i === state.ci}" aria-label="${t.n}" title="${t.n}">${itemIcon(t, cq)}</button>`;
        })
        .join('')}
    </div>
    <p class="small">${branchLine(T.k, b, { t: state.ci, w: state.cw, q: cq, l })}</p>
    <label class="sim-range" title="${top < 50 ? `Выше ${top} уровня - после шедевра в разделе профессий` : ''}"><span>Уровень вещи, до ${top}</span><input type="range" id="craftlv" min="1" max="${top}" value="${l}"><b id="clo">${l}</b></label>
    ${TREATMENTS[T.k] ? `${treatmentChips(T.k, b)}` : ''}
    ${rarityButtons(p, rk, cq, op)}</div>`;
};

export const levelOptions =
  () => `<label class="sim-range"><span>Уровень героя</span><input type="range" id="slv" min="1" max="50" value="${state.lv}"><b id="slo">${state.lv}</b></label>
    <p class="small">
      ${state.src === 'mob' ? `Шанс вещи с моба ${String(MOB_CHANCE).replace('.', ',')}%. Уровень вещи ${Math.max(1, state.lv - 3)}-${state.lv}.` : state.src === 'quest' ? `Награда ${[...QUEST_LEVELS].reverse().find(x => x <= state.lv)} уровня, качество Broken${state.lv >= 40 ? ', плюс по 15 ресурсов' : ''}.` : `Уровень вещи ${Math.max(1, state.lv - 2)}-${state.lv}, от Uncommon до ${QUALITY[dungeonMaxQuality(state.lv)].n}. Кристаллы за проход: 1-2, руды, кожи и эссенции по ${dungeonResources(state.lv).ore}.`}
    </p>`;

/* Какого босса убивать */
const bossChoice = () =>
  `<div class="wt sim-foes" role="group" aria-label="Мировой босс">${BOSSES.map((b, i) => `<button data-foe="${i}" aria-pressed="${b === chosenBoss()}">${b.n}</button>`).join('')}</div>`;

export const endgameNote = () =>
  state.src === 'hard'
    ? '<p>Вещь 50 уровня, одно Ядро данжа и 8 кристаллов за прохождение.</p>'
    : `${bossChoice()}<p class="small">Вещь 50 уровня, одно Сердце босса и 12 кристаллов за убийство. Имморталка этого босса ${UNIQUE_CHANCE.armor}%, уникальное оружие ${UNIQUE_CHANCE.weapon}%, шансы черновые.</p>`;
