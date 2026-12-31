/**
 * Все поля сцены. Объект view передается первым параметром в функции сцены.
 */
import { $ } from '../../../../core/dom.js';
import { reducedMotion } from '../../../../core/motion.js';
import { shaderColor } from './kit/helpers.js';
import { T } from '../../../../stage3d/kit/three.js';

/* Все поля сцены */
export function makeView(renderer) {
  const uniforms = {
    uT: { value: 0 },
    uC: { value: shaderColor('#ff8f33') },
    uK: { value: 0.6 },
    uO: { value: new T.Vector2(0.7, 0.55) },
    uS: { value: new T.Vector2(1, 1) },
    uM: { value: new T.Vector2() },
    uZ: { value: 0.3 },
  };
  return {
    renderer,
    canvas: $('gl'),
    host: $('hero'),
    box: $('artw'),
    calm: reducedMotion,
    scene: new T.Scene(),
    camera: new T.PerspectiveCamera(28, 1, 0.1, 200),
    pmrem: new T.PMREMGenerator(renderer),
    /* фон: своя сцена, камера и картинка */
    backdrop: new T.Scene(),
    flatCamera: new T.Camera(),
    backdropTarget: new T.WebGLRenderTarget(4, 4, { depthBuffer: false }),
    uniforms,
    dustUniforms: { uT: uniforms.uT, uC: uniforms.uC, uK: uniforms.uK, uB: { value: 9 }, uP: { value: 900 } },
    /* root - предмет, fx - круги и осколки вокруг */
    root: new T.Group(),
    fx: new T.Group(),
    item: null,
    mat: {},
    color: new T.Color('#ff8f33'),
    environment: null,
    spinners: [],
    hotLight: new T.PointLight('#fff', 3, 14, 1.4),
    /* что показано и когда появилось */
    shown: '',
    /* номер смены предмета */ turn: 0,
    /* браузер отобрал WebGL */ dead: false,
    popTime: -9,
    time: 0,
    power: 0.6,
    width: 0,
    height: 0,
    distance: 14,
    visible: true,
    tick: 0,
    last: 0,
    /* мышь и вращение */
    drag: null,
    yaw: 0,
    yawSpeed: 0,
    mouseX: 0,
    mouseY: 0,
  };
}
