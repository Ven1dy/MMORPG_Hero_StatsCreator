/**
 * Цвет класса и яркость по качеству.
 */
import { makeEnvironment } from './hall/environment.js';
import { color } from './kit/math.js';

/* Перекрасить зал и свет в цвет класса */
export function paintHall(stage, z) {
  const c = color(z.color);
  stage.tints.forEach(f => f(c));
  stage.rimLights.forEach(l => l.color.copy(c).lerp(color('#fff'), 0.35));
  stage.underLight.color.copy(c);
  stage.burst.c.value.copy(c);
  stage.flash.material.color.copy(c);
  const e = makeEnvironment(stage, z.color);
  stage.scene.environment = e.texture;
  stage.environment?.dispose();
  stage.environment = e;
  stage.figure?.userData.m.forEach(m => m.userData.u.uC.value.copy(c));
}

/* Чем выше качество, тем ярче свет и свечение */
export const applyQuality = (stage, z) => {
  stage.rimLights.forEach(l => (l.intensity = 0.8 + z.q * 0.07));
  stage.underLight.intensity = 0.3 + z.q * 0.05;
  stage.glowStrength = 0.75 + z.q * 0.045;
};
