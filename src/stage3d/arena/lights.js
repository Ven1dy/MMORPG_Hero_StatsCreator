/**
 * Свет живой арены: ключевой с тенями следует за бойцами, контровые светят из глубины, две лампы ждут вспышек ударов.
 * Набор источников один на все арены: смена арены меняет цвета, а шейдеры остаются прежними.
 */
import { SHADOW } from './layers.js';
import { addLight } from '../hall/lights.js';
import { T } from '../kit/three.js';

/* Половина высоты карты теней */
const HIGH = 3.3;

/* Размер карты теней по ступени эффектов */
const MAP = [
  [1024, 512],
  [1536, 768],
  [2560, 1280],
];

/* Дальность лампы вспышки */
export const LAMP_REACH = 7;

export function addArenaLights(stage) {
  const add = l => addLight(stage, l),
    key = add(new T.DirectionalLight('#fff', 1)),
    lights = (stage.lights = {
      key,
      sky: add(new T.HemisphereLight('#fff', '#000', 0.4)),
      fill: add(new T.DirectionalLight('#fff', 0.4)),
      back: [-6, 6].map(x => {
        const l = add(new T.DirectionalLight('#fff', 0.5));
        l.position.set(x, 5, -8);
        return l;
      }),
      lamps: [0, 1].map(() => add(new T.PointLight('#fff', 0, LAMP_REACH, 1.4))),
      from: new T.Vector3(-7, 8.5, 7.5),
    }),
    s = key.shadow,
    map = stage.renderer.shadowMap,
    draw = map.render;
  lights.fill.position.set(7, 3, 6);
  stage.scene.add(key.target);
  map.enabled = true;
  map.type = T.PCFSoftShadowMap;
  map.autoUpdate = false;
  /* В карту теней попадают только слепки из casters.js */
  map.render = (list, scene, camera) => {
    const { mask } = camera.layers;
    camera.layers.set(SHADOW);
    draw.call(map, list, scene, camera);
    camera.layers.mask = mask;
  };
  key.castShadow = true;
  s.normalBias = 0.024;
  s.bias = -0.0006;
  s.camera.near = 2;
  s.camera.far = 28;
  s.camera.top = HIGH;
  s.camera.bottom = -HIGH;
}

/* Размер карты теней для ступени эффектов. Карта создается здесь, а не в кадре: ее же читает пол */
export function sizeShadow(stage, effects) {
  const s = stage.lights.key.shadow,
    [w, h] = MAP[effects];
  if (s.map && s.mapSize.x === w) return;
  s.map?.dispose();
  s.mapSize.set(w, h);
  s.map = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  s.map.texture.name = 'arena.shadow';
}

/* Цвета и сила света из описания арены */
export function applyLight({ lights }, { light }) {
  const paint = (l, [c, k]) => {
    l.color.set(c);
    l.intensity = k;
  };
  paint(lights.key, light.key);
  paint(lights.fill, light.fill);
  lights.back.forEach((l, i) => paint(l, light.back[i]));
  lights.sky.color.set(light.sky[0]);
  lights.sky.groundColor.set(light.sky[1]);
  lights.sky.intensity = light.sky[2];
  lights.from.fromArray(light.from);
}

/* Сила огня в секунду t: дрожание вокруг единицы, power - размах */
export const flicker = (t, power) => 1 + power * (0.6 * Math.sin(t * 9.1) + 0.4 * Math.sin(t * 15.7 + 1));

/* Навести ключевой свет и карту теней на бойцов. Ширина карты меняется ступенями, чтобы край тени не дрожал */
export function aimLight(stage) {
  const { key, from, back } = stage.lights,
    [a, b] = stage.slots.map(s => s.root.position.x),
    x = (a + b) / 2,
    half = Math.ceil(Math.abs(b - a) / 2 / 0.8) * 0.8 + 2.9,
    c = key.shadow.camera,
    { light } = stage.theme;
  back[0].intensity = light.back[0][1] * flicker(stage.time, light.flicker);
  key.target.position.set(x, 1.7, 0);
  key.position.copy(from).add(key.target.position);
  key.updateMatrixWorld();
  key.target.updateMatrixWorld();
  if (c.right === half) return;
  c.left = -half;
  c.right = half;
  c.updateProjectionMatrix();
}
