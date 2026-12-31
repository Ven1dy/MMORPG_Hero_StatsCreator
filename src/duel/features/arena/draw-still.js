/**
 * Арена до боя.
 */
import { GAME } from '../../../character/data/game.js';
import { $ } from '../../../core/dom.js';
import { arena } from './arena-state.js';
import { keepApart, moveCamera } from './camera.js';
import { drawHero } from './draw-hero.js';
import { drawRoom } from './draw-room.js';
import { renderHud } from './hud.js';
import { drawLive } from './live/show.js';
import { live } from './live/state.js';
import { buildFighter } from '../../rules/fighter.js';
import { duel } from '../../state.js';

/* Кадр до начала боя: оба здоровы и стоят на местах */
export const restFrame = () => {
  const m = duel.f.map(f => buildFighter(f));
  return [
    [0, m[0].hpM, m[0].mpM, 0, 0, 0, 0, 0, 0],
    [Math.max(6, GAME.GAP * 0.62), m[1].hpM, m[1].mpM, 0, 0, 0, 0, 0, 0],
  ];
};

/* Арена без боя: бойцы стоят и смотрят друг на друга */
export function drawStill(dt = 0) {
  if (arena.fighters || !arena.width) return;
  /* В покое меняются только живые герои, полоски остаются */
  if (dt && live.on && drawLive(null, dt)) return;
  const s = restFrame();
  arena.cameraX = (s[0][0] + s[1][0]) / 2;
  moveCamera(s, 0);
  if (!live.on || !drawLive(null, 0)) {
    drawRoom();
    const o = keepApart(s);
    drawHero(0, o[0], 1);
    drawHero(1, o[1], 1);
  }
  renderHud(
    s,
    duel.f.map(f => buildFighter(f)),
  );
  $('dcall').textContent = '';
}
