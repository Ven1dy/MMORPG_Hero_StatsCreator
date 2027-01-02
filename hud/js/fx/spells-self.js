/**
 * Эффекты умений на себя и умений контроля: сон, выкачивание маны, барьер, телепорт, уклонение, зелья.
 */
import { HERO } from '../data/scene.js';
import { SKILLS } from '../data/skills.js';
import { ribbon } from './shapes.js';
import { HALO, SHOCK, TONES, ease, mix, pick } from './kit.js';
import { floorAt } from './space.js';

const SPOT = floorAt(HERO.x, HERO.feet - 14);
const CHEST = { x: HERO.x, y: HERO.y };

export function selfSpells(kit, actors) {
  const { stage, burst, fly, disc, emit, later } = kit;

  /* Искры поднимаются вокруг героини */
  const rise = (tone, tone2, count = 46, kind = 'star') => {
    for (let i = 0; i < count; i++) {
      const turn = pick(0, 6.28);
      later(0.01 + pick(0, 0.5), () => emit(Math.sin(turn) > 0 ? 'front' : 'back', { x: HERO.x + Math.cos(turn) * 110, y: HERO.feet - 20 + Math.sin(turn) * 26, vx: -Math.cos(turn) * 30, vy: -pick(160, 420), size: pick(8, 26), end: 3, life: pick(0.5, 1.1), kind, tone: i % 2 ? tone : tone2, drag: 0.6 }));
    }
    disc(HALO, 'star', { center: SPOT, size: 0.26, life: 0.9 });
  };

  return {
    'sleep-dust'({ tip, body, dummy }) {
      fly(tip, body, SKILLS['sleep-dust'].delay / 1000, q => burst({ ...q, count: 5, kind: 'star', tone: 'star', tone2: 'pale', speed: [5, 60], size: [6, 20], life: [0.3, 0.8] }), p => burst({ ...p, count: 30, kind: 'star', tone: 'star', tone2: 'pale', speed: [20, 120], size: [8, 24], life: [0.6, 1.3] }), 60);
      let age = 0;
      const job = stage.run(Infinity, (_, dt) => {
        age += dt;
        if (age > 0.6 && !dummy.effects.has('sleep-dust')) return job.stop();
        if (age < 0.5 || Math.random() > dt * 26) return;
        const turn = age * 2.6 + (Math.random() < 0.5 ? Math.PI : 0);
        emit('front', { x: dummy.x + Math.cos(turn) * dummy.tall * 0.26, y: dummy.feet - dummy.tall * 0.98 + Math.sin(turn) * 9, vy: -12, size: pick(14, 24), end: 4, life: 0.7, kind: 'star', tone: 'pale' });
      });
    },
    'drain-mana'({ tip, body }) {
      const shape = ribbon(stage.THREE, 24, { tint: TONES.star, edge: TONES.pale, flow: -5 });
      const point = t => ({ x: mix(body.x, tip.x, t), y: mix(body.y, tip.y, t) - Math.sin(t * Math.PI) * 54 + Math.sin(t * 9 + stage.time * 11) * 7 });
      stage.run(0.85, t => {
        shape.shape(Array.from({ length: 24 }, (_, i) => ({ ...point(i / 23), w: 9 + Math.sin(i * 0.9 + stage.time * 16) * 3 })));
        shape.u.fade.value = Math.min(1, t * 8, (1 - t) * 4) * 0.9;
        const q = point(Math.random());
        emit('front', { ...q, vx: (tip.x - body.x) * 1.4, vy: (tip.y - body.y) * 1.4, size: pick(10, 22), end: 3, life: 0.4, kind: 'star', tone: 'pale' });
      }, { shapes: [shape], end: () => actors.light(TONES.star, 0.25) });
    },
    'power-surge'() {
      rise('star', 'pale', 70);
      disc(SHOCK, 'star', { center: SPOT, size: 0.34, life: 0.6, grow: t => 0.1 + t * 0.9 });
      actors.light(TONES.pale, 0.4);
    },
    'barrier'() {
      stage.run(0.9, t => {
        for (let i = 0; i < 5; i++) {
          const turn = pick(0, 6.28);
          emit('front', { x: HERO.x + Math.cos(turn) * 150 * ease(Math.min(1, t * 3)), y: HERO.y - 20 + Math.sin(turn) * 245 * ease(Math.min(1, t * 3)), size: pick(10, 24), end: 4, life: 0.45, kind: 'star', tone: i % 2 ? 'ice' : 'pale' });
        }
      });
      disc(SHOCK, 'ice', { center: SPOT, size: 0.3, life: 0.6, grow: t => 0.3 + t * 0.7 });
      actors.light(TONES.ice, 0.3);
    },
    'teleport'() {
      const puff = () => burst({ ...CHEST, count: 60, kind: 'star', tone: 'star', tone2: 'pale', speed: [20, 210], size: [10, 30], life: [0.3, 0.9], flat: 1.5, spread: 60 });
      puff();
      disc(SHOCK, 'star', { center: SPOT, size: 0.3, life: 0.5, grow: t => 1 - t });
      stage.run(0.75, t => (actors.hero.fade = t < 0.25 ? 1 - t * 4 : t < 0.65 ? 0 : (t - 0.65) / 0.35), { end: () => {
        actors.hero.fade = 1;
        actors.light(TONES.star, 0.5);
      } });
      later(0.5, puff);
    },
    'dodge'() {
      stage.run(0.75, (t, dt) => {
        actors.hero.x = Math.sin(ease(t) * Math.PI) * -150;
        if (Math.random() < dt * 90) emit('back', { x: HERO.x + actors.hero.x + pick(-50, 50), y: pick(HERO.feet - 330, HERO.feet), vx: t < 0.5 ? 260 : -260, size: pick(14, 34), end: 4, life: 0.35, tone: 'wind', alpha: 0.5 });
      }, { end: () => (actors.hero.x = 0) });
      burst({ x: HERO.x, y: HERO.feet - 8, count: 6, kind: 'smoke', tone: 'mist', pool: 'smoke', speed: [20, 90], size: [30, 60], end: 1.8, life: [0.4, 0.9], flat: 0.3, alpha: 0.25 });
    },
    'break-free'() {
      disc(SHOCK, 'wind', { center: SPOT, size: 0.46, life: 0.55, grow: t => 0.05 + t * 0.95 });
      burst({ ...CHEST, count: 46, kind: 'star', tone: 'wind', tone2: 'air', speed: [120, 420], size: [8, 22], life: [0.3, 0.7] });
      actors.light(TONES.air, 0.4);
      stage.jolt(3);
    },
    /* Предметы */
    'heal': () => (rise('green', 'pale', 40, 'glow'), actors.light(TONES.green, 0.2)),
    'mana': () => (rise('ice', 'snow', 40, 'glow'), actors.light(TONES.ice, 0.22)),
    'bless': () => (rise('ember', 'pale', 50), actors.light(TONES.ember, 0.22)),
  };
}
