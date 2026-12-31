/**
 * Фон кадра: неподвижный зал и отражение героя под помостом.
 */
import { clamp } from '../../core/math.js';
import { TOP } from '../hall/podium.js';
import { vec3 } from '../kit/math.js';
import { HERO, STILL, drawScene } from './layers.js';
import { drawSteps } from './steps.js';

/* Через помост видны только ноги отражения и те, кто стоит рядом: остальное в нем не рисуется */
const HIGH_PARTS = ['wings', 'spirit', 'shield'];

/* Сдвиг камеры, при котором зал рисуется заново: меньше четверти точки экрана */
const STEP = 0.003;

/* Полоса кадра, где виден верх помоста: [низ, высота] в долях */
const at = vec3(0, 0, 0);
function podiumBand(stage) {
  const y = z => at.set(0, 0, z).project(stage.camera).y / 2 + 0.5,
    low = clamp(y(TOP), 0, 1);
  return [low, clamp(y(-TOP), 0, 1) - low];
}

/* Зал не движется, пока стоит камера, поэтому его картинка хранится. Прозрачность в ней - доля, через которую видно
   отражение: 0.2 на верхе помоста и 0 в остальных местах */
export function drawStill(stage) {
  const { renderer: r, fires = [], underLight: u } = stage,
    was = [...fires.map(f => f.light), u].map(l => [l, l.intensity]);
  fires.forEach(f => (f.light.intensity = f.base));
  if (stage.weaponGlow) u.intensity = 0;
  r.setClearColor('#000', 0);
  drawSteps(r, stage.post.back, [() => drawScene(stage, STILL)]);
  r.setClearColor('#020608', 1);
  was.forEach(([l, i]) => (l.intensity = i));
  stage.stillAt = [stage.shiftX, stage.shiftY];
}

/* Сдвинулась ли камера с прошлой картинки зала */
export const isMoved = ({ stillAt: a, shiftX, shiftY }) =>
  !a || Math.abs(a[0] - shiftX) > STEP || Math.abs(a[1] - shiftY) > STEP;

/* Отражение вполовину мельче кадра: сборка кадра его размывает. br - масштаб дыхания */
export function drawMirror(stage, br) {
  const { renderer: r, root, uniforms } = stage,
    t = stage.post.mirror,
    [low, tall] = podiumBand(stage),
    hidden = HIGH_PARTS.map(k => stage.parts[k]).filter(x => x?.visible);
  hidden.forEach(x => (x.visible = false));
  t.scissorTest = true;
  t.scissor.set(0, Math.floor(low * t.height), t.width, Math.ceil(tall * t.height));
  r.setRenderTarget(t);
  r.clear();
  root.scale.set(1, -br, 1);
  uniforms.px.value /= 2;
  drawScene(stage, HERO);
  uniforms.px.value *= 2;
  root.scale.set(1, br, 1);
  hidden.forEach(x => (x.visible = true));
}
