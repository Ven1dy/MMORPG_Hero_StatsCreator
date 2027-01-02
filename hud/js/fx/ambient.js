/**
 * Постоянная жизнь сцены: дым труб, кристалл посоха, подготовка каста, горящий круг и туман.
 */
import { TIP_CAST, TIP_IDLE } from '../data/scene.js';
import { SKILLS } from '../data/skills.js';
import { FIRE, PAIRS, TONES, ease, mix, pick } from './kit.js';
import { floorPoint } from './space.js';

const CHIMNEYS = [[547, 225], [656, 230], [1234, 235], [1320, 285]];
const MAGIC_FADE = 2.6;

export function createAmbient(kit, actors, game) {
  const { stage, emit, disc } = kit;
  const magic = stage.layers.magic;
  const less = stage.calm ? 0.35 : 1;
  const chance = (rate, dt) => Math.random() < rate * dt * less;
  const zones = new Map();
  let bright = 0;

  /* Горящий круг: пол рисует шейдер, языки пламени - частицы */
  function burn() {
    let on = 0;
    const plate = disc(FIRE, 'fire', { life: Infinity, size: 1, additive: false, fade: () => on * (1 - magic.u.fade.value * 0.85) });
    const job = stage.run(Infinity, (_, dt) => {
      on = Math.min(1, on + dt * 2);
      for (let i = 0; i < 4; i++)
        if (chance(40, dt)) {
          const turn = pick(0, 6.28);
          const far = i < 3 ? pick(0.96, 1.02) : pick(0.1, 0.85);
          const q = floorPoint(Math.cos(turn) * far, Math.sin(turn) * far);
          const s = (q.scale / 590) * (i < 3 ? 1 : 1.3);
          emit('back', { x: q.x, y: q.y - 6 * s, vx: pick(-5, 5), vy: -pick(26, 72) * s, size: pick(20, 50) * s, end: 10, life: pick(0.45, 0.95), kind: 'flame', tone: Math.random() < 0.8 ? 'fire' : 'ember', turn: pick(-0.4, 0.4), alpha: 0.75 });
        }
      if (chance(7, dt)) {
        const q = floorPoint(pick(-0.9, 0.9), pick(-0.6, 0.6));
        emit('back', { ...q, vx: pick(-14, 14), vy: -pick(40, 110), size: 6, end: 2, life: pick(0.8, 1.8), tone: 'ember' });
      }
    });
    return () => [plate, job].forEach(j => j.stop());
  }
  function fog() {
    const job = stage.run(Infinity, (_, dt) => {
      if (!chance(34, dt)) return;
      const turn = pick(0, 6.28);
      const far = Math.sqrt(Math.random()) * 1.02;
      const q = floorPoint(Math.cos(turn) * far, Math.sin(turn) * far);
      const s = q.scale / 590;
      emit('smoke', { x: q.x, y: q.y - 24 * s, vx: pick(-16, 16), vy: -pick(4, 22), size: pick(110, 180) * s, end: pick(200, 300) * s, life: pick(1.8, 3), kind: 'smoke', tone: 'mist', turn: pick(0, 6), spin: pick(-0.3, 0.3), alpha: 0.3, rise: 0.35 });
    });
    return () => job.stop();
  }
  game.on('zone', ({ kind, on }) => {
    zones.get(kind)?.();
    zones.delete(kind);
    if (on) zones.set(kind, kind === 'fire' ? burn() : fog());
  });

  function frame(dt) {
    for (const [x, y] of CHIMNEYS) if (chance(1.6, dt)) emit('smoke', { x, y, vx: pick(3, 9), vy: -pick(9, 15), size: 8, end: pick(24, 38), life: pick(2.4, 4), kind: 'smoke', tone: 'mist', turn: pick(0, 6), spin: 0.2, alpha: 0.2, rise: 0.25 });

    const tip = actors.isCasting() ? TIP_CAST : TIP_IDLE;
    const school = game.cast ? SKILLS[game.cast.id].school : game.hero.staff === 'staff-ember' ? 'fire' : game.hero.staff ? 'ice' : 'star';
    const passed = game.cast ? Math.min(1, (game.now - game.cast.from) / game.cast.time) : 0;
    if (actors.hero.fade > 0.6) {
      emit('front', { x: tip.x + actors.hero.x, y: tip.y, size: mix(26, 84, passed) * (1 + Math.sin(stage.time * 5) * 0.08), life: 0.06, tone: PAIRS[school][0], alpha: mix(0.28, 0.8, passed), rise: 0.01 });
      if (game.cast && chance(70, dt)) {
        const turn = pick(0, 6.28);
        const far = pick(50, 110);
        emit('front', { x: tip.x + Math.cos(turn) * far, y: tip.y + Math.sin(turn) * far, vx: -Math.cos(turn) * far * 2.1, vy: -Math.sin(turn) * far * 2.1, size: pick(7, 20), end: 3, life: 0.45, kind: school === 'fire' ? 'flame' : 'star', tone: PAIRS[school][Math.random() < 0.5 ? 0 : 1] });
      }
    }

    /* Сияние Падения зори: слой исходного кадра, виден только в позе каста */
    const star = game.cast?.id === 'star-fall';
    bright = star ? Math.max(bright, ease(Math.min(1, passed * 2.2))) : Math.max(0, bright - dt * MAGIC_FADE);
    magic.mesh.visible = bright > 0.01;
    magic.u.fade.value = bright * (actors.isCasting() ? 1 : 0);
    magic.u.time.value = stage.time;
    magic.u.lift.value = stage.calm ? 0 : Math.sin(stage.time * 6) * 0.06 + (star ? 0 : 0.5);
    magic.u.warp.value = stage.calm ? 0 : 0.0016;
    if (star && chance(30, dt)) emit('front', { x: pick(930, 1130), y: pick(100, 240), vy: pick(-8, 8), size: pick(8, 24), end: 2, life: pick(0.4, 1), kind: 'star', tone: 'pale' });
    if (star && chance(40 * passed, dt)) emit('front', { x: 1021 + pick(-12, 12), y: 490, vx: pick(-14, 14), vy: -pick(240, 420), size: pick(8, 18), end: 3, life: 0.7, tone: 'star', drag: 0.5 });
  }
  return { frame };
}
