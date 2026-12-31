/**
 * Первый показ сцены: зал, герой, оружие и щит. Крылья, дух и звери появляются уже на открытой сцене.
 */
import { T } from '../kit/three.js';
import { heroSamples } from '../hero/samples.js';
import { buildLate } from '../hero/late.js';
import { prepareDepth } from '../model/shade-depth.js';
import { pause } from './breather.js';
import { compileAhead, ghost, uploadTextures } from './compile.js';
import { renderOnce, wake } from './loop.js';

/* Собрать шейдеры материалов list заранее. Материал с таким же шейдером потом берет готовую программу.
   dispose() для list не вызывать: three забудет текст шейдера и соберет его второй раз. lit - шейдер зависит от света
   сцены, fog - и от тумана: его нет ни в тенях, ни в обработке кадра */
async function warm(stage, list, target, lit, fog) {
  const g = new T.Scene();
  list.forEach(m => g.add(new T.Mesh(stage.quad.mesh.geometry, m)));
  const scene = lit ? ghost(stage, g) : g;
  if (!fog) scene.fog = null;
  await compileAhead(stage, g, scene, target);
}

/* Обработка кадра. Величины материалов не нужны, важен только текст. Последний проход идет на экран, остальные на холст */
function warmPost(stage) {
  const { copy, extract, blur, final, target } = stage.post,
    bare = ({ vertexShader, fragmentShader }) =>
      new T.ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  return [warm(stage, [copy, extract, blur].map(bare), target), warm(stage, [bare(final)], null)];
}

/* Карта теней: three рисует ее изнанкой деталей, для деталей с прорезями нужен второй шейдер, с картинкой */
function warmShadow(stage) {
  const depth = more => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.BackSide, ...more });
  return warm(stage, [depth(), depth({ map: new T.Texture(), alphaTest: 0.5 })], stage.post.target, true);
}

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
