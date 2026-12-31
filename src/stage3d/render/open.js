/**
 * Первый показ сцены: шейдеры зала, вещей и героя собираются одной пачкой, до этого кадры не рисуются.
 */
import { T } from '../kit/three.js';
import { compileAhead, ghost } from './compile.js';
import { renderOnce, wake } from './loop.js';

const pause = ms => new Promise(r => setTimeout(r, ms));

/* Собрать шейдеры материалов list заранее. Материал с таким же шейдером потом берет готовую программу.
   dispose() для list не вызывать: three забудет текст шейдера и соберет его второй раз. lit - шейдер зависит от света сцены. Тумана нет ни в тенях,
   ни в обработке кадра */
async function warm(stage, list, target, lit) {
  const g = new T.Scene();
  list.forEach(m => g.add(new T.Mesh(stage.quad.mesh.geometry, m)));
  const scene = lit ? ghost(stage, g) : g;
  scene.fog = null;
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

/* Открыть сцену, когда готовы шейдеры и стоит герой. Героя нет - сцена не открывается, на странице остается снимок */
export async function openStage(stage) {
  await Promise.all([compileAhead(stage, stage.scene, stage.scene), ...warmPost(stage), warmShadow(stage)]).catch(e =>
    console.warn(e),
  );
  while (!stage.figure && !stage.failed && !stage.dead) await pause(50);
  if (stage.dead || !stage.figure) return false;
  stage.open = true;
  wake(stage);
  renderOnce(stage);
  return true;
}
