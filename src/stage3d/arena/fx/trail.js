/**
 * След клинка: лента между рукоятью и острием за последние доли секунды.
 */
import { T } from '../../kit/three.js';
import { LAYERED } from './batch.js';
import { HAND, TIP } from './history.js';

/* Точек по длине, точек поперек, длина следа в секундах боя */
const LONG = 26,
  WIDE = 5,
  SPAN = 0.17;

const VERTEX = `
  attribute vec4 tone;
  varying vec4 c;
  varying vec2 q;
  void main() {
    c=tone;
    q=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`;

/* q.x - от клинка назад по следу, q.y - от рукояти к острию */
const FRAGMENT = `
  varying vec4 c;
  varying vec2 q;
  void main() {
    float t=(1.-q.x)*(1.-q.x),e=smoothstep(.1,.9,q.y)*smoothstep(1.,.95,q.y);
    float s=.55+.45*sin(q.y*34.+sin(q.x*5.)*2.);
    float w=smoothstep(.72,.95,q.y)*t*.7;
    gl_FragColor=vec4(mix(c.rgb,vec3(1.),w)*t*e*(.35+s*.4+w*1.1)*c.a,0.);
  }
`;

/* Сетка двух лент: по одной на бойца */
function trailGeometry() {
  const n = 2 * LONG * WIDE,
    uv = new T.BufferAttribute(new Float32Array(n * 2), 2),
    index = [],
    g = new T.BufferGeometry();
  for (let i = 0; i < 2; i++)
    for (let a = 0; a < LONG; a++)
      for (let b = 0; b < WIDE; b++) {
        const o = (i * LONG + a) * WIDE + b;
        uv.setXY(o, a / (LONG - 1), b / (WIDE - 1));
        if (a < LONG - 1 && b < WIDE - 1) index.push(o, o + 1, o + WIDE, o + 1, o + WIDE + 1, o + WIDE);
      }
  g.setIndex(index);
  g.setAttribute('uv', uv);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('tone', new T.BufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage));
  return g;
}

export function makeTrail() {
  const g = trailGeometry(),
    { position, tone } = g.attributes,
    shaders = { vertexShader: VERTEX, fragmentShader: FRAGMENT },
    material = new T.ShaderMaterial({ ...LAYERED, depthWrite: false, side: T.DoubleSide, ...shaders }),
    mesh = new T.Mesh(g, material),
    hand = new T.Vector3(),
    tip = new T.Vector3(),
    last = new T.Vector3();
  mesh.frustumCulled = false;
  mesh.renderOrder = 13;
  mesh.visible = false;
  return {
    mesh,
    begin() {
      tone.array.fill(0);
      mesh.visible = false;
    },
    /* Лента бойца i: где было оружие по записям history, цвет, сила 0..1. Медленные участки не видны */
    draw(i, history, time, c, power) {
      if (power <= 0.01 || !history.at(time, TIP, tip)) return;
      mesh.visible = true;
      const step = SPAN / (LONG - 1);
      for (let a = 0; a < LONG; a++) {
        history.at(time - a * step, TIP, tip);
        history.at(time - a * step, HAND, hand);
        history.at(time - (a + 1) * step, TIP, last);
        const light = power * Math.min(1, Math.max(0, (tip.distanceTo(last) / step - 2.5) / 6));
        for (let b = 0; b < WIDE; b++) {
          const o = (i * LONG + a) * WIDE + b,
            k = 0.25 + (0.8 * b) / (WIDE - 1);
          position.setXYZ(o, hand.x + (tip.x - hand.x) * k, hand.y + (tip.y - hand.y) * k, hand.z + (tip.z - hand.z) * k);
          tone.setXYZW(o, c.r, c.g, c.b, light);
        }
      }
    },
    end() {
      if (!mesh.visible) return;
      position.needsUpdate = true;
      tone.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      g.dispose();
      material.dispose();
    },
  };
}
