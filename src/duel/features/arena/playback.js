/**
 * Показ боя: старт, пауза, итог.
 */
import { $ } from '../../../core/dom.js';
import { formatNumber, percent } from '../../../core/text.js';
import { fight } from '../../engine/fight.js';
import { arena } from './arena-state.js';
import { drawFrame } from './draw-frame.js';
import { PROJECTILES } from './draw-shots.js';
import { drawStill } from './draw-still.js';
import { renderHud } from './hud.js';
import { renderReport } from '../tests/view.js';
import { buildFighter } from '../../rules/fighter.js';
import { duel } from '../../state.js';
import { fighterColor, fighterName } from '../../ui/look.js';

/* Новый бой: сначала он считается целиком, потом показывается по журналу. end - сразу итог */
export function startFight(end) {
  arena.fighters = duel.f.map(f => buildFighter(f));
  arena.seed = (arena.seed * 16807 + 11) % 2147483647;
  arena.fight = fight(arena.fighters[0], arena.fighters[1], arena.seed, { log: 1 });
  arena.time = 0;
  arena.shownEvents = 0;
  arena.effects = [];
  arena.numbers = [];
  arena.shake = 0;
  arena.over = false;
  renderHud(arena.fight.fr[0], arena.fighters);
  $('dcall').textContent = '';
  $('dcall').className = 'dcall';
  arena.fight.shots = arena.fight.log.filter(
    e => PROJECTILES.has(e.n) && ['dmg', 'miss', 'parry'].includes(e.k) && e.x !== 'dot',
  );
  if (end) {
    arena.time = arena.fight.t;
    finishFight();
  } else {
    arena.playing = true;
    resumeLoop();
  }
  renderFightButton();
}

/* Надпись на главной кнопке */
export const renderFightButton = () => {
  $('dgo').firstChild.textContent =
    !arena.fighters || arena.over ? (arena.over ? 'Еще бой' : 'В бой') : arena.playing ? 'Пауза' : 'Дальше';
};

export function finishFight() {
  arena.over = true;
  arena.playing = false;
  arena.time = arena.fight.t;
  const w = arena.fight.win,
    i = w < 0 ? 0 : w;
  arena.shownEvents = arena.fight.log.length;
  $('dcall').className = 'dcall on';
  $('dcall').innerHTML =
    w < 0
      ? '<b>Ничья</b>'
      : `<b style="--c:${fighterColor(duel.f[i])}">${fighterName(i)} победил</b><span>за ${formatNumber(arena.fight.t)} с, осталось ${percent(arena.fight.hp[i])} здоровья</span>`;
  drawFrame(0);
  renderFightButton();
  renderReport();
}

export function fightLoop(n) {
  arena.frameId = 0;
  if (!arena.playing || document.hidden || !document.body.classList.contains('duelon')) return;
  const dt = Math.min(0.05, (n - arena.lastFrameAt) / 1000 || 0.016) * duel.sp;
  arena.lastFrameAt = n;
  arena.time += dt;
  if (arena.time >= arena.fight.t) {
    finishFight();
    return;
  }
  drawFrame(dt);
  arena.frameId = requestAnimationFrame(fightLoop);
}

/* Уход со вкладки ставит бой на паузу */
export const pauseFight = () => {
  arena.playing = false;
  renderFightButton();
};

export const resumeLoop = () => {
  if (arena.playing && !arena.frameId) {
    arena.lastFrameAt = performance.now();
    arena.frameId = requestAnimationFrame(fightLoop);
  }
};

/* Настройки поменялись: убрать бой с арены */
export const clearArena = () => {
  arena.fighters = null;
  arena.fight = null;
  arena.playing = false;
  arena.over = false;
  renderFightButton();
  drawStill();
  renderReport();
};

export function bindArena() {
  $('dgo').onclick = () => {
    if (!arena.fighters || arena.over) startFight();
    else {
      arena.playing = !arena.playing;
      renderFightButton();
      resumeLoop();
    }
  };
  $('dend').onclick = () => {
    if (arena.fighters && !arena.over) {
      finishFight();
    } else startFight(true);
  };
  document.addEventListener('visibilitychange', resumeLoop);
}
