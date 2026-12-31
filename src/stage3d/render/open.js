/**
 * Первый показ сцены: зал, герой, оружие и щит. Крылья, дух и звери появляются уже на открытой сцене.
 */
import { heroSamples } from '../hero/samples.js';
import { buildLate } from '../hero/late.js';
import { prepareDepth } from '../model/shade-depth.js';
import { pause } from './breather.js';
import { compileAhead, uploadTextures } from './compile.js';
import { renderOnce, wake } from './loop.js';
import { SHADOW_KINDS, SHADOW_MATERIALS } from './silhouette.js';
import { warm, warmPost, warmShadow } from './warm.js';

/* Доспех героя: его шейдеры собираются, пока строится модель. Не вышло - их соберет сама модель */
const warmHero = async stage => warm(stage, await heroSamples(stage), stage.post.target, true, true);

/* Поворот героя на снимках из img/hero: сцена открывается с него, поэтому снимок сменяется моделью на том же месте */
const SNAP_YAW = 0.22;

/* Открыть сцену, когда готовы шейдеры и стоит герой. Героя нет - сцена не открывается, на странице остается снимок */
export async function openStage(stage) {
  const late = buildLate(stage);
  await Promise.all([
    prepareDepth(m => warm(stage, [m], stage.post.target)).catch(e => console.warn(e)),
    warmHero(stage).catch(e => console.warn(e)),
    compileAhead(stage, stage.scene, stage.scene).then(() => uploadTextures(stage, stage.scene)),
    ...warmPost(stage),
    warmShadow(stage),
    ...SHADOW_KINDS.map(Kind => warm(stage, SHADOW_MATERIALS, stage.post.target, true, true, Kind)),
  ]).catch(e => console.warn(e));
  while (!stage.figure && !stage.failed && !stage.dead) await pause(20);
  if (stage.dead || !stage.figure) return false;
  if (!stage.calm) {
    stage.yaw = SNAP_YAW;
    stage.homing = true;
  }
  stage.open = true;
  wake(stage);
  renderOnce(stage);
  late.catch(e => console.warn(e));
  return true;
}
