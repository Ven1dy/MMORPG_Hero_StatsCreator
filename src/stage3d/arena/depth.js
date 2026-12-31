/**
 * Проход глубины перед основным: у героя много слоев одежды, закрытые слои после него не закрашиваются.
 */
import { T } from '../kit/three.js';
import { warm } from '../render/warm.js';

/* Слой для этого прохода. Основной проход рисует все слои */
const LAYER = 3;

/* Глубина чуть дальше настоящей: иначе из-за округления закрасился бы не весь видимый слой */
const MATERIAL = new T.MeshBasicMaterial({
  side: T.DoubleSide,
  colorWrite: false,
  fog: false,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 4,
});

/* Собрать шейдеры прохода до первого кадра: для обычных деталей и для деталей со скелетом */
export const warmDepth = stage =>
  Promise.all([T.Mesh, T.SkinnedMesh].map(Kind => warm(stage, [MATERIAL], stage.post.target, true, false, Kind)));

/* Годятся только сплошные двусторонние материалы из model/materials.js. Плащ пропускается: его двигает ветер,
   а изнанка у него отдельная, поэтому его глубина не совпала бы с основным проходом */
const isSolid = m => m.side === T.DoubleSide && !m.alphaTest && /^wearable(-inside)?$/.test(m.customProgramCacheKey());

/* Отметить сетки героя для этого прохода */
export function markSolid(figure) {
  figure.traverse(o => o.isMesh && o.castShadow && isSolid(o.material) && o.layers.enable(LAYER));
}

/* Записать глубину героев в текущий холст */
export function drawDepth({ renderer, scene, camera }) {
  const mask = camera.layers.mask,
    sort = renderer.sortObjects;
  camera.layers.set(LAYER);
  scene.overrideMaterial = MATERIAL;
  renderer.sortObjects = false;
  renderer.render(scene, camera);
  renderer.sortObjects = sort;
  scene.overrideMaterial = null;
  camera.layers.mask = mask;
}
