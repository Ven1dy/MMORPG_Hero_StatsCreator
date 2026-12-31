/**
 * Туман у пола и искры в воздухе.
 */
import { addGlow } from '../kit/glow.js';
import { TAU, color, random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';

/* Туман у пола */
export function addFog(stage) {
  for (let i = 0; i < 9; i++) {
    const m = addGlow(
        '#7fb0b8',
        [random(9, 5), random(2, 1.1)],
        0.05,
        [random(9, -9), 0.15, random(-1, -11)],
        stage.hall,
      ),
      x = m.position.x,
      s = random(9);
    stage.tints.push(c => m.material.color.copy(c).lerp(color('#8fb4bb'), 0.6));
    stage.ticks.add(t => (m.position.x = x + Math.sin(t * 0.12 + s) * 1.4));
  }
}

/* Пыль, которая светится в лучах витража */
export function addDust(stage) {
  const dust = addMotes(stage.uniforms, stage.hall, {
    n: 90,
    size: 0.03,
    at: () => [random(3.4, -3.4), random(5, 0.2), random(-1.8, -8)],
    rise: [0.5, -0.7, 0.4],
    speed: 0.05,
    op: 0.7,
  });
  stage.tints.push(c => dust.material.uniforms.c.value.copy(c).lerp(color('#fff3d8'), 0.55));
  stage.dust = dust;
}

/* Искры в воздухе перед героем */
export function addEmbers(stage) {
  const emb = addMotes(stage.uniforms, stage.scene, {
    n: 170,
    c: '#fff',
    size: 0.05,
    at: () => {
      const a = random(TAU),
        r = random(6, 0.8);
      return [Math.cos(a) * r, random(4, -0.4), Math.sin(a) * r * 0.7 + 0.4];
    },
    rise: [0.2, 1.5, 0.1],
    speed: 0.09,
    op: 0.75,
    layer: 2,
  });
  stage.tints.push(c => emb.material.uniforms.c.value.copy(c).lerp(color('#ffd9a0'), 0.35));
}
