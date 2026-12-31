/**
 * Крылья, питомец, скакун и дух: строятся после героя и по одному появляются на открытой сцене.
 */
import { makePartSoftly, partKey, syncParts } from './parts.js';
import { pause } from '../render/breather.js';

/* Сколько секунд часть вырастает до своего размера */
const GROW = 0.7;

/* Построить часть k заранее. На сцену она попадет в syncParts */
async function prebuild(stage, k) {
  if (!stage.look[k]) return;
  const key = partKey(stage.look, k);
  stage.made[k] = { key, o: await makePartSoftly(stage, k) };
}

/* Передать часть сцене. Ее шейдеры собираются параллельно с постройкой следующей части */
function show(stage, k) {
  stage.late.delete(k);
  syncParts(stage);
}

/* Все поздние части по очереди. Построенные до открытия сцены ждут его */
export async function buildLate(stage) {
  const gone = () => stage.dead || stage.failed,
    waiting = [];
  while (!stage.figure && !gone()) await pause(50);
  for (const k of [...stage.late]) {
    /* На открытой сцене перерыв длиннее: снимок плавно сменяется моделью, рисуется показанная часть */
    await pause(stage.open ? 150 : 30);
    if (gone()) return;
    await prebuild(stage, k);
    waiting.push(k);
    while (stage.open && waiting.length && !gone()) show(stage, waiting.shift());
  }
  while (!stage.open && !gone()) await pause(50);
  while (waiting.length && !gone()) show(stage, waiting.shift());
}

/* Начать появление части: она вырастает от места крепления */
export function startGrowth(o) {
  o.userData.grow = { size: o.scale.clone(), k: 0 };
  o.scale.setScalar(1e-3);
}

/* Шаг появления, dt - секунд с прошлого кадра */
export function growPart(o, dt) {
  const g = o.userData.grow;
  if (!g) return;
  g.k += dt / GROW;
  const k = Math.min(1, g.k);
  o.scale.copy(g.size).multiplyScalar(0.001 + 0.999 * k * k * (3 - 2 * k));
  if (g.k >= 1) delete o.userData.grow;
}
