/**
 * Пропорции героя: голова меньше, плечи и локти ближе к телу. Сдвигает готовые вершины тела и доспеха одинаково,
 * поэтому числа rig.js и доспехов остаются прежними, а щелей между деталями нет. Кисти на месте: в них оружие.
 */
import { clamp } from '../../core/math.js';
import { T } from '../kit/three.js';

/* На сколько меньше голова, на сколько ближе плечи; вокруг какой точки сжимается голова */
const HEAD = 0.06,
  ARMS = 0.035,
  NECK = [3.04, 0.03];

const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* Новое место точки: меняет p[i], p[i + 1], p[i + 2] */
function settle(p, i) {
  const y = p[i + 1],
    x = Math.abs(p[i]),
    head = smoothstep(2.98, 3.2, y),
    k = 1 - HEAD * head,
    arm = ARMS * smoothstep(0.28, 0.5, x) * smoothstep(1.98, 2.3, y) * (1 - head);
  p[i] = p[i] * k - Math.sign(p[i]) * arm;
  p[i + 1] = NECK[0] + (y - NECK[0]) * k;
  p[i + 2] = NECK[1] + (p[i + 2] - NECK[1]) * k;
}

/* Форма с вершинами в осях героя. Меняется на месте, вызывать один раз */
export function settleGeometry(g) {
  const a = g.attributes.position;
  for (let i = 0; i < a.array.length; i += 3) settle(a.array, i);
  a.needsUpdate = true;
  return g;
}

/* Группа из mergeByMaterial: слитые сетки меняют форму, отдельные детали переезжают целиком */
export function settleGroup(group) {
  group.updateMatrixWorld(true);
  const c = new T.Vector3();
  for (const o of group.children) {
    if (o.isMesh) settleGeometry(o.geometry);
    else {
      new T.Box3().setFromObject(o).getCenter(c);
      const p = c.toArray();
      settle(p, 0);
      o.matrix.premultiply(new T.Matrix4().makeTranslation(p[0] - c.x, p[1] - c.y, p[2] - c.z));
    }
  }
  return group;
}
