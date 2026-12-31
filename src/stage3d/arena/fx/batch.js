/**
 * Пакет одинаковых форм: все экземпляры рисуются одним вызовом, память выделяется один раз.
 */
import { T } from '../../kit/three.js';

/* geometry - форма, max - сколько экземпляров, names - имена полей шейдера, по 4 числа каждое */
export function makeBatch(geometry, material, max, names, order) {
  const stride = names.length * 4,
    data = new Float32Array(max * stride),
    buffer = new T.InstancedInterleavedBuffer(data, stride, 1),
    g = new T.InstancedBufferGeometry();
  buffer.setUsage(T.DynamicDrawUsage);
  g.index = geometry.index;
  for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]);
  names.forEach((n, i) => g.setAttribute(n, new T.InterleavedBufferAttribute(buffer, 4, i * 4)));
  g.instanceCount = 0;
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  let n = 0;
  return {
    mesh,
    data,
    count: () => n,
    begin() {
      n = 0;
    },
    /* Смещение следующего экземпляра в data. Пакет полон - перезаписывается последний */
    next: () => (n < max ? n++ : max - 1) * stride,
    end() {
      mesh.visible = n > 0;
      g.instanceCount = n;
      if (!n) return;
      buffer.updateRange.count = n * stride;
      buffer.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      g.dispose();
      material.dispose();
    },
  };
}

/* Складывание цвета с учетом непрозрачности: при нулевой альфе эффект светит, при единице закрывает фон */
export const LAYERED = {
  transparent: true,
  blending: T.CustomBlending,
  blendEquation: T.AddEquation,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  toneMapped: false,
};
