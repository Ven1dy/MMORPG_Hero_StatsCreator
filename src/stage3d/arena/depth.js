/**
 * Проход глубины перед основным: у героя много слоев одежды, закрытые слои после него не закрашиваются.
 */
import { SOLID } from './layers.js';
import { T } from '../kit/three.js';
import { warm } from '../render/warm.js';

/* Глубина чуть дальше настоящей: иначе из-за округления закрасился бы не весь видимый слой */
export const DEPTH = new T.MeshBasicMaterial({
  side: T.DoubleSide,
  colorWrite: false,
  fog: false,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 4,
});

/* Собрать шейдер прохода до первого кадра: рисуются только слепки со скелетом. Туман сцены входит в вид шейдера,
   хотя сам материал его не рисует */
export const warmDepth = stage => warm(stage, [DEPTH], stage.post.target, true, true, T.SkinnedMesh);

/* Годятся только сплошные двусторонние материалы из model/materials.js. Плащ пропускается: его двигает ветер,
   а изнанка у него отдельная, поэтому его глубина не совпала бы с основным проходом */
export const isSolid = m => m.side === T.DoubleSide && !m.alphaTest && /^wearable(-inside)?$/.test(m.customProgramCacheKey());

/* Записать глубину героев в текущий холст */
export function drawDepth({ renderer, scene, camera }) {
  const mask = camera.layers.mask,
    sort = renderer.sortObjects;
  camera.layers.set(SOLID);
  scene.overrideMaterial = DEPTH;
  renderer.sortObjects = false;
  renderer.render(scene, camera);
  renderer.sortObjects = sort;
  scene.overrideMaterial = null;
  camera.layers.mask = mask;
}
