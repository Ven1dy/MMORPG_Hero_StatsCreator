/**
 * Запас частиц одного слоя: одна точка three.js на частицу, движение считается на процессоре.
 */
import { POINT_FRAG, POINT_VERT } from './shaders.js';

export const GLOW = 0;
export const STAR = 1;
export const FLAME = 2;
export const SHARD = 3;
export const SMOKE = 4;

export function createPool(THREE, size, order, additive) {
  const place = new Float32Array(size * 3);
  const look = new Float32Array(size * 4);
  const tone = new Float32Array(size * 4);
  const geometry = new THREE.BufferGeometry();
  const attributes = [['position', place, 3], ['look', look, 4], ['tone', tone, 4]].map(([name, data, n]) => {
    const a = new THREE.BufferAttribute(data, n).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute(name, a);
    return a;
  });
  const ratio = { value: 1 };
  const material = new THREE.ShaderMaterial({ uniforms: { ratio }, vertexShader: POINT_VERT, fragmentShader: POINT_FRAG, transparent: true, depthTest: false, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = order;
  let alive = [];

  /* x, y, vx, vy - пиксели кадра и пиксели в секунду, life - секунды, size - поперечник в начале, end - в конце */
  function emit(p) {
    if (alive.length >= size) alive.shift();
    alive.push({ vx: 0, vy: 0, pull: 0, drag: 0, size: 12, end: p.size ?? 12, kind: GLOW, turn: 0, spin: 0, alpha: 1, rise: 0.12, age: 0, ...p });
  }

  function update(dt) {
    let n = 0;
    alive = alive.filter(p => (p.age += dt) < p.life);
    for (const p of alive) {
      const t = p.age / p.life;
      const slow = Math.exp(-p.drag * dt);
      p.vx *= slow;
      p.vy = p.vy * slow + p.pull * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
      place[n * 3] = p.x;
      place[n * 3 + 1] = p.y;
      look[n * 4] = p.size + (p.end - p.size) * t;
      look[n * 4 + 1] = p.kind;
      look[n * 4 + 2] = p.turn;
      tone.set(p.color, n * 4);
      tone[n * 4 + 3] = p.alpha * Math.min(1, t / p.rise) * (1 - t) ** 0.8;
      n++;
    }
    geometry.setDrawRange(0, n);
    for (const a of attributes) a.needsUpdate = true;
  }
  return { points, emit, update, ratio, count: () => alive.length };
}
