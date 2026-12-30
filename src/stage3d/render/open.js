/**
 * Первый показ сцены: шейдеры зала, вещей и героя собираются одной пачкой, до этого кадры не рисуются.
 */
import { compileAhead } from './compile.js';
import { renderOnce, wake } from './loop.js';

const pause = ms => new Promise(r => setTimeout(r, ms));

/* Открыть сцену, когда готовы шейдеры и стоит герой. Героя нет - сцена не открывается, на странице остается картинка */
export async function openStage(stage) {
  await compileAhead(stage, stage.scene, stage.scene).catch(e => console.warn(e));
  while (!stage.figure && !stage.dead) await pause(50);
  if (stage.dead) return false;
  stage.open = true;
  wake(stage);
  renderOnce(stage);
  return true;
}
