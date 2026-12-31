/**
 * Тень героя на нем самом: ключевой свет, одна карта теней на кадр. Включается только для модели.
 */
import { T } from '../kit/three.js';
import { HERO } from './layers.js';

/* Точек на сторону карты по ступеням эффектов */
const SIZE = [1024, 2048, 3072];

/* Включить тени. Зал теней не принимает, на полу они рисуются отдельно: silhouette.js */
export function enableShadow(stage) {
  if (stage.shadow) return;
  const key = stage.scene.children.find(x => x.isDirectionalLight),
    s = stage.renderer.shadowMap;
  if (!key) return;
  s.enabled = true;
  s.type = T.PCFSoftShadowMap;
  s.autoUpdate = false;
  key.castShadow = true;
  key.target.position.set(0, 2, 0);
  stage.scene.add(key.target);
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0006;
  const c = key.shadow.camera;
  /* Герой, крылья, питомец и скакун помещаются при любом повороте */
  c.left = -3.9;
  c.right = 3.9;
  c.top = 3.3;
  c.bottom = -2.7;
  c.near = 5;
  c.far = 15;
  c.updateProjectionMatrix();
  stage.shadow = key.shadow;
}

/* Камера смотрит мимо сцены: three обновит карту теней и ничего не нарисует */
const away = new T.PerspectiveCamera(1, 1, 0.1, 0.2);
away.position.set(0, -500, 0);
away.rotation.x = -Math.PI / 2;
away.updateMatrixWorld();

/* Обновить карту теней отдельно от кадра: внутри drawSteps() этого делать нельзя */
export function drawShadowMap(stage, effects) {
  const { shadow: s, renderer: r } = stage;
  if (!s) return;
  if (s.mapSize.x !== SIZE[effects]) {
    s.map?.dispose();
    s.map = null;
    s.mapSize.set(SIZE[effects], SIZE[effects]);
  }
  away.layers.set(HERO);
  r.shadowMap.needsUpdate = true;
  r.setRenderTarget(stage.post.mirror);
  r.render(stage.scene, away);
}

/* Непрозрачные детали отбрасывают и принимают тень */
export function castShadows(o) {
  o?.traverse(x => {
    if (x.isMesh && !x.material.transparent && !x.material.isMeshBasicMaterial) x.castShadow = x.receiveShadow = true;
  });
}

/* Скакун дышит и качает шеей в шейдере: в карте теней он должен двигаться так же, иначе тень ляжет полосами.
   Возвращает материалы карты: их шейдеры собираются заранее */
export function moveShadow(o) {
  const list = [];
  o?.traverse(x => {
    const m = x.material;
    if (!x.castShadow || !m.userData.time) return;
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.BackSide });
    d.onBeforeCompile = s => {
      const { fragmentShader } = s;
      m.onBeforeCompile(s);
      s.fragmentShader = fragmentShader;
    };
    d.customProgramCacheKey = () => m.customProgramCacheKey() + '-depth';
    x.customDepthMaterial = d;
    list.push(d);
  });
  return list;
}

/* Без строк тени шейдер собирается быстрее и дешевле в каждом кадре */
function withoutShadow(s) {
  s.vertexShader = '#undef USE_SHADOWMAP\n' + s.vertexShader;
  s.fragmentShader = '#undef USE_SHADOWMAP\n' + s.fragmentShader;
}

/* Залу и крыльям тень не нужна: они ее не принимают. Материалы со своими вставками в шейдер не меняются */
export function skipShadow(o) {
  o?.traverse(x => {
    const m = x.material;
    if (m?.isMeshStandardMaterial && !Object.hasOwn(m, 'onBeforeCompile')) m.onBeforeCompile = withoutShadow;
  });
}
