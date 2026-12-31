/**
 * Пол арены: один материал на все темы. Тени и пятна под бойцами пол считает сам, поэтому они видны и на светлых рунах.
 */
import { flicker } from './lights.js';
import { FLOOR_FRAGMENT, FLOOR_VERTEX } from './floor-shader.js';
import { paintFloor } from './themes/floor-paint.js';
import { color } from '../kit/math.js';
import { circle } from '../kit/rune-textures.js';
import { T } from '../kit/three.js';

const vector = () => ({ value: new T.Vector3() }),
  paint = () => ({ value: new T.Color() });

/* Точки тела, которые закрывают пол, и радиус каждой */
const SPOTS = [
  ['footL', 0.33],
  ['footR', 0.33],
  ['hips', 0.62],
  ['chest', 0.6],
];

/* Во сколько раз вспышка на полу сильнее, чем на бойцах: пол темнее доспехов */
const FLASH = 1.6;

/* Проба тени: сколько точек карты читает пол по ступени эффектов */
const TAPS = [8, 12, 18];

export function addFloor(stage) {
  const u = {
      uMap: { value: null },
      uRune: { value: circle },
      uShadow: { value: null },
      uShadowMatrix: { value: stage.lights.key.shadow.matrix },
      uFireMap: { value: null },
      uFireMatrix: { value: new T.Matrix4() },
      uSpread: { value: new T.Vector2() },
      uFogAt: { value: new T.Vector2() },
      uTime: stage.uniforms.t,
      uKey: vector(),
      uBack: { value: new T.Vector3(0, 5, -8).normalize() },
      uFire: vector(),
      uShine: vector(),
      uBody: { value: Array.from({ length: 8 }, () => new T.Vector4()) },
      uLamp: { value: [0, 1].map(() => new T.Vector3()) },
      uLampColor: { value: [0, 1].map(() => new T.Color(0)) },
    },
    material = new T.ShaderMaterial({ uniforms: u, vertexShader: FLOOR_VERTEX, fragmentShader: FLOOR_FRAGMENT, defines: { TAPS: 12 } });
  for (const k of ['Range', 'Tile', 'Bump', 'Gloss', 'ShineSize', 'Repeat']) u['u' + k] = { value: 0 };
  for (const k of ['Tint', 'RuneColor', 'Heat', 'KeyColor', 'Sky', 'Ground', 'BackColor', 'FireColor', 'ShineColor', 'Fog']) u['u' + k] = paint();
  const mesh = new T.Mesh(new T.PlaneGeometry(110, 46).rotateX(-Math.PI / 2), material);
  mesh.position.z = 5;
  stage.scene.add(mesh);
  stage.floor = { mesh, material, u };
}

const strong = (to, [c, k]) => to.copy(color(c)).multiplyScalar(k);

/* Рисунок и цвета пола из описания арены. map - готовая картинка */
export function applyFloor({ floor: { u }, lights }, theme, map) {
  const { floor, light, fire, shine, fog } = theme;
  u.uMap.value?.dispose();
  u.uMap.value = map;
  u.uTile.value = floor.tile;
  u.uBump.value = floor.bump * 6;
  u.uGloss.value = floor.gloss;
  u.uTint.value.set(floor.tint);
  strong(u.uRuneColor.value, floor.rune);
  strong(u.uHeat.value, floor.heat ?? ['#000', 0]);
  /* Рассеянный свет в three.js делится на пи, здесь то же число */
  strong(u.uKeyColor.value, light.key).multiplyScalar(0.9);
  strong(u.uSky.value, [light.sky[0], light.sky[2]]);
  strong(u.uGround.value, [light.sky[1], light.sky[2]]);
  u.uBackColor.value.copy(color(light.back[0][0])).add(color(light.back[1][0])).multiplyScalar(light.back[0][1] * 0.35);
  u.uKey.value.copy(lights.from).normalize();
  u.uShine.value.fromArray(shine.at);
  u.uShineSize.value = shine.size;
  u.uRepeat.value = shine.repeat ?? 0;
  u.uShineColor.value.set(shine.color);
  u.uFog.value.set(fog[0]);
}

export const floorMap = theme => {
  const map = paintFloor(theme.floor.paint);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
};

/* Ступень эффектов: проб тени и тень от огня. true - шейдер сменился */
export function tuneFloor({ floor: { material } }, effects) {
  const d = material.defines,
    fire = effects > 1;
  if (d.TAPS === TAPS[effects] && 'FIRE_SHADOW' in d === fire) return false;
  d.TAPS = TAPS[effects];
  if (fire) d.FIRE_SHADOW = 1;
  else delete d.FIRE_SHADOW;
  material.needsUpdate = true;
  return true;
}

const P = new T.Vector3();

/* Перед кадром: места бойцов, лампы вспышек, карта теней, туман */
export function updateFloor({ floor: { u }, lights, slots, scene, theme, time }) {
  const { shadow } = lights.key,
    c = shadow.camera;
  slots.forEach((s, i) =>
    SPOTS.forEach(([name, r], j) => {
      P.setFromMatrixPosition(s.rig.bones[name].matrixWorld);
      u.uBody.value[i * 4 + j].set(P.x, Math.max(P.y, r * 0.75), P.z, r);
    }),
  );
  lights.lamps.forEach((l, i) => {
    u.uLamp.value[i].copy(l.position);
    u.uLampColor.value[i].copy(l.color).multiplyScalar(l.intensity * FLASH);
  });
  u.uShadow.value = shadow.map.texture;
  u.uSpread.value.set(1 / (c.right - c.left), 1 / (c.top - c.bottom));
  u.uRange.value = c.far - c.near;
  u.uFogAt.value.set(scene.fog.near, scene.fog.far);
  const [x, y, z] = theme.fire.at;
  u.uFire.value.set(x + (slots[0].root.position.x + slots[1].root.position.x) / 2, y, z);
  strong(u.uFireColor.value, [theme.fire.color, theme.fire.power * flicker(time, theme.light.flicker) * 0.25]);
}
