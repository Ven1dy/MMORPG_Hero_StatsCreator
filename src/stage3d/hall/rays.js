/**
 * Лучи света от витража: полосы с плывущей пылью.
 */
import { tinted } from './tinted.js';
import { canvasTexture } from '../kit/canvas-texture.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

const COUNT = 7;

const VERTEX = `
  attribute float seed;
  varying vec2 v;
  varying float n;
  void main() {
    v=uv;
    n=seed;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;

/* Луч ярче у окна и гаснет к полу. Внутри него тонкие полосы и клубы пыли, они медленно сдвигаются */
const FRAGMENT = `
  uniform vec3 c;
  uniform float t;
  varying vec2 v;
  varying float n;
  float wave(float x) {
    return sin(x+n*17.)*.5+sin(x*2.3-n*9.)*.3+sin(x*5.1+n*5.)*.2;
  }
  void main() {
    float x=v.x*2.-1.,edge=1.-x*x;
    edge*=edge;
    float fall=smoothstep(0.,.35,v.y)*mix(.35,1.,v.y)*smoothstep(1.,.9,v.y);
    float lines=.68+.32*wave(x*6.+t*.11);
    float dust=.8+.2*wave(v.y*9.+x*2.+t*.23)*wave(v.y*4.-t*.15);
    float breath=.75+.25*sin(t*.5+n*40.);
    gl_FragColor=vec4(c,edge*fall*lines*dust*breath*.105);
  }
`;

/* Все лучи одной сеткой: полотна веером, верх у окна, низ ближе к герою */
function fan() {
  const place = [],
    uv = [],
    seed = [],
    index = [];
  for (let i = 0; i < COUNT; i++) {
    const a = (i - 3) * 0.17,
      g = new T.PlaneGeometry(1.5 + (i % 2) * 1.1, 15).applyMatrix4(
        new T.Matrix4().makeRotationFromEuler(new T.Euler(-0.42, 0, a)).setPosition(Math.sin(a) * 6.4, 1.6, -9),
      );
    index.push(...Array.from(g.index.array, k => k + place.length / 3));
    place.push(...g.attributes.position.array);
    uv.push(...g.attributes.uv.array);
    seed.push(...Array(4).fill(((i * 0.618) % 1) + 0.05));
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(place, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('seed', new T.Float32BufferAttribute(seed, 1));
  g.setIndex(index);
  return g;
}

/* Картинка одного луча: нужна живой арене */
export const rayTexture = () =>
  canvasTexture(64, 256, g => {
    const q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, 'rgba(255,255,255,.9)');
    q.addColorStop(0.7, 'rgba(255,255,255,.18)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = 'destination-in';
    const h = g.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, 'rgba(0,0,0,0)');
    h.addColorStop(0.5, '#000');
    h.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = h;
    g.fillRect(0, 0, 64, 256);
  });

/* Лучи от витража */
export function addRays(stage) {
  const m = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: stage.uniforms.t, c: { value: new T.Color('#fff') } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  });
  m.color = m.uniforms.c.value;
  tinted(stage, m, 1, 0.3);
  const x = addMesh(fan(), m, stage.hall);
  x.userData.fx = 1;
}
