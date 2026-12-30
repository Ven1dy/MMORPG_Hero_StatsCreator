/**
 * Фон: небо, луна, горы, туман, замок.
 */
import { BACKDROP_SHADER, COPY_SHADER } from './shader.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Прямоугольник на весь экран с шейдером */
export const screenQuad = (fs, u) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `
  varying vec2 v;
  void main() {
    v=uv;
    gl_Position=vec4(position.xy,.999,1.);
  }
`,
      fragmentShader: fs,
      depthTest: false,
      depthWrite: false,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
};

/* Фон рисуется отдельно, в 0.8 размера и через кадр */
export function addBackdrop(view) {
  view.backdrop.add(screenQuad(BACKDROP_SHADER, view.uniforms));
  view.scene.add(screenQuad(COPY_SHADER, { t: { value: view.backdropTarget.texture } }));
}
