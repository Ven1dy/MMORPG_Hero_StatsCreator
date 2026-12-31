/**
 * Снимки глубины героя с 24 сторон на один холст: по ним shade.js считает затенение щелей.
 */
import { depthMaterial } from './shade-depth.js';
import { T } from '../kit/three.js';

/* Сторона одного снимка в точках, снимков в строке холста и строк */
export const TILE = 256,
  COLS = 6;

const ROWS = 4,
  RADIUS = 2.45,
  BIAS = 0.035,
  CENTER = [0, 1.95, 0];

/* Стороны взгляда по золотой спирали: сверху света больше, снизу меньше */
const DIRECTIONS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const y = 1 - (i + 0.5) * (1.62 / (COLS * ROWS)),
    a = i * 2.399963,
    r = Math.sqrt(1 - y * y);
  return [Math.cos(a) * r, y, Math.sin(a) * r, 0.55 + 0.45 * y];
});

/* Чисел на одну сторону в списке views */
export const VIEW = 17;

/* Числа стороны i подряд: взгляд с весом света, строки x, y и z матрицы в точках снимка, угол снимка на холсте */
function viewRow(i, m) {
  const [x, y, z, light] = DIRECTIONS[i],
    row = (j, k, add) => [m[j] * k, m[j + 4] * k, m[j + 8] * k, m[j + 12] * k + add];
  return [
    x * light,
    y * light,
    z * light,
    ...row(0, TILE / 2, TILE / 2),
    ...row(1, TILE / 2, TILE / 2),
    ...row(2, 0.5, 0.5 - BIAS / (RADIUS * 2)),
    (i % COLS) * TILE,
    ((i / COLS) | 0) * TILE,
  ];
}

/* Снять глубину со всех сторон: байты холста и числа сторон из viewRow */
export function shoot(renderer, hero) {
  const film = new T.WebGLRenderTarget(TILE * COLS, TILE * ROWS, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-RADIUS, RADIUS, RADIUS, -RADIUS, 0, RADIUS * 2),
    old = renderer.getRenderTarget(),
    clear = renderer.getClearColor(new T.Color()),
    alpha = renderer.getClearAlpha();
  scene.add(hero);
  scene.overrideMaterial = depthMaterial;
  camera.layers.enable(1);
  renderer.setClearColor('#fff', 1);
  const views = DIRECTIONS.map(([x, y, z], i) => {
    film.viewport.set((i % COLS) * TILE, Math.floor(i / COLS) * TILE, TILE, TILE);
    film.scissor.copy(film.viewport);
    film.scissorTest = true;
    camera.position.set(CENTER[0] + x * RADIUS, CENTER[1] + y * RADIUS, CENTER[2] + z * RADIUS);
    camera.up.set(0, Math.abs(y) > 0.9 ? 0 : 1, Math.abs(y) > 0.9 ? 1 : 0);
    camera.lookAt(...CENTER);
    camera.updateMatrixWorld();
    renderer.setRenderTarget(film);
    renderer.clear();
    renderer.render(scene, camera);
    return viewRow(i, new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements);
  });
  const data = readFilm(renderer, film);
  renderer.setRenderTarget(old);
  renderer.setClearColor(clear, alpha);
  scene.remove(hero);
  return data.then(bytes => (film.dispose(), { data: bytes, views: Float64Array.from(views.flat()) }));
}

/* Прочитать холст, не останавливая кадры: видеокарта копирует его в свой буфер и сообщает о готовности */
async function readFilm(renderer, film) {
  const gl = renderer.getContext(),
    data = new Uint8Array(film.width * film.height * 4),
    buffer = gl.createBuffer(),
    bound = f => {
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
      f();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    };
  renderer.setRenderTarget(film);
  bound(() => {
    gl.bufferData(gl.PIXEL_PACK_BUFFER, data.length, gl.STREAM_READ);
    gl.readPixels(0, 0, film.width, film.height, gl.RGBA, gl.UNSIGNED_BYTE, 0);
  });
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  for (let i = 0; i < 400 && gl.clientWaitSync(mark, 0, 0) === gl.TIMEOUT_EXPIRED; i++) await rest();
  gl.deleteSync(mark);
  bound(() => gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, data));
  gl.deleteBuffer(buffer);
  return data;
}

/* Дать браузеру нарисовать кадр */
export const rest = () => new Promise(r => setTimeout(r, 4));
