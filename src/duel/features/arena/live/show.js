/**
 * Один кадр живой арены: время боя -> вид для 3D-сцены, числа поверх нее.
 */
import { cameraAt } from './camera.js';
import { markPower } from './marks.js';
import { fighterAt, planFight, restingFighter } from './poses.js';
import { live } from './state.js';
import { arena, shownTime } from '../arena-state.js';
import { pen } from '../canvas.js';
import { drawNumbers } from '../draw-numbers.js';
import { playEvents } from '../fight-events.js';
import { updateHud } from '../hud.js';
import { reducedMotion } from '../../../../core/motion.js';

/* До боя герои стоят ближе, чем в начале боя: так их лучше видно */
const REST = 2.9;

/* Рост героя в единицах сцены */
const TALL = 3.65;

const HEALTHY = [0, 1, 1, 0, 0, 0, 0, 0, 0];

/* На узком экране дистанция сжимается сильнее, иначе герои станут мелкими */
const powerFor = () => (arena.width / arena.height < 1.25 ? 0.4 : 0.5);

function currentPlan() {
  const power = powerFor();
  if (live.fight !== arena.fight || live.power !== power) {
    live.plan = planFight(arena.fight, power);
    live.fight = arena.fight;
    live.power = power;
  }
  return live.plan;
}

/* После боя контроль и чтение умения сняты: иначе лед, звезды и свечение посоха остались бы до нового боя */
const afterFight = s => s.map((v, k) => (k === 4 || k === 7 ? 0 : v));

/* Вид для сцены. state - кадр расчета, null - бой не начат */
function viewOf(state) {
  if (!state) {
    const half = powerFor() < 0.5 ? REST * 0.8 : REST;
    return {
      time: -1,
      fighters: [0, 1].map(i => ({ ...restingFighter(i, half, reducedMotion ? 0 : arena.idle), state: HEALTHY })),
      log: [],
      shots: [],
      camera: { x: 0, gap: half * 2, push: 0, shake: 0 },
    };
  }
  const plan = currentPlan(),
    time = shownTime();
  return {
    time,
    fighters: [0, 1].map(i => ({ ...fighterAt(plan, i, time, reducedMotion), state: arena.over ? afterFight(state[i]) : state[i] })),
    log: arena.fight.log,
    shots: plan.shots,
    marks: plan.marks,
    markPower,
    camera: cameraAt(plan, time, reducedMotion),
  };
}

/* Числа не заходят на полоски здоровья */
const BELOW_HUD = 84;

function numberPlace(i) {
  const { x, y, unit } = live.scene.project(i, 'head'),
    h = unit * TALL;
  return { x, y: Math.max(BELOW_HUD + h * 0.24, y - h * 0.08), h };
}

/* Нарисовать миг arena.time. dt - настоящие секунды с прошлого кадра. false - не вышло, нужен запасной показ */
export function drawLive(state, dt) {
  try {
    live.scene.frame(viewOf(state), dt);
    pen.clearRect(0, 0, arena.width, arena.height);
    if (!state) return true;
    playEvents(state);
    arena.effects.length = 0;
    drawNumbers(numberPlace);
    updateHud(state, arena.fighters);
    return true;
  } catch (e) {
    console.warn(e);
    live.fail?.();
    return false;
  }
}

/* Новый бой или его отмена: следы прошлого боя убираются, камера встает сразу на место */
export function resetLive() {
  live.scene?.reset();
}
