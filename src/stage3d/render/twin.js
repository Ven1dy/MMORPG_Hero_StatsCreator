/**
 * Копия материала для сборки шейдера и признак вида шейдера у детали.
 */

/* Копия материала с теми же вставками в шейдер. Величины у копии общие: холсты в них three не копирует */
export function twin(m) {
  const u = m.uniforms;
  if (u) m.uniforms = {};
  const c = m.clone();
  if (u) m.uniforms = c.uniforms = u;
  c.onBeforeCompile = m.onBeforeCompile;
  c.customProgramCacheKey = m.customProgramCacheKey;
  c.defines = m.defines;
  return c;
}

/* У одного материала свой шейдер для копий, для деталей со скелетом и для цвета вершин с прозрачностью */
export const variant = x =>
  (x.isInstancedMesh ? (x.instanceColor ? 'c' : 'i') : '') +
  (x.isSkinnedMesh ? 's' : '') +
  (x.geometry?.attributes.color?.itemSize === 4 ? 'a' : '');
