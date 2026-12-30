/**
 * Затенение в щелях: сколько неба видит каждая точка героя. Считается один раз при сборке и хранится в вершинах.
 * Героя снимаем картами глубины с 24 сторон на один холст и сравниваем с ними каждую вершину.
 */
import { T } from '../kit/three.js';

const TILE = 256,
  COLS = 6,
  ROWS = 4,
  RADIUS = 2.45,
  BIAS = 0.035,
  CENTER = [0, 1.95, 0],
  CHUNK = 500;

/* Стороны взгляда по золотой спирали: сверху света больше, снизу меньше */
const DIRECTIONS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const y = 1 - (i + 0.5) * (1.62 / (COLS * ROWS)),
    a = i * 2.399963,
    r = Math.sqrt(1 - y * y);
  return [Math.cos(a) * r, y, Math.sin(a) * r, 0.55 + 0.45 * y];
});

const depthMaterial = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `
    void main() {
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;
    }
  `,
  fragmentShader: `
    void main() {
      float d=gl_FragCoord.z*255.;
      gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);
    }
  `,
});

/* Снять глубину со всех сторон: байты холста и матрицы камер */
function shoot(renderer, hero) {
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
    return new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements.slice();
  });
  const data = readFilm(renderer, film);
  renderer.setRenderTarget(old);
  renderer.setClearColor(clear, alpha);
  scene.remove(hero);
  return data.then(bytes => (film.dispose(), { data: bytes, views }));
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

const rest = () => new Promise(r => setTimeout(r, 4));

/* Доля закрытого неба в атрибут dark: 0 - открыто, 1 - глухая щель. Каждые CHUNK вершин отдает управление */
function* shadeMesh(mesh, { data, views }) {
  const g = mesh.geometry,
    p = new T.Vector3(),
    n = new T.Vector3(),
    nm = new T.Matrix3().getNormalMatrix(mesh.matrixWorld),
    count = g.attributes.position.count,
    dark = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (i % CHUNK === CHUNK - 1) yield;
    p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(mesh.matrixWorld);
    n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize();
    p.addScaledVector(n, 0.012);
    dark[i] = 1 - openSky(p.x, p.y, p.z, n.x, n.y, n.z, data, views);
  }
  g.setAttribute('dark', new T.BufferAttribute(dark, 1));
}

/* Какая доля неба видна из точки с нормалью n */
function openSky(px, py, pz, nx, ny, nz, data, views) {
  let open = 0,
    all = 1e-4;
  for (let k = 0; k < views.length; k++) {
    const d = DIRECTIONS[k],
      c = (nx * d[0] + ny * d[1] + nz * d[2]) * d[3];
    if (c <= 0.02) continue;
    all += c;
    const m = views[k],
      x = ((m[0] * px + m[4] * py + m[8] * pz + m[12]) * 0.5 + 0.5) * TILE,
      y = ((m[1] * px + m[5] * py + m[9] * pz + m[13]) * 0.5 + 0.5) * TILE;
    if (x < 0 || y < 0 || x >= TILE || y >= TILE) {
      open += c;
      continue;
    }
    const o = ((((k / COLS) | 0) * TILE + (y | 0)) * TILE * COLS + (k % COLS) * TILE + (x | 0)) * 4,
      z = (m[2] * px + m[6] * py + m[10] * pz + m[14]) * 0.5 + 0.5;
    if ((data[o] + data[o + 1] / 255) / 255 > z - BIAS / (RADIUS * 2)) open += c;
  }
  return open / all;
}

/* Затенить всего героя порциями по 10 мс между кадрами. gone() - герой больше не нужен, работу можно бросить */
export async function bakeShade(renderer, hero, gone) {
  const shot = await shoot(renderer, hero),
    list = [];
  hero.updateMatrixWorld(true);
  hero.traverse(o => {
    if (o.isMesh && !o.isInstancedMesh && !o.material.transparent && o.geometry.attributes.normal) list.push(o);
  });
  let t = performance.now();
  for (const o of list)
    for (const _ of shadeMesh(o, shot)) {
      if (performance.now() - t < 10) continue;
      if (gone?.()) return;
      await rest();
      t = performance.now();
    }
}
