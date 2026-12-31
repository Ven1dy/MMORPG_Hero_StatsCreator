/**
 * Холсты и материалы для обработки кадра.
 */
import { T } from '../kit/three.js';
import { BLUR_SHADER, COPY_SHADER, EXTRACT_SHADER, FINAL_SHADER } from './shaders.js';

export const makeTarget = (s = 0) =>
  new T.WebGLRenderTarget(4, 4, {
    type: T.HalfFloatType,
    samples: s,
    depthBuffer: !!s,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });

export const screenMaterial = (f, u) =>
  new T.ShaderMaterial({
    uniforms: u,
    vertexShader: `
  varying vec2 v;
  void main() {
    v=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }
`,
    fragmentShader: 'varying vec2 v;' + f,
    depthTest: false,
    depthWrite: false,
  });

/* Прямоугольник на весь экран, через него идут все проходы */
export function makeQuad() {
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2)),
    scene = new T.Scene();
  mesh.frustumCulled = false;
  scene.add(mesh);
  return { mesh, scene, camera: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}

/* Холсты и материалы свечения. back - неподвижный зал, mirror - отражение под помостом, target - кадр целиком. shared.t - время для зерна */
export function makePost(shared) {
  const target = makeTarget(4),
    back = makeTarget(4),
    mirror = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }),
    blurs = [0, 1, 2].map(() => [makeTarget(), makeTarget()]);
  return {
    target,
    back,
    mirror,
    blurs,
    copy: screenMaterial(COPY_SHADER, { a: { value: back.texture }, b: { value: mirror.texture }, p: { value: new T.Vector2() }, d: { value: 0.45 } }),
    extract: screenMaterial(EXTRACT_SHADER, { a: { value: null }, p: { value: new T.Vector2() } }),
    blur: screenMaterial(BLUR_SHADER, { a: { value: null }, p: { value: new T.Vector2() } }),
    final: screenMaterial(FINAL_SHADER, {
      a: { value: target.texture },
      b: { value: blurs[0][0].texture },
      c: { value: blurs[1][0].texture },
      d: { value: blurs[2][0].texture },
      t: shared.t,
      k: { value: 1 },
      mid: { value: 0.5 },
      wide: { value: 1 },
      span: { value: 1 },
    }),
  };
}
