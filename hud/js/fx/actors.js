/**
 * Живые слои сцены: поза героини, прыжки и исчезновения, ответ манекенов на удары и поломка.
 */
import { HERO } from '../data/scene.js';
import { calm } from '../core/dom.js';
import { ease } from './kit.js';

const HOLD = 0.55;
const SWAP = 12;

export function createActors(stage, game) {
  const cast = stage.layers['hero-cast'];
  const idle = stage.layers['hero-idle'];
  const hero = { pose: game.cast ? 1 : 0, hold: 0, x: 0, fade: 1, glow: [0, 0, 0] };
  const dummies = game.dummies.map((d, i) => ({ d, layer: stage.layers[`dummy-${i}`], hurt: 0, melt: 0, push: 0 }));

  game.on('skill', ({ skill }) => (hero.hold = Math.max(hero.hold, skill.hits ? 0.9 : HOLD)));
  game.on('hit', ({ target, crit }) => {
    dummies[target].hurt = crit ? 1 : 0.65;
    dummies[target].push = crit ? 7 : 4;
  });

  /* Растяжение от ступней: дыхание без скольжения по полу */
  const breathe = (mesh, scale) => {
    mesh.scale.y = scale;
    mesh.position.y = HERO.feet * (1 - scale);
  };

  function frame(dt) {
    hero.hold -= dt;
    const goal = game.cast || hero.hold > 0 ? 1 : 0;
    hero.pose += Math.sign(goal - hero.pose) * Math.min(Math.abs(goal - hero.pose), dt * SWAP);
    const k = ease(hero.pose);
    cast.u.fade.value = Math.min(1, k * 1.6) * hero.fade;
    idle.u.fade.value = Math.min(1, (1 - k) * 1.6) * hero.fade;
    const air = calm ? 1 : 1 + Math.sin(stage.time * 1.7) * 0.0022;
    for (const l of [cast, idle]) {
      breathe(l.mesh, air);
      l.mesh.position.x = hero.x;
      l.glow = hero.glow;
      l.mesh.visible = l.u.fade.value > 0.01;
    }
    hero.glow = hero.glow.map(x => x * Math.exp(-dt * 3.5));

    for (const a of dummies) {
      a.hurt *= Math.exp(-dt * 7);
      a.push *= Math.exp(-dt * 9);
      a.melt += Math.sign((a.d.down ? 1 : 0) - a.melt) * Math.min(Math.abs((a.d.down ? 1 : 0) - a.melt), dt * (a.d.down ? 1.7 : 1.2));
      a.layer.u.melt.value = a.melt;
      a.layer.mesh.visible = a.melt < 0.995;
      const cold = a.d.effects.has('ice-prison') ? 1 : a.d.effects.has('frost') ? 0.4 : 0;
      const sleep = a.d.effects.has('sleep-dust') ? 0.22 : 0;
      a.layer.glow = [a.hurt * 0.34 + sleep * 0.5, a.hurt * 0.2 + cold * 0.1, a.hurt * 0.12 + cold * 0.34 + sleep];
      a.layer.mesh.position.x = calm ? 0 : Math.sin(stage.time * 62) * a.push;
    }
  }

  return {
    frame,
    hero,
    isCasting: () => hero.pose > 0.5,
    light: (color, power) => (hero.glow = color.map(c => c * power)),
  };
}
