/**
 * Цвет класса и яркость по качеству.
 */
import { makeEnvironment } from './hall/environment.js';
import { color } from './kit/math.js';

/* Перекрасить зал и свет в цвет класса. На металле доспеха цвет класса заменил бы цвет вещи,
   поэтому свет и отражения приглушены до нейтральных */
export function paintHall(stage, z) {
  const c = color(z.color),
    soft = c.clone().lerp(color('#8d979e'), 0.65);
  stage.tints.forEach(f => f(c));
  stage.rimLights.forEach(l => l.color.copy(soft).lerp(color('#fff'), 0.35));
  stage.underLight.color.copy(soft);
  stage.burst.c.value.copy(c);
  stage.flash.material.color.copy(c);
  const e = makeEnvironment(stage, soft);
  stage.scene.environment = e.texture;
  stage.environment?.dispose();
  stage.environment = e;
  stage.figure?.userData.u.uC.value.copy(c);
}

/* Чем выше качество, тем ярче свет и свечение. Металл доспеха сам отражает лампы, поэтому свет слабый */
export const applyQuality = (stage, z) => {
  stage.rimLights.forEach(l => (l.intensity = 0.34 + z.q * 0.03));
  stage.underLight.intensity = 0.126 + z.q * 0.021;
  stage.glowStrength = 0.315 + z.q * 0.019;
};
