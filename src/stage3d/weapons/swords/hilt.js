/**
 * Рукоять меча и руны на клинке.
 */
import { goldMetal, metal } from '../../kit/materials.js';
import { color, vec3 } from '../../kit/math.js';
import { runes } from '../../kit/rune-textures.js';
import { addMesh } from '../../kit/shapes.js';
import { grit } from '../../kit/textures.js';
import { T } from '../../kit/three.js';

/* Рукоять меча: проволока, кольца, навершие. Возвращает металл гарды */
export function addHilt(g, c, o = {}) {
  const grip = addMesh(
      new T.CylinderGeometry(0.05, 0.06, 0.44, 14),
      metal(o.grip || '#3a1a12', 0.1, 0.6, { bumpMap: grit, bumpScale: 0.01 }),
      g,
      [0, -0.02, 0],
    ),
    G = o.metal || goldMetal();
  const h = [];
  for (let i = 0; i <= 80; i++)
    h.push(vec3(Math.cos(i * 0.5) * 0.06, -0.23 + i * 0.0054, Math.sin(i * 0.5) * 0.06));
  addMesh(new T.TubeGeometry(new T.CatmullRomCurve3(h), 130, 0.009, 5), G, g);
  addMesh(new T.TorusGeometry(0.062, 0.02, 8, 24), G, g, [0, -0.25, 0]).rotation.x = Math.PI / 2;
  addMesh(new T.TorusGeometry(0.07, 0.022, 8, 24), G, g, [0, 0.2, 0]).rotation.x = Math.PI / 2;
  return G;
}

/* Полоса рун с двух сторон клинка */
export const addRunes = (g, c, x, y, w, h, z) => {
  for (const s of [1, -1]) {
    const m = addMesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: runes,
        color: color(c).multiplyScalar(2.2),
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
      g,
      [x, y, s * z],
    );
    if (s < 0) m.rotation.y = Math.PI;
  }
};
