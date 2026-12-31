/**
 * Круглый помост единичного радиуса и мягкое затемнение под моделью. Размер под модель задает fit.js.
 */
import { glowing, goldMetal, metal } from '../kit/materials.js';
import { color } from '../kit/math.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { marble } from '../kit/textures.js';
import { T } from '../kit/three.js';

const SIDE = [
  [0.0, -0.2], [1.1, -0.2], [1.1, -0.14], [1.06, -0.12], [1.02, -0.07], [1.02, -0.03], [1, -0.01], [0.985, 0], [0.94, 0],
];

/* Темнее в середине, к краю сходит на нет */
const shadeMaterial = () =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { k: { value: 0.7 } },
    vertexShader: `
  varying vec2 v;
  void main() {
    v=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,
    fragmentShader: `
  uniform float k;
  varying vec2 v;
  void main() {
    float d=clamp(1.-length(v),0.,1.);
    gl_FragColor=vec4(0.,0.,0.,k*d*d*(3.-2.*d));
  }
`,
  });

/* { group, ring - светящееся кольцо, shade - затемнение } */
export function addPodium(to) {
  /* мрамор общий с залом и темный, здесь он осветлен: на черном тень модели не видна */
  const group = new T.Group(),
    top = addMesh(new T.CircleGeometry(0.945, 72), metal(color('#e6e2d8').multiplyScalar(5.5), 0.1, 0.42, { map: marble, envMapIntensity: 0.5 }), group),
    body = addMesh(
      new T.LatheGeometry(SIDE.map(p => new T.Vector2(...p)), 72),
      metal('#1a2226', 0.6, 0.42, { envMapIntensity: 0.8 }),
      group,
    ),
    band = addMesh(lathe([[1.022, -0.062], [1.036, -0.05], [1.022, -0.038]]), goldMetal(0.8), group),
    ring = addMesh(new T.RingGeometry(0.885, 0.895, 96), glowing('#fff', 1), group, [0, 0.0016, 0]),
    shade = addMesh(new T.PlaneGeometry(2, 2), shadeMaterial(), group, [0, 0.0008, 0]);
  for (const x of [top, ring, shade]) x.rotation.x = -Math.PI / 2;
  for (const x of [top, body, band]) x.receiveShadow = true;
  /* плоскости лежат почти вплотную: порядок рисования задан явно */
  shade.renderOrder = 1;
  ring.renderOrder = 2;
  to.add(group);
  return { group, ring, shade };
}
