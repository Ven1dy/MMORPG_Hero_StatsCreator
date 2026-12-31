/**
 * Общее для духов: светящееся тело из стихии, глаза, орбитальные кольца, движение.
 */
import { glowing } from '../kit/materials.js';
import { color } from '../kit/math.js';
import { keepApart, mergeByMaterial } from '../model/merge.js';
import { setLayer } from '../kit/dispose.js';
import { T, TAU, addMesh } from './parts.js';
import { jewel } from './relic-gems.js';
import { mix, paint } from './relic-parts.js';

/* Набор духа: цвет стихии, время для шейдера, яркость от качества */
export const essence = (k, c) => ({ c: color(c), t: { value: 0 }, power: 0.75 + k.glow * 0.16 });

/* Тело духа: вершины задают цвет, край силуэта светится, языки качаются. flat - видны грани, sway - размах,
   up - знак высоты, в сторону которой качание растет */
export function spiritMaterial(e, { glow = 0.5, rim = 0.9, edge = null, sway = 0, up = 1, flat = false, rough = 0.4 } = {}) {
  const m = new T.MeshStandardMaterial({ color: '#8a8a8a', roughness: rough, metalness: 0.1, vertexColors: true, flatShading: flat, side: T.DoubleSide, envMapIntensity: flat ? 1.3 : 0.6 }),
    u = { sT: e.t, sGlow: { value: glow * e.power }, sRim: { value: color(edge ?? e.c).clone().multiplyScalar(rim * e.power) }, sSway: { value: sway }, sUp: { value: up } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float sT,sSway,sUp;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float sH=max(0.,position.y*sUp+.15);
      transformed.x+=sin(sT*3.1-position.y*sUp*4.+position.z*2.)*sSway*sH*sH;
      transformed.z+=sin(sT*2.3-position.y*sUp*3.+position.x*3.)*sSway*.6*sH*sH;`,
    );
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sGlow; uniform vec3 sRim;').replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float sEdge=1.-abs(dot(normal,normalize(vViewPosition)));
      totalEmissiveRadiance+=vColor*sGlow+sRim*pow(sEdge,2.4)*min(1.,dot(vColor,vec3(6.)));`,
    ).replace(
      '#include <output_fragment>',
      `// черные места лица не ловят блики
      outgoingLight*=mix(.05,1.,min(1.,dot(vColor,vec3(8.))));
      #include <output_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'spirit';
  return m;
}

/* Переход по списку цветов: t от 0 до 1 -> [r, g, b] */
export const ramp = list => {
  const q = list.map(c => color(c));
  return t => {
    const x = Math.max(0, Math.min(0.9999, t)) * (q.length - 1),
      i = Math.floor(x);
    return ['r', 'g', 'b'].map(d => mix(q[i][d], q[i + 1][d], x - i));
  };
};

/* Залить форму одним цветом: темные места лица остаются в общей сетке тела */
export const dyed = (g, c) => {
  const { r, g: v, b } = color(c);
  return paint(g, () => [r, v, b]);
};

/* Часть, которая движется отдельно: внутри по сетке на материал */
export function moving(build) {
  const draft = new T.Group(),
    o = keepApart(new T.Group());
  build(draft);
  o.add(...mergeByMaterial(draft).children);
  return o;
}

/* Глаза: темная глазница-миндалина и огонек в ней. Внешний угол выше внутреннего */
export function spiritEyes(to, body, e, { x, y, z, w = 0.12, h = 0.08, slant = 0.4, turn = 0.3, k = 1.35, white = 0.35, night = '#080302', small = 0.62, tone = e.c }) {
  const m = glowing(color(tone).lerp(color('#ffffff'), white), k * (0.7 + e.power * 0.2));
  for (const s of [1, -1]) {
    const o = new T.Group();
    o.position.set(s * x, y, z);
    o.rotation.set(0, s * turn, s * slant, 'YXZ');
    addMesh(dyed(new T.SphereGeometry(1, 12, 7), night), body, o).scale.set(w, h, 0.05);
    addMesh(new T.SphereGeometry(1, 10, 6), m, o, [0, 0, 0.022]).scale.set(w * small, h * small, 0.04);
    to.add(o);
  }
}

/* Собрать духа: build складывает тело, rings - наклон и радиус колец, moving - что крутится отдельно */
export function spirit(g, k, e, build, { rings = [[0.86, -1.22, 0.2], [1.0, -1.3, -0.24]], y = 0, moves = [] } = {}) {
  const root = new T.Group(),
    draft = new T.Group(),
    turning = [];
  build(draft);
  // кольца-оправа: со ступени 1, на высоких второе и камни крупнее
  if (k.g) {
    const o = moving(own => rings.slice(0, k.g > 2 ? 2 : 1).forEach(([r, tilt, roll]) => {
      const a = new T.Group();
      a.rotation.set(tilt, 0, roll, 'ZXY');
      a.position.y = y;
      addMesh(new T.TorusGeometry(r, 0.022 + k.g * 0.003, 4, 34), k.trim, a);
      const n = 2 + Math.min(3, k.g);
      for (let i = 0; i < n; i++) {
        const b = (i / n) * TAU,
          q = new T.Group();
        q.position.set(Math.cos(b) * r, Math.sin(b) * r, 0);
        q.rotation.z = b;
        jewel(q, k, 0.05 + k.g * 0.006, [0, 0, 0], Math.PI / 2, { sides: 6, round: 8 });
        a.add(q);
      }
      own.add(a);
    }));
    draft.add(o);
    turning.push(t => (o.rotation.y = Math.sin(t * 0.5) * 0.35));
  }
  root.add(setLayer(mergeByMaterial(draft), 0));
  g.add(root);
  g.userData.tick = [
    t => {
      e.t.value = t;
      root.position.y = Math.sin(t * 1.7) * 0.045;
      root.rotation.z = Math.sin(t * 1.1) * 0.04;
      root.rotation.y = Math.sin(t * 0.8) * 0.12;
    },
    ...turning,
    ...moves,
  ];
}
