/**
 * Искры вокруг предмета.
 */
import { DUST_FRAGMENT, DUST_VERTEX } from './shader.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Искры: поднимаются от земли. uB - время после смены качества, тогда часть разлетается от центра */
export function addDust(view) {
  const N = 420,
    pp = new Float32Array(N * 3),
    sd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    pp.set([Math.random(), Math.random(), Math.random()], i * 3);
    sd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  const PG = new T.BufferGeometry();
  PG.setAttribute('position', new T.BufferAttribute(pp, 3));
  PG.setAttribute('s', new T.BufferAttribute(sd, 4));
  const dust = new T.Points(
    PG,
    new T.ShaderMaterial({
      uniforms: view.dustUniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
    }),
  );
  dust.frustumCulled = false;
  view.scene.add(dust);
}
