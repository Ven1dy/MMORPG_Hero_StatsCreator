/**
 * Свет и тени пола одним прозрачным слоем поверх помоста и зала: узор витража, отсветы жаровен и оружия, тень героя
 * и затемнение там, где он касается пола.
 */
import { color, vec3 } from '../kit/math.js';
import { marble } from '../kit/textures.js';
import { T } from '../kit/three.js';
import { FLOOR } from '../render/layers.js';
import { FLOOR_Y, STEP, STEP_Y, TOP } from './podium.js';
import { FLOOR_FRAGMENT, FLOOR_VERTEX } from './floor-light-shader.js';

/* Плоскости пола: [внутренний радиус, внешний, высота]. Верх помоста, ступень, пол зала */
const PLATES = [
  [0, TOP - 0.02, 0.004],
  [TOP + 0.05, STEP - 0.03, STEP_Y + 0.006],
  [STEP + 0.05, 12, FLOOR_Y + 0.006],
];

/* Кольца одной сеткой */
function plates() {
  const place = [],
    index = [];
  for (const [r0, r1, y] of PLATES) {
    const g = new T.RingGeometry(r0, r1, 96).rotateX(-Math.PI / 2).translate(0, y, 0),
      from = place.length / 3;
    place.push(...g.attributes.position.array);
    index.push(...Array.from(g.index.array, i => i + from));
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(place, 3));
  g.setIndex(index);
  return g;
}

/* Слой пола. Рисуется после рунного круга, поэтому тень видна и на его линиях */
export function addFloorLight(stage) {
  const u = {
      uTouch: { value: null },
      uOut: { value: null },
      uRose: { value: stage.rose },
      uStone: { value: marble },
      uTouchM: { value: null },
      uOutM: { value: null },
      uShade: { value: vec3(0, 0, 0) },
      uSun: { value: color('#fff') },
      uFireC: { value: color('#ff8a3c') },
      uGlowC: { value: color('#fff') },
      uFire: { value: stage.fires.map(f => new T.Vector4(...f.at, 0)) },
      uGlow: { value: new T.Vector4() },
      uCell: { value: 1 },
    },
    mesh = new T.Mesh(
      plates(),
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: FLOOR_VERTEX,
        fragmentShader: FLOOR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.SrcAlphaFactor,
      }),
    );
  mesh.renderOrder = -11;
  mesh.layers.set(FLOOR);
  stage.scene.add(mesh);
  const sun = color('#fff');
  stage.tints.push(c => sun.copy(c).lerp(color('#fff1d0'), 0.35));
  stage.floorLight = { ...u, sun };
}

/* Место лампы под героем и ее место у светящегося оружия: на высоте клинка и чуть ближе к зрителю */
const UNDER = [0, 0.35, 1.6],
  BLADE = [0, 1.9, 0.55];

/* Величины слоя на этот кадр. Оружие высокого качества светит на пол, а лампа под героем переносится к нему */
export function placeFloorLight(stage, effects) {
  const { floorLight: u, floorMaps: m, weaponGlow: glow } = stage;
  u.uTouch.value = m.contact.texture;
  u.uOut.value = m.outlines.texture;
  u.uTouchM.value = m.contactMatrix;
  u.uOutM.value = m.matrices;
  u.uCell.value = m.size || 1;
  /* Без тени героя яркий узор спорил бы с рунным кругом */
  u.uSun.value.copy(u.sun).multiplyScalar(effects ? 0.66 : 0.36);
  u.uShade.value.set(effects ? 0.9 : 0, effects > 1 ? 0.85 : 0, effects > 1 ? 0.85 : 0);
  stage.fires.forEach((f, i) => (u.uFire.value[i].w = f.light.intensity * 0.5));
  u.uGlow.value.w = 0;
  if (stage.dust) stage.dust.visible = effects > 0;
  const w = stage.parts.weapon;
  if (!glow || !w) return stage.underLight.position.set(...UNDER);
  w.getWorldPosition(stage.glowAt).setY(0);
  u.uGlow.value.set(...stage.glowAt, glow.power);
  u.uGlowC.value.copy(glow.color);
  stage.underLight.position.set(...BLADE).add(stage.glowAt);
}
