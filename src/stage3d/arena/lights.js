/**
 * Свет живой арены: ключевой с тенями следует за бойцами, контровые светят из глубины зала.
 */
import { addLight } from '../hall/lights.js';
import { T } from '../kit/three.js';

/* Направление ключевого света и половина высоты карты теней */
const FROM = [-5, 8.5, 9.5],
  HIGH = 3.3;

export function addArenaLights(stage) {
  addLight(stage, new T.HemisphereLight('#a9c8d2', '#2a1c10', 0.42));
  const key = (stage.key = addLight(stage, new T.DirectionalLight('#ffe9c8', 1.5)));
  addLight(stage, new T.DirectionalLight('#8fb8d0', 0.4)).position.set(7, 3, 6);
  addLight(stage, new T.DirectionalLight('#ffb067', 0.6)).position.set(-6, 5, -8);
  addLight(stage, new T.DirectionalLight('#8fc0d8', 0.5)).position.set(6, 5, -8);
  stage.scene.add(key.target);
  const map = stage.renderer.shadowMap,
    s = key.shadow;
  map.enabled = true;
  map.type = T.PCFSoftShadowMap;
  map.autoUpdate = false;
  key.castShadow = true;
  s.mapSize.set(2560, 1280);
  s.normalBias = 0.024;
  s.bias = -0.0006;
  s.camera.near = 2;
  s.camera.far = 28;
  s.camera.top = HIGH;
  s.camera.bottom = -HIGH;
}

/* Навести ключевой свет и карту теней на бойцов. Ширина карты меняется ступенями, чтобы край тени не дрожал */
export function aimLight(stage) {
  const { key } = stage,
    [a, b] = stage.slots.map(s => s.root.position.x),
    x = (a + b) / 2,
    half = Math.ceil(Math.abs(b - a) / 2 / 0.8) * 0.8 + 2.9,
    c = key.shadow.camera;
  key.target.position.set(x, 1.7, 0);
  key.position.set(x + FROM[0], 1.7 + FROM[1], FROM[2]);
  if (c.right === half) return;
  c.left = -half;
  c.right = half;
  c.updateProjectionMatrix();
}
