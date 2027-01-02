/**
 * Общие приемы эффектов: цвета, вспышка частиц, летящий заряд, круг на полу, молния.
 */
import { FLAME, GLOW, SHARD, SMOKE, STAR } from './particles.js';
import { floor, ribbon } from './shapes.js';

export const TONES = {
  fire: [1, 0.46, 0.13], ember: [1, 0.78, 0.36], ice: [0.4, 0.74, 1], snow: [0.84, 0.95, 1], bolt: [0.38, 0.54, 1], spark: [0.82, 0.9, 1],
  star: [0.58, 0.4, 1], pale: [0.9, 0.84, 1], water: [0.16, 0.7, 0.72], foam: [0.75, 1, 0.97], wind: [0.72, 0.82, 0.95], air: [0.9, 0.95, 1],
  green: [0.45, 0.85, 0.4], smoke: [0.3, 0.28, 0.28], mist: [0.78, 0.84, 0.9],
};
export const PAIRS = { fire: ['fire', 'ember'], ice: ['ice', 'snow'], bolt: ['bolt', 'spark'], star: ['star', 'pale'], water: ['water', 'foam'], wind: ['wind', 'air'] };
export const FIRE = 0;
export const RIME = 1;
export const VORTEX = 2;
export const SHOCK = 3;
export const HALO = 4;

export const pick = (a, b) => a + Math.random() * (b - a);
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
const KINDS = { glow: GLOW, star: STAR, flame: FLAME, shard: SHARD, smoke: SMOKE };

/* main - слой частиц по умолчанию: back рисуется за героиней, front перед ней */
export function createKit(stage, main = 'front') {
  const { THREE, pools } = stage;
  const less = stage.calm ? 0.4 : 1;

  /* speed, size, life - диапазоны [от, до]; flat сплющивает разлет по вертикали */
  function burst({ x, y, count = 20, kind = 'glow', tone = 'fire', tone2 = tone, speed = [40, 200], size = [6, 18], life = [0.3, 0.8], end = 0.2, pull = 0, drag = 1.5, flat = 1, lift = 0, spread = 0, pool = main, alpha = 1, spin = 0 }) {
    for (let i = 0; i < Math.ceil(count * less); i++) {
      const turn = pick(0, Math.PI * 2);
      const v = pick(...speed);
      const s = pick(...size);
      pools[pool].emit({ x: x + pick(-spread, spread), y: y + pick(-spread, spread) * flat, vx: Math.cos(turn) * v, vy: Math.sin(turn) * v * flat - lift, size: s, end: s * end, life: pick(...life), kind: KINDS[kind], color: TONES[Math.random() < 0.5 ? tone : tone2], pull, drag, alpha, turn: kind === 'star' ? 0 : pick(0, 6), spin: spin * pick(-1, 1) });
    }
  }

  /* Заряд летит по дуге life секунд. draw(точка, шаг) рисует след, arrive - попадание */
  function fly(from, to, life, draw, arrive, arc = 0) {
    let last = from;
    stage.run(life, (t, dt) => {
      const p = { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) - Math.sin(t * Math.PI) * arc, t };
      p.turn = Math.atan2(-(p.x - last.x), p.y - last.y);
      draw(p, dt);
      last = p;
    }, { end: () => arrive?.(to) });
  }

  /* Круг на полу: fade(t) и grow(t) по доле времени */
  function disc(kind, pair, { center, size, life, fade = t => 1 - t, grow, order = 2, additive = true }) {
    const shape = floor(THREE, { kind, tint: TONES[PAIRS[pair][0]], edge: TONES[PAIRS[pair][1]], center, size, order, additive });
    shape.u.fade.value = 0;
    return stage.run(life, t => {
      shape.u.fade.value = fade(t);
      if (grow) shape.u.grow.value = grow(t);
    }, { shapes: [shape] });
  }

  function bolt(from, to, { life = 0.34, wide = 9, tone = 'bolt', rough = 46, steps = 16, order = main === 'back' ? 6 : 8 } = {}) {
    const shape = ribbon(THREE, steps, { tint: TONES[PAIRS[tone][0]], edge: TONES[PAIRS[tone][1]], order });
    let next = 0;
    const draw = () => shape.shape(Array.from({ length: steps }, (_, i) => {
      const t = i / (steps - 1);
      const k = Math.sin(t * Math.PI) ** 0.6 * rough;
      return { x: mix(from.x, to.x, t) + pick(-k, k), y: mix(from.y, to.y, t) + pick(-k, k) * 0.35, w: wide * mix(1.2, 0.7, t) };
    }));
    draw();
    stage.run(life, (t, dt) => {
      next += dt;
      if (next > 0.055 && !stage.calm) {
        next = 0;
        draw();
      }
      shape.u.fade.value = (1 - t) * (stage.calm ? 0.6 : pick(0.75, 1.2));
    }, { shapes: [shape] });
  }

  const emit = (pool, p) => pools[pool].emit({ ...p, kind: KINDS[p.kind ?? 'glow'], color: TONES[p.tone] });
  const later = (seconds, run) => stage.run(seconds, () => {}, { end: run });
  return { stage, burst, fly, disc, bolt, emit, later };
}
