/**
 * Тень героя на нем самом: ключевой свет, одна карта теней на кадр. Включается только для модели.
 */
import { T } from '../kit/three.js';

/* Включить тени. Зал теней не принимает, поэтому считаются только детали героя */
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
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0006;
  const c = key.shadow.camera;
  c.left = -2.1;
  c.right = 2.1;
  c.top = 2.5;
  c.bottom = -2.5;
  c.near = 5;
  c.far = 15;
  c.updateProjectionMatrix();
  stage.shadow = key.shadow;
}

/* Непрозрачные детали отбрасывают и принимают тень */
export function castShadows(o) {
  o?.traverse(x => {
    if (x.isMesh && !x.material.transparent && !x.material.isMeshBasicMaterial) x.castShadow = x.receiveShadow = true;
  });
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
