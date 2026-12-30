/**
 * Материал-рельеф: картинка с глубиной.
 */
import { RELIEF_CUT, RELIEF_HEAD, RELIEF_LIGHT } from './relief-shader.js';
import { metal } from '../kit/materials.js';
import { color, vec3 } from '../kit/math.js';
import { T } from '../kit/three.js';

/* Материал-рельеф: плоская картинка выдавливается по карте глубины.
   uD - проявление снизу вверх 0..1; uF - круг кисти (uv и радиус), 0 - весь герой; uG - сила призрачности */
export function reliefMaterial(shared, [map, nm, dm, em], o = {}) {
  const u = {
    uD: { value: o.d ?? 1 },
    uS: { value: o.out ? -1 : 1 },
    uC: { value: color(o.c || '#fff') },
    uR: { value: o.rim ?? 0.5 },
    uF: { value: o.fist || vec3(0, 0, 0) },
    uG: { value: o.ghost || 0 },
    t: shared.t,
  };
  const m = metal('#fff', o.metal ?? 0.28, o.rough ?? 0.5, {
    map,
    normalMap: nm,
    normalScale: new T.Vector2(0.85, 0.85),
    displacementMap: dm,
    displacementScale: o.h ?? 0.55,
    alphaTest: 0.45,
    alphaToCoverage: !o.ghost,
    envMapIntensity: o.env ?? 0.75,
    ...(em ? { emissive: '#fff', emissiveMap: em, emissiveIntensity: o.e ?? 2 } : {}),
    ...(o.ghost ? { transparent: true, depthWrite: false, alphaTest: 0.02 } : {}),
  });

  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader =
      RELIEF_HEAD +
      s.fragmentShader
        .replace('#include <alphatest_fragment>', RELIEF_CUT)
        .replace('#include <emissivemap_fragment>', RELIEF_LIGHT);
  };
  m.userData.u = u;
  return m;
}
