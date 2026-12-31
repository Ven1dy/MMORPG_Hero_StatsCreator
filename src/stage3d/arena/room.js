/**
 * Галерея арены: длинный зал с колоннами вдоль линии боя, витраж, знамена, жаровни, пол с рунными кругами.
 */
import { addArenaFloor } from './floor.js';
import { addArenaLights } from './lights.js';
import { addFog } from '../hall/air.js';
import { addBanners } from '../hall/banners.js';
import { addBraziers } from '../hall/braziers.js';
import { columnGeometry } from '../hall/columns.js';
import { stoneMaterial, trimMaterial } from '../hall/materials.js';
import { addRays } from '../hall/rays.js';
import { lancetTexture } from '../hall/window-textures.js';
import { addWindows } from '../hall/windows.js';
import { metal } from '../kit/materials.js';
import { vec3 } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { applyQuality, paintHall } from '../paint.js';
import { skipShadow } from '../render/shadow.js';

/* Шаг колонн вдоль зала и места: в середине пролет с витражом */
const BAY = 7.5,
  ROW = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(k => k * BAY),
  PLACES = [-5.6, -11.5].flatMap(z => ROW.map(x => [x, z]));

/* Цвет зала один для всех пар бойцов */
const LOOK = { color: '#ffb45a', q: 6 };

/* Часть зала в своей группе: ее можно сдвинуть, stage для нее - тот же, но hall другой */
function wing(stage, add, x, z) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  stage.hall.add(g);
  add(Object.create(stage, { hall: { value: g } }));
  return g;
}

/* Одна форма на всех местах, y - высота */
function repeat(stage, geometry, material, y, places = PLACES) {
  const m = new T.InstancedMesh(geometry, material, places.length),
    o = new T.Object3D();
  places.forEach(([x, z], i) => {
    o.position.set(x, y, z);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.frustumCulled = false;
  stage.hall.add(m);
}

function addColonnade(stage) {
  const ring = (r, w) => new T.TorusGeometry(r, w, 8, 36).rotateX(Math.PI / 2),
    base = lathe([[0, 0], [0.95, 0], [0.95, 0.22], [0.82, 0.3], [0.86, 0.4], [0.72, 0.52], [0.66, 0.6]]),
    cap = lathe([[0.58, 0], [0.66, 0.05], [0.62, 0.12], [0.66, 0.26], [0.8, 0.44], [0.74, 0.5], [0.9, 0.62], [0.94, 0.82], [0, 0.82]]);
  repeat(stage, columnGeometry(), stoneMaterial, 3.6);
  repeat(stage, base, stoneMaterial, 0);
  repeat(stage, cap, metal('#7d5a2c', 0.95, 0.5, { envMapIntensity: 0.55 }), 6.6);
  repeat(stage, ring(0.66, 0.05), trimMaterial, 0.62);
  repeat(stage, ring(0.6, 0.045), trimMaterial, 6.4);
  /* Стрельчатые арки от колонны к колонне вдоль зала */
  const half = s =>
      new T.QuadraticBezierCurve3(vec3(s * BAY / 2, 0), vec3(s * BAY * 0.46, 2.4), vec3(0, 3.1)),
    middles = PLACES.filter(([x]) => x < ROW[ROW.length - 1]).map(([x, z]) => [x + BAY / 2, z]);
  for (const s of [1, -1]) {
    repeat(stage, new T.TubeGeometry(half(s), 24, 0.3, 8), stoneMaterial, 7.4, middles);
    repeat(stage, new T.TubeGeometry(half(s), 24, 0.06, 6), trimMaterial, 7.1, middles.map(([x, z]) => [x, z + 0.26]));
  }
}

/* Узкие окна в боковых пролетах, в среднем уже стоит витраж */
function addSideWindows(stage) {
  const map = lancetTexture(),
    glass = new T.MeshBasicMaterial({ map, fog: false, blending: T.AdditiveBlending, transparent: true });
  stage.tints.push(c => glass.color.copy(c).lerp(new T.Color('#fff'), 0.1).multiplyScalar(0.35));
  for (const x of [15, 18, 22, 25]) for (const s of [1, -1]) addMesh(new T.PlaneGeometry(1.5, 6.4), glass, stage.hall, [s * x, 4.9, -17.3]);
}

/* Развести пару, построенную вокруг середины, на dx в стороны */
const spreadPair = (g, dx) => g.children.forEach(o => (o.position.x += Math.sign(o.position.x) * dx));

export function addRoom(stage) {
  stage.scene.fog = new T.Fog('#04090c', 20, 50);
  stage.scene.add(stage.hall);
  addArenaFloor(stage);
  addColonnade(stage);
  const back = wing(stage, s => (addWindows(s), addRays(s)), 0, 0);
  back.position.y = 0.5;
  addSideWindows(stage);
  spreadPair(wing(stage, addBanners, 0, 0.1), 3.95);
  spreadPair(wing(stage, addBanners, 0, 0.1), 11.45);
  /* Настоящий свет дают две средние жаровни, у дальних остается только огонь */
  for (const x of [-15, 0, 15]) {
    const g = wing(stage, addBraziers, x, -2.1);
    g.position.y = 0.5;
    if (x) g.traverse(o => o.isPointLight && (o.visible = false));
  }
  wing(stage, addFog, 0, 1).scale.set(2.4, 1, 1);
  skipShadow(stage.hall);
  addArenaLights(stage);
  addMotes(stage.uniforms, stage.scene, {
    n: 220,
    c: '#ffd9a0',
    size: 0.045,
    at: () => [(Math.random() - 0.5) * 40, Math.random() * 4.5, (Math.random() - 0.6) * 7],
    rise: [0.2, 1.3, 0.1],
    speed: 0.08,
    op: 0.55,
  });
  paintHall(stage, LOOK);
  applyQuality(stage, LOOK);
}
