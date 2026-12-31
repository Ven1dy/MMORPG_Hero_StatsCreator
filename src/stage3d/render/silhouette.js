/**
 * Тени на полу. Пол плоский, поэтому карта глубины не нужна: хватает силуэта героя со стороны света.
 * Силуэтов три, они лежат рядом в одной картинке: свет витража и две жаровни. Отдельно хранится карта касаний:
 * как близко к полу висит каждая деталь.
 */
import { T } from '../kit/three.js';
import { CASTER } from './layers.js';

/* Точек на силуэт по ступеням эффектов. На нулевой тень на полу - только касания */
const SIZE = [0, 384, 512];

/* Откуда падает свет витража: сзади слева, тень ложится вперед и вправо от героя */
const SUN = [-0.62, 1, -0.72];

/* Половина стороны карты касаний и высота, до которой деталь затемняет пол */
const REACH = 3.6,
  LOW = 0.6;

const VERTEX = `
  varying float h;
  void main() {
    vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
    #endif
    p=modelMatrix*p;
    h=p.y;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`;

/* В холст попадает наибольшее из нарисованного: глубина не нужна */
const maxed = fragmentShader =>
  new T.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: `varying float h; void main() { ${fragmentShader} }`,
    side: T.DoubleSide,
    depthTest: false,
    depthWrite: false,
    blending: T.CustomBlending,
    blendEquation: T.MaxEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
  });

/* r - силуэт, g - высота самой нижней детали: от нее зависит размытость края */
const outline = maxed('gl_FragColor=vec4(1.,clamp(1.-h/5.,0.,1.),0.,1.);');

/* r - вплотную к полу, g - невысоко над ним */
const touch = maxed(`float a=clamp(1.-h/.09,0.,1.),b=clamp(1.-h/${LOW},0.,1.); gl_FragColor=vec4(a,b*b,0.,1.);`);

export const SHADOW_MATERIALS = [outline, touch];

/* Виды деталей, у каждого свой текст шейдера: обычная, копии, копии со своим цветом */
class ColoredMesh extends T.InstancedMesh {
  constructor(geometry, material) {
    super(geometry, material, 1);
    this.setColorAt(0, new T.Color());
  }
}
export const SHADOW_KINDS = [T.Mesh, T.InstancedMesh, ColoredMesh];

const mapTarget = (w, h) =>
  new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });

/* Перевод из координат -1..1 в доли картинки */
const HALF = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1);

const project = (camera, to) => to.copy(HALF).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);

function makeMaps() {
  const sun = new T.OrthographicCamera(-4, 4, 4, -4, 1, 24),
    down = new T.OrthographicCamera(-REACH, REACH, REACH, -REACH, 0.01, 1);
  sun.position.set(...SUN).multiplyScalar(10);
  sun.position.y += 1.9;
  sun.lookAt(0, 1.9, 0);
  down.position.y = LOW + 0.01;
  down.rotation.x = -Math.PI / 2;
  const fires = [0, 1].map(() => new T.PerspectiveCamera(84, 1, 0.3, 14)),
    all = [sun, down, ...fires];
  all.forEach(c => (c.layers.set(CASTER), c.updateMatrixWorld()));
  return {
    outlines: mapTarget(4, 4),
    contact: mapTarget(512, 512),
    lights: [sun, ...fires],
    down,
    size: 0,
    next: 0,
    /* уверенность в карте касаний: false - ее пора снять заново */ grounded: false,
    /* поворот героя на карте касаний */ yaw: 0,
    /* мир -> доли картинки: силуэты и касания */
    matrices: [sun, ...fires].map(c => project(c, new T.Matrix4())),
    base: project(down, new T.Matrix4()),
    contactMatrix: new T.Matrix4(),
    turn: new T.Matrix4(),
  };
}

function shoot(stage, target, camera, material) {
  const { renderer: r, scene } = stage,
    sort = r.sortObjects;
  r.setRenderTarget(target);
  r.setClearColor('#000', 0);
  r.clear();
  scene.overrideMaterial = material;
  r.sortObjects = false;
  r.render(scene, camera);
  r.sortObjects = sort;
  scene.overrideMaterial = null;
  r.setClearColor('#020608', 1);
}

/* Силуэт номер i. Жаровни стоят на месте, но их список появляется вместе с залом, поэтому камера ставится здесь */
function shootOutline(stage, m, i) {
  const { outlines: t, lights, size, matrices } = m,
    c = lights[i];
  if (i) {
    c.position.copy(stage.fires[i - 1].at);
    c.lookAt(0, 0.35, 0.5);
    c.updateMatrixWorld();
    project(c, matrices[i]);
  }
  for (const box of [t.viewport, t.scissor]) box.set(i * size, 0, size, size);
  t.scissorTest = true;
  shoot(stage, t, c, outline);
}

const isGrowing = stage => Object.values(stage.parts).some(p => p?.userData.grow);

/* Обновить карты. all - все сразу, due - подошла очередь силуэта. Силуэты снимаются по одному: сначала витраж */
export function drawFloorMaps(stage, effects, all, due) {
  const m = (stage.floorMaps ??= makeMaps()),
    size = SIZE[effects];
  if (!stage.figure || !stage.root.visible) return;
  if (all || (!m.grounded && due)) {
    shoot(stage, m.contact, m.down, touch);
    m.yaw = stage.root.rotation.y;
    m.grounded = !isGrowing(stage);
  }
  m.contactMatrix.copy(m.base).multiply(m.turn.makeRotationY(m.yaw - stage.root.rotation.y));
  if (!size) return;
  if (m.size !== size) {
    m.size = size;
    m.outlines.setSize(size * 3, size);
    all = true;
  }
  const count = effects > 1 ? 3 : 1;
  if (all) for (let i = 0; i < count; i++) shootOutline(stage, m, i);
  else if (due) shootOutline(stage, m, m.next++ % count);
}

/* Состав деталей у пола изменился */
export const touchFloor = stage => stage.floorMaps && (stage.floorMaps.grounded = false);
