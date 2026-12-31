/**
 * Все поля сцены. Объект stage передается первым параметром в функции сцены.
 */
import { graphics } from '../core/graphics.js';
import { reducedMotion } from '../core/motion.js';
import { color } from './kit/math.js';
import { T } from './kit/three.js';
import { makePace } from './render/pace.js';
import { makePost, makeQuad } from './render/post.js';

/* Части, без которых сцена уже открывается, в порядке появления */
export const LATE = ['wings', 'pet', 'mount', 'spirit'];

/* Все поля сцены */
export function makeStage(canvas, box, renderer) {
  const uniforms = { t: { value: 0 }, px: { value: 900 } };
  return {
    canvas,
    box,
    host: canvas.parentElement,
    calm: reducedMotion,
    renderer,
    scene: new T.Scene(),
    camera: new T.PerspectiveCamera(28, 1, 0.5, 90),
    pmrem: new T.PMREMGenerator(renderer),
    /* uniforms: время и масштаб точек; ticks - функции f(время) на каждый кадр; tints - функции f(цвет класса) */
    uniforms,
    ticks: new Set(),
    time: 20,
    tints: [],
    /* root - герой со всеми частями, hall - зал */
    root: new T.Group(),
    hall: new T.Group(),
    parts: {},
    /* номер последней замены каждой части: опоздавшая замена отбрасывается */
    partTokens: {},
    /* из какого описания собрана каждая часть; partCls - под чьи руки сделаны оружие и щит */
    partKeys: {},
    partCls: '',
    /* крылья, дух и звери ждут открытия сцены: late - кто еще ждет, made - уже построенные; photo - сцена только
       для снимков, ждать нечего */
    late: new Set(LATE),
    made: {},
    photo: false,
    /* свет и вспышка */
    rimLights: [0, 1].map(() => new T.PointLight('#fff', 2.6, 9, 1.5)),
    underLight: new T.PointLight('#fff', 1.1, 5, 1.6),
    environment: null,
    glowStrength: 1,
    burst: { b: { value: 9 }, k: { value: 1 }, c: { value: color('#fff') }, px: uniforms.px },
    flash: new T.Mesh(
      new T.RingGeometry(0.86, 1, 96),
      new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    ),
    /* что показано: look - набор, figure - герой, leaving - прошлый герой, пока растворяется */
    look: null,
    loadToken: 0,
    /* сколько моделей героя собирается: снимки ждут, пока не станет 0 */
    building: 0,
    /* figureCls - класс модели на сцене; failed - модель собрать не вышло; shadow - тень ключевого света */
    figure: null,
    figureCls: '',
    failed: false,
    shadow: null,
    /* turn - номер кадра: фон и тени обновляются по очереди; fresh - в этом кадре обновить все */
    turn: 0,
    fresh: true,
    /* fires - жаровни { light, base, at }; floorLight - величины слоя пола, floorMaps - его карты теней; stillAt - сдвиг
       камеры, для которого нарисован зал; weaponGlow - свечение оружия { color, power }, glowAt - место под ним */
    fires: [],
    floorLight: null,
    floorMaps: null,
    stillAt: null,
    weaponGlow: null,
    glowAt: new T.Vector3(),
    /* цвет лампы под героем без светящегося оружия */ soft: null,
    leaving: null,
    reveal: 9,
    quad: makeQuad(),
    post: makePost(uniforms),
    width: 0,
    height: 0,
    distance: 15,
    /* detail - ступень четкости из size.js; pace - счет времени кадров */
    detail: graphics().best,
    pace: makePace(),
    visible: true,
    /* open - шейдеры готовы, кадры рисуются */
    open: false,
    paused: false,
    dead: false,
    last: 0,
    raf: 0,
    queued: false,
    queue: Promise.resolve(),
    /* мышь и поворот */
    drag: null,
    yaw: 0,
    yawSpeed: 0,
    /* модель поворачивают обратно лицом */
    homing: false,
    mouseX: 0,
    mouseY: 0,
    shiftX: 0,
    shiftY: 0,
  };
}
