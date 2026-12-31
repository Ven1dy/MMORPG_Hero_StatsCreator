/**
 * Цвет класса и яркость по качеству.
 */
import { makeEnvironment } from './hall/environment.js';
import { TIERS } from './forge/tiers.js';
import { color } from './kit/math.js';

/* Перекрасить зал и свет в цвет класса. На металле доспеха цвет класса заменил бы цвет вещи,
   поэтому свет и отражения приглушены до нейтральных */
export function paintHall(stage, z) {
  const c = color(z.color),
    soft = c.clone().lerp(color('#8d979e'), 0.65);
  stage.tints.forEach(f => f(c));
  stage.rimLights[0].color.copy(c).lerp(color('#fff'), 0.25);
  stage.soft = soft;
  stage.burst.c.value.copy(c);
  stage.flash.material.color.copy(c);
  const e = makeEnvironment(stage, soft);
  stage.scene.environment = e.texture;
  stage.environment?.dispose();
  stage.environment = e;
  stage.figure?.userData.u.uC.value.copy(c);
}

/* С этого качества оружие светит на пол и на героя */
const LIT_WEAPON = 6;

/* Чем выше качество, тем ярче свет и свечение. Правый контровой свет цвета класса, левый - цвета качества.
   Металл доспеха сам отражает лампы, поэтому свет спереди слабый */
export const applyQuality = (stage, z) => {
  const { weapon: w } = z,
    [right, left] = stage.rimLights;
  right.intensity = 1.6 + z.q * 0.12;
  left.intensity = 1.4 + z.q * 0.16;
  left.color.set(TIERS[z.q][3]).lerp(color('#fff'), 0.25);
  stage.glowStrength = 0.315 + z.q * 0.019;
  stage.weaponGlow =
    w && w.q >= LIT_WEAPON ? { color: color(w.c ?? TIERS[w.q][3]), power: 0.1 + (w.q - LIT_WEAPON) * 0.05 } : null;
  /* Лампа одна: число ламп входит в текст шейдеров */
  stage.underLight.color.copy(stage.weaponGlow?.color ?? stage.soft);
  stage.underLight.intensity = stage.weaponGlow ? stage.weaponGlow.power * 5 : 0.126 + z.q * 0.021;
};
