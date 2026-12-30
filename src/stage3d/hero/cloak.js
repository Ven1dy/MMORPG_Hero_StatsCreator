/**
 * Плащ.
 */
import { HERO_PLANE } from './planes.js';
import { reliefMaterial } from './relief.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Плащ колышется в вершинном шейдере */
export function buildCloak(stage, t) {
  const m = reliefMaterial(stage.uniforms, t, {
      c: stage.look.color,
      rim: 0.25,
      h: 0.3,
      metal: 0.05,
      rough: 0.7,
      env: 0.5,
    }),
    g = new T.Group();
  const sway = { value: 0 };
  const b = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    b(s);
    s.vertexShader =
      'uniform float t;\n' +
      s.vertexShader.replace(
        '#include <displacementmap_vertex>',
        '#include <displacementmap_vertex>\nfloat lw=clamp(1.-uv.y-.2,0.,1.);transformed.x+=sin(t*1.1+uv.y*5.)*.05*lw;transformed.z+=sin(t*1.5+uv.x*7.+uv.y*4.)*.13*lw;',
      );
  };
  m.customProgramCacheKey = () => 'cloak';
  addMesh(HERO_PLANE, m, g, [0, 1.8, -0.34]);
  return g;
}
