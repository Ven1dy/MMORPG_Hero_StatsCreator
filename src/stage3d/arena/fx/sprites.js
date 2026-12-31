/**
 * Плоские эффекты: к камере, вдоль отрезка и на полу. Все одним вызовом рисования.
 */
import { T } from '../../kit/three.js';
import { LAYERED, makeBatch } from './batch.js';
import { SHAPE } from './shapes.js';
import { SPRITE_FRAGMENT, SPRITE_VERTEX } from './sprite-shader.js';

const MAX = 900;

/* Спокойный режим: крупные вспышки и блики к камере слабее, мелкие искры прежние */
const CALM = { [SHAPE.glow]: 0.45, [SHAPE.flare]: 0.3 },
  LARGE = 1;

/* time - величина шейдера с временем боя */
export function makeSprites(time) {
  const batch = makeBatch(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      ...LAYERED,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { time },
      vertexShader: SPRITE_VERTEX,
      fragmentShader: SPRITE_FRAGMENT,
    }),
    MAX,
    ['a', 'b', 'c', 'd', 'e'],
    12,
  );
  const { data } = batch;
  let calm = false;
  const put = (shape, x, y, z, w, h, c, light, p, cover, turn, pull, ex, ey, ez, mode) => {
    if (light <= 0.004 && cover <= 0.004) return;
    const o = batch.next();
    data[o] = x;
    data[o + 1] = y;
    data[o + 2] = z;
    data[o + 3] = shape;
    data[o + 4] = turn;
    data[o + 5] = pull;
    data[o + 8] = w;
    data[o + 9] = h;
    data[o + 10] = p;
    data[o + 11] = cover;
    data[o + 12] = c.r;
    data[o + 13] = c.g;
    data[o + 14] = c.b;
    data[o + 15] = light;
    data[o + 16] = ex;
    data[o + 17] = ey;
    data[o + 18] = ez;
    data[o + 19] = mode;
  };
  return {
    ...batch,
    setCalm(on) {
      calm = on;
    },
    /* К камере. light - яркость, p - параметр формы, cover - непрозрачность, turn - поворот, pull - сдвиг к камере */
    face: (shape, x, y, z, w, h, c, light, p = 0, cover = 0, turn = 0, pull = 0.3) =>
      put(shape, x, y, z, w, h, c, calm && w > LARGE ? light * (CALM[shape] ?? 1) : light, p, cover, turn, pull, 0, 0, 0, 0),
    /* Вдоль отрезка от первой точки ко второй, голова у второй */
    line: (shape, x0, y0, z0, x1, y1, z1, width, c, light, p = 0, pull = 0.3) =>
      put(shape, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 1, width, c, light, p, 0, 0, pull, x1 - x0, y1 - y0, z1 - z0, 1),
    /* На полу, r - радиус */
    floor: (shape, x, y, z, r, c, light, p = 0, cover = 0, turn = 0) =>
      put(shape, x, y, z, r * 2, r * 2, c, light, p, cover, turn, 0, 0, 0, 0, 2),
  };
}
