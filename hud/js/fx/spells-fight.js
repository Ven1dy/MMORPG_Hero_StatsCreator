/**
 * Эффекты боевых умений: огонь, лед, молния, вода и зори. Время полета совпадает с задержкой попадания в data/skills.js.
 */
import { SKILLS } from '../data/skills.js';
import { ribbon } from './shapes.js';
import { HALO, PAIRS, RIME, SHOCK, TONES, VORTEX, mix, pick } from './kit.js';
import { floorPoint } from './space.js';

const sec = id => SKILLS[id].delay / 1000;

export function fightSpells(kit) {
  const { stage, burst, fly, disc, bolt, emit, later } = kit;

  function blast(at, size = 1, school = 'fire') {
    const [a, b] = PAIRS[school];
    burst({ ...at, count: 34 * size, kind: school === 'fire' ? 'flame' : 'glow', tone: a, tone2: b, speed: [40, 260 * size], size: [26 * size, 62 * size], life: [0.25, 0.6], lift: 40 });
    burst({ ...at, count: 22 * size, kind: 'glow', tone: b, speed: [120, 420 * size], size: [5, 10], life: [0.4, 0.9], pull: 420 });
    emit('back', { ...at, size: 190 * size, end: 60, life: 0.22, tone: b, alpha: 0.9 });
  }

  /* Метеор в точку круга: след пламени, удар о пол */
  function meteor(u, v, life) {
    const p = floorPoint(u, v);
    fly({ x: p.x - pick(70, 190), y: -60 }, p, life, (q, dt) => {
      for (let i = 0; i < 3; i++) emit('back', { x: q.x + pick(-5, 5), y: q.y - i * 9, vx: pick(-16, 16), vy: -60, size: pick(40, 74) * p.scale / 590, end: 14, life: pick(0.2, 0.4), kind: 'flame', tone: i ? 'fire' : 'ember', turn: q.turn + pick(-0.2, 0.2), alpha: 0.9 });
      emit('back', { ...q, size: 30, life: dt * 2.5, tone: 'ember' });
    }, () => {
      blast(p, 0.42 * p.scale / 590);
      burst({ ...p, count: 3, kind: 'smoke', tone: 'smoke', pool: 'smoke', speed: [10, 30], size: [40, 70], end: 1.7, life: [0.7, 1.3], lift: 30, alpha: 0.35 });
      disc(SHOCK, 'fire', { center: { u, v }, size: 0.2, life: 0.35, grow: t => 0.2 + t * 0.8 });
      stage.jolt(1.2);
    });
  }

  return {
    'fireball'({ tip, body }) {
      fly(tip, body, sec('fireball'), q => {
        emit('back', { ...q, size: 64, life: 0.07, tone: 'ember' });
        for (let i = 0; i < 4; i++) emit('back', { x: q.x + pick(-7, 7), y: q.y + pick(-7, 7), vx: pick(-30, 30), vy: pick(-50, 10), size: pick(38, 66), end: 10, life: pick(0.2, 0.45), kind: 'flame', tone: i % 2 ? 'fire' : 'ember', turn: q.turn + pick(-0.4, 0.4) });
      }, p => {
        blast(p, 0.9);
        stage.flash(TONES.fire, 0.12);
        stage.jolt(3);
      }, 46);
    },
    'ice-spear'({ tip, body }) {
      fly(tip, body, sec('ice-spear'), q => {
        emit('back', { ...q, size: 96, end: 96, life: 0.05, kind: 'shard', tone: 'snow', turn: q.turn });
        emit('back', { ...q, size: 60, life: 0.09, tone: 'ice' });
        burst({ ...q, count: 3, tone: 'ice', tone2: 'snow', speed: [5, 40], size: [6, 14], life: [0.3, 0.6] });
      }, p => {
        burst({ ...p, count: 26, kind: 'shard', tone: 'ice', tone2: 'snow', speed: [90, 340], size: [14, 40], end: 0.5, life: [0.35, 0.8], pull: 520, spin: 6 });
        emit('back', { ...p, size: 170, end: 40, life: 0.25, tone: 'snow' });
        stage.flash(TONES.ice, 0.1);
        stage.jolt(3);
      }, 14);
    },
    'lightning'({ tip, body, feet }) {
      later(0.03, () => {
        const sky = { x: body.x + pick(-90, 90), y: -30 };
        bolt(sky, feet, { wide: 15, life: 0.42 });
        bolt(sky, { x: feet.x + pick(-60, 60), y: feet.y }, { wide: 5, rough: 90, life: 0.3 });
        bolt(tip, body, { wide: 5, rough: 26, life: 0.24 });
        burst({ ...feet, count: 40, tone: 'bolt', tone2: 'spark', speed: [80, 420], size: [4, 12], life: [0.25, 0.7], pull: 500, flat: 0.7, lift: 90 });
        emit('back', { ...body, size: 260, end: 90, life: 0.3, tone: 'spark' });
        stage.flash(TONES.spark, 0.3);
        stage.jolt(6);
      });
    },
    'explosion'({ body, feet, spot }) {
      later(sec('explosion'), () => {
        blast(body, 1.6);
        disc(SHOCK, 'fire', { center: spot, size: 0.62, life: 0.5, grow: t => 0.1 + t * 0.9 });
        burst({ ...feet, count: 10, kind: 'smoke', tone: 'smoke', pool: 'smoke', speed: [20, 90], size: [70, 130], end: 1.8, life: [0.9, 1.7], lift: 50, alpha: 0.5, flat: 0.5 });
        stage.flash(TONES.fire, 0.26);
        stage.jolt(7);
      });
    },
    'fire-rain'({ targets }) {
      for (let i = 0; i < 18; i++) {
        const turn = pick(0, 6.28);
        const far = Math.sqrt(Math.random()) * 0.92;
        const own = i % 3 === 0 ? targets[(i / 3) % targets.length].spot : null;
        later(i * 0.135 + 0.01, () => meteor(own ? own.u : Math.cos(turn) * far, own ? own.v : Math.sin(turn) * far, 0.4));
      }
    },
    'sparks'({ tip, body }) {
      for (let i = 0; i < 3; i++)
        later(0.01 + i * 0.11, () => fly(tip, { x: body.x + pick(-14, 14), y: body.y + pick(-24, 24) }, sec('sparks') + 0.05, q => {
          emit('back', { ...q, size: 46, life: 0.07, kind: 'star', tone: 'spark' });
          burst({ ...q, count: 2, tone: 'bolt', tone2: 'spark', speed: [5, 50], size: [4, 10], life: [0.15, 0.4] });
        }, p => burst({ ...p, count: 14, kind: 'star', tone: 'spark', tone2: 'bolt', speed: [60, 260], size: [8, 24], life: [0.2, 0.5] }), pick(-40, 50)));
    },
    'star-fall'() {
      const ground = floorPoint(0, 0);
      fly({ x: 1004, y: 150 }, ground, sec('star-fall'), q => {
        emit('back', { ...q, size: mix(90, 210, q.t), life: 0.07, kind: 'star', tone: 'pale' });
        emit('back', { ...q, size: mix(60, 130, q.t), life: 0.16, tone: 'star' });
        burst({ ...q, count: 6, kind: 'star', tone: 'star', tone2: 'pale', speed: [10, 80], size: [10, 26], life: [0.3, 0.8] });
      }, p => {
        disc(SHOCK, 'star', { size: 1.16, life: 0.75, grow: t => 0.06 + 0.94 * (1 - (1 - t) ** 2) });
        disc(HALO, 'star', { size: 1, life: 1.3, fade: t => 1.1 * (1 - t) });
        for (let i = 0; i < 90; i++) {
          const turn = pick(0, 6.28);
          const q = floorPoint(Math.cos(turn) * pick(0.1, 1), Math.sin(turn) * pick(0.1, 1));
          emit('back', { ...q, vx: pick(-20, 20), vy: -pick(60, 330), size: pick(8, 30), end: 3, life: pick(0.5, 1.5), kind: 'star', tone: i % 2 ? 'star' : 'pale', drag: 1.2 });
        }
        emit('back', { ...p, size: 620, end: 200, life: 0.4, tone: 'pale' });
        stage.flash(TONES.pale, 0.42);
        stage.jolt(9);
      });
    },
    'frost'() {
      disc(RIME, 'ice', { size: 1, life: 4.2, grow: t => Math.min(1, t * 7), fade: t => Math.min(1, (1 - t) * 2.2) * 0.85 });
      for (let i = 0; i < 70; i++) {
        const far = Math.sqrt(Math.random());
        const turn = pick(0, 6.28);
        later(0.02 + far * 0.5, () => {
          const q = floorPoint(Math.cos(turn) * far, Math.sin(turn) * far);
          emit('back', { ...q, vy: -pick(20, 110), size: pick(12, 40), end: 6, life: pick(0.5, 1.3), kind: i % 3 ? 'glow' : 'shard', tone: i % 2 ? 'ice' : 'snow', drag: 1 });
        });
      }
      stage.flash(TONES.ice, 0.12);
    },
    'ice-prison'({ dummy, feet, spot }) {
      const tall = dummy.tall;
      const shapes = Array.from({ length: 9 }, (_, i) => {
        const s = ribbon(stage.THREE, 4, { tint: TONES.ice, edge: TONES.snow, order: i % 2 ? 6 : 5 });
        const x = feet.x + (i - 4) * tall * 0.085;
        const top = tall * (1.12 - Math.abs(i - 4) * 0.15) * pick(0.85, 1.05);
        s.at = grow => s.shape([0, 0.3, 0.75, 1].map((t, n) => ({ x: x + (i - 4) * t * 4, y: feet.y + 8 - top * t * grow, w: tall * [0.09, 0.15, 0.1, 0.002][n] })));
        return s;
      });
      let age = 0;
      disc(RIME, 'ice', { center: spot, size: 0.24, life: 5, grow: t => Math.min(1, t * 9), fade: t => Math.min(1, (1 - t) * 6) });
      const job = stage.run(Infinity, (_, dt) => {
        age += dt;
        if (age > 0.3 && !dummy.effects.has('ice-prison')) return job.stop();
        for (const s of shapes) {
          s.at(Math.min(1, age * 6));
          s.u.fade.value = 0.36;
        }
      }, { shapes, end: () => burst({ x: feet.x, y: feet.y - tall / 2, count: 40, kind: 'shard', tone: 'ice', tone2: 'snow', speed: [60, 320], size: [14, 44], end: 0.4, life: [0.4, 0.9], pull: 600, spin: 6 }) });
    },
    'whirlpool'({ spot, feet }) {
      later(0.2, () => disc(VORTEX, 'water', { center: spot, size: 0.42, life: 3.1, fade: t => Math.min(1, t * 8, (1 - t) * 5), additive: false }));
      stage.run(3.2, (t, dt) => {
        if (Math.random() > dt * 60) return;
        const turn = pick(0, 6.28);
        const q = floorPoint(spot.u + Math.cos(turn) * 0.38, spot.v + Math.sin(turn) * 0.38);
        emit('back', { ...q, vx: (feet.x - q.x) * 0.9 - (q.y - feet.y) * 3, vy: (feet.y - q.y) * 0.9 - pick(20, 130), size: pick(6, 18), end: 3, life: pick(0.5, 1), tone: Math.random() < 0.5 ? 'water' : 'foam' });
      });
    },
  };
}
