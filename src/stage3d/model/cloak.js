/**
 * Плащ: сетка со складками от плеч, подкладка, кайма и вышивка. Колышется в вершинном шейдере.
 */
import { clamp, lerp } from '../../core/math.js';
import { emblemTexture } from './cloak-emblem.js';
import { suit, wearable } from './materials.js';
import { noise } from './textures-noise.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

const bump = noise(7, 5, 12),
  hem = noise(23, 1, 5),
  ARC = 1.3;

/* Точка плаща: u от -1 до 1 поперек, v от 0 до 1 вниз. len - длина, torn - рваный край,
   drape - рельеф спины, lift - отступ наружу */
function clothPoint(u, v, { len, torn, drape }, lift, out) {
  const e = v * v * (3 - 2 * v),
    rag = torn * (hem(u * 0.5 + 0.5, 0) - 0.3) * v ** 6,
    half = lerp(0.43, 0.88, v ** 0.75),
    a = u * ARC,
    deep = lerp(0.36, 0.34, v),
    /* складки расходятся от плеч: у ворота мелкие, у подола глубокие и неровные */
    phase = u * 15 + Math.sin(u * 5.3) * 1.1 + bump(u * 0.5 + 0.5, v * 0.5) * 1.6,
    size = lerp(0.022, 0.135, Math.min(1, e * 1.25)) * (1 - 0.35 * Math.abs(u)),
    fold = (Math.cos(phase) * 0.7 + Math.cos(phase * 0.53 + 1.3) * 0.5) * size,
    r = fold + lift,
    x = (half * Math.sin(a)) / Math.sin(ARC),
    y = lerp(2.985 - Math.abs(u) ** 3 * 0.02, 2.985 - len, v) + rag - Math.sin(u * 3.1) ** 2 * 0.02 * (1 - v),
    own = -0.285 - 0.33 * v ** 1.15 + deep * (1 - Math.cos(a)),
    /* ткань лежит на выступах доспеха, складки остаются поверх */
    base = drape ? Math.min(own, drape.cloth(x, y) - 0.02 - size) : own;
  return out.set(x + Math.sin(a) * r * 0.6, y, base - Math.cos(a) * r);
}

/* Кусок плаща от (u0, v0) до (u1, v1). Нормаль берется из самой формы, поэтому каймы лежат без щелей.
   Генератор: шаг - несколько рядов сетки */
function* patch(o, [u0, v0, u1, v1], nu, nv, lift = 0) {
  const p = [],
    n = [],
    uv = [],
    ix = [],
    P = new T.Vector3(),
    A = new T.Vector3(),
    B = new T.Vector3(),
    e = 0.012;
  for (let j = 0; j <= nv; j++) {
    if (j % 8 === 7) yield;
    for (let i = 0; i <= nu; i++) {
      const s = i / nu,
        t = j / nv,
        u = lerp(u0, u1, s),
        v = lerp(v0, v1, t);
      clothPoint(u + e, v, o, lift, A).sub(clothPoint(u - e, v, o, lift, P));
      clothPoint(u, clamp(v + e, 0, 1), o, lift, B).sub(clothPoint(u, clamp(v - e, 0, 1), o, lift, P));
      A.cross(B).normalize();
      if (A.z > 0 && Math.abs(u) < 0.8) A.negate();
      n.push(A.x, A.y, A.z);
      clothPoint(u, v, o, lift, P);
      p.push(P.x, P.y, P.z);
      uv.push(1 - s, 1 - t);
      if (i < nu && j < nv) {
        const k = j * (nu + 1) + i;
        ix.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}

/* Ветер: чем ниже, тем сильнее; назад дальше, чем вперед, чтобы не задеть ноги */
export function windy(m, time) {
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.uniforms.uTime = time;
    s.vertexShader =
      'uniform float uTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          float k=clamp((2.9-position.y)/2.7,0.,1.);k*=k;
          float a=uTime*1.15-position.y*1.7+position.x*1.3,b=uTime*1.9-position.y*3.1+position.x*5.;
          transformed.z+=k*(sin(a)*.05-.045+sin(b)*.018);
          transformed.x+=k*(sin(uTime*.8+position.y*1.4)*.035+sin(b*.7)*.012);
          transformed.y+=k*sin(a)*.012;
        }`,
      );
  };
  m.customProgramCacheKey = () => 'wearable-wind';
  return m;
}

/* Валик ткани вдоль верхнего края: плащ не обрывается срезом */
function collar(o) {
  const line = Array.from({ length: 25 }, (_, i) => clothPoint(i / 12 - 1, 0, o, 0.004, new T.Vector3()));
  return new T.TubeGeometry(new T.CatmullRomCurve3(line), 72, 0.03, 8);
}

/* gear.cloak: { q, accent }. До третьего качества плащ короткий и потрепанный, дальше с каймой и вышивкой.
   trim - цвет канта доспеха, без него цвет качества. Слота нет - пустая группа */
export function* buildCloak({ cls, gear, u, uniforms, drape, trim }) {
  if (!gear.cloak) return new T.Group();
  const { q, accent } = gear.cloak,
    s = suit(q, u, accent),
    g = new T.Group(),
    o = { len: [2.0, 2.2, 2.4][q] ?? 2.74, torn: [0.55, 0.3, 0.1][q] ?? 0.02, drape },
    wind = m => windy(m, uniforms.t),
    cloth = side => {
      const m = side === T.FrontSide ? s.cloth : s.lining,
        o = { color: m.color.clone().multiplyScalar(0.62), roughness: 0.94, side };
      return wind(wearable(new T.MeshStandardMaterial(o), u, 'cloth', { repeat: 6.5, slope: 0.3 }));
    },
    body = yield* patch(o, [-1, 0, 1, 1], 96, 40);
  const front = cloth(T.FrontSide);
  addMesh(body, front, g);
  addMesh(collar(o), front, g);
  addMesh(body, cloth(T.BackSide), g);
  if (s.tier.rich < 1) return g;
  const edge = wind(s.etch.clone()),
    strip = function* (r, nu, nv) {
      addMesh(yield* patch(o, r, nu, nv, 0.007), edge, g);
    };
  if (trim) edge.color.copy(trim);
  edge.roughness = 0.5;
  yield* strip([-1, 0.945, 1, 0.985], 96, 1);
  if (s.tier.rich > 1) yield* strip([-1, 0.915, 1, 0.926], 96, 1);
  for (const k of [-1, 1]) yield* strip([k, 0.02, k * 0.965, 0.985], 1, 40);
  if (s.tier.rich > 1) {
    const m = wearable(
      new T.MeshStandardMaterial({
        color: edge.color,
        metalness: 0.85,
        roughness: 0.52,
        map: emblemTexture(cls),
        alphaTest: 0.4,
      }),
      u,
      'etch',
    );
    addMesh(yield* patch(o, [-0.36, 0.15, 0.36, 0.39], 24, 20, 0.009), wind(m), g);
  }
  return g;
}
