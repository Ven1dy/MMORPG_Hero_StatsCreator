/**
 * Материал для карт глубины героя: по ним shade.js считает затенение щелей.
 */
import { T } from '../kit/three.js';

export const depthMaterial = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `
    void main() {
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;
    }
  `,
  fragmentShader: `
    void main() {
      float d=gl_FragCoord.z*255.;
      gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);
    }
  `,
});

let building = null;

/* Собрать шейдер заранее: build(материал) возвращает обещание. Иначе его соберет первая съемка и остановит страницу */
export const prepareDepth = build => (building = build(depthMaterial));

export const depthReady = () => building;
