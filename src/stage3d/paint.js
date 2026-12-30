/**
 * Цвет класса и яркость по качеству.
 */
import { makeEnvironment } from './hall/environment.js';
import { color } from './kit/math.js';

/* Перекрасить зал и свет в цвет класса. На металле модели цвет класса заменил бы цвет вещи,
   поэтому для нее свет и отражения приглушены до нейтральных */
export function paintHall(stage, z) {
  const c = color(z.color),
    soft = z.armor ? c.clone().lerp(color('#8d979e'), 0.65) : c;
  stage.tints.forEach(f => f(c));
  stage.rimLights.forEach(l => l.color.copy(soft).lerp(color('#fff'), 0.35));
  stage.underLight.color.copy(soft);
  stage.burst.c.value.copy(c);
  stage.flash.material.color.copy(c);
  const e = makeEnvironment(stage, soft);
  stage.scene.environment = e.texture;
  stage.environment?.dispose();
  stage.environment = e;
  stage.figure?.userData.m.forEach(m => m.userData.u.uC.value.copy(c));
}

/* Чем выше качество, тем ярче свет и свечение. Металл модели сам отражает лампы, поэтому ей нужно меньше половины */
export const applyQuality = (stage, z) => {
  const k = z.armor ? 0.42 : 1;
  stage.rimLights.forEach(l => (l.intensity = (0.8 + z.q * 0.07) * k));
  stage.underLight.intensity = (0.3 + z.q * 0.05) * k;
  stage.glowStrength = (0.75 + z.q * 0.045) * k;
};
