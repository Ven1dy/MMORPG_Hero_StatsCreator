/**
 * Сборка шейдеров по образцам материалов: обработка кадра и карта теней готовы до первого кадра.
 */
import { T } from '../kit/three.js';
import { compileAhead, ghost } from './compile.js';

/* Собрать шейдеры материалов list заранее. Материал с таким же шейдером потом берет готовую программу.
   dispose() для list не вызывать: three забудет текст шейдера и соберет его второй раз. lit - шейдер зависит от света
   сцены, fog - и от тумана: его нет ни в тенях, ни в обработке кадра. Kind - вид детали: для скелета шейдер другой */
export async function warm(stage, list, target, lit, fog, Kind = T.Mesh) {
  const g = new T.Scene();
  list.forEach(m => g.add(new Kind(stage.quad.mesh.geometry, m)));
  const scene = lit ? ghost(stage, g) : g;
  if (!fog) scene.fog = null;
  await compileAhead(stage, g, scene, target);
}

/* Обработка кадра. Величины материалов не нужны, важен только текст. Последний проход идет на экран, остальные на холст */
export function warmPost(stage) {
  const { copy, extract, blur, final, target } = stage.post,
    bare = ({ vertexShader, fragmentShader }) =>
      new T.ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  return [warm(stage, [copy, extract, blur].map(bare), target), warm(stage, [bare(final)], null)];
}

/* Карта теней: three рисует ее изнанкой деталей, для деталей с прорезями нужен второй шейдер, с картинкой.
   Kind - вид детали */
export function warmShadow(stage, Kind) {
  const depth = more => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.BackSide, ...more });
  const list = [depth(), depth({ side: T.DoubleSide }), depth({ map: new T.Texture(), alphaTest: 0.5 })];
  return warm(stage, list, stage.post.target, true, false, Kind);
}
