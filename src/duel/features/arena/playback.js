/**
 * Показ боя: старт, пауза, итог.
 */
import { onCover } from '../../../core/cover.js';
import { $ } from '../../../core/dom.js';
import { reducedMotion } from '../../../core/motion.js';
import { formatNumber, percent } from '../../../core/text.js';
import { fight } from '../../engine/fight.js';
import { arena } from './arena-state.js';
import { drawFrame } from './draw-frame.js';
import { PROJECTILES } from './projectiles.js';
import { drawStill } from './draw-still.js';
import { renderHud } from './hud.js';
import { resetLive } from './live/show.js';
import { live } from './live/state.js';
import { bindEnd, resumeLoop } from './loop.js';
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
  arena.idle = 0;
  arena.over = false;
  resetLive();
  renderHud(arena.fight.fr[0], arena.fighters);
  $('dcall').textContent = '';
  $('dcall').className = 'dcall';
  arena.fight.shots = arena.fight.log.filter(
    e => PROJECTILES.has(e.n) && ['dmg', 'miss', 'parry'].includes(e.k) && e.x !== 'dot',
  );
  if (end) {
    finishFight(true);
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

/* now - показать итог сразу, без падения проигравшего */
export function finishFight(now) {
  arena.over = true;
  arena.idle = now || reducedMotion ? 3 : 0;
  arena.playing = false;
  arena.time = arena.fight.t;
  const w = arena.fight.win,
    i = w < 0 ? 0 : w;
  /* Снимки после конца боя стоят, поэтому числа над ними не нужны */
  if (now || !live.on) {
    arena.numbers = [];
    arena.shownEvents = arena.fight.log.length;
  }
  $('dcall').className = 'dcall on';
  $('dcall').innerHTML =
    w < 0
      ? '<b>Ничья</b>'
      : `<b style="--c:${fighterColor(duel.f[i])}">${fighterName(i)} победил</b><span>за ${formatNumber(arena.fight.t)} с, осталось ${percent(arena.fight.hp[i])} здоровья</span>`;
  drawFrame(0);
  renderFightButton();
  renderReport();
  resumeLoop();
}

/* Уход со вкладки ставит бой на паузу */
export const pauseFight = () => {
  arena.playing = false;
  renderFightButton();
};

/* Настройки поменялись: убрать бой с арены */
export const clearArena = () => {
  arena.fighters = null;
  arena.fight = null;
  arena.playing = false;
  arena.over = false;
  resetLive();
  renderFightButton();
  drawStill();
  renderReport();
  resumeLoop();
};

export function bindArena() {
  bindEnd(() => finishFight());
  $('dgo').onclick = () => {
    if (!arena.fighters || arena.over) startFight();
    else {
      arena.playing = !arena.playing;
      renderFightButton();
      resumeLoop();
    }
  };
  $('dend').onclick = () => {
    if (arena.fighters && !arena.over) finishFight(true);
    else startFight(true);
  };
  document.addEventListener('visibilitychange', resumeLoop);
  onCover(resumeLoop);
}
