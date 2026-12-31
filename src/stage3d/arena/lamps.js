/**
 * Лампы ударов: ставит оба источника вспышек туда, где сейчас бьют, а между ударами - к горящему, замерзшему или
 * читающему заклинание бойцу.
 */
import { flashAt } from './fx/flash.js';
import { C } from './fx/palette.js';

/* В спокойном режиме вспышки слабее */
const CALM = 0.35;

/* Постоянный слабый свет состояний: имя силы -> [цвет, сила] */
const GLOW = { burn: ['fire', 0.9], immune: ['gold', 0.8], ice: ['ice', 0.6], cast: ['weapon', 0.55], poison: ['poison', 0.35] };

/* act - бойцы из fx: точки тела и силы состояний, log - журнал, now - секунда боя */
export function lightLamps({ lights, calm }, act, log, now) {
  lights.lamps.forEach((lamp, i) => {
    const me = act[i],
      f = now >= 0 ? flashAt(log, now, i) : null;
    let power = f ? f.power * (calm ? CALM : 1) : 0,
      tint = f && (f.color === 'weapon' ? act[f.by].weapon : C[f.color]);
    for (const k in GLOW) {
      const [name, s] = GLOW[k],
        v = me.level[k] * s * (k === 'burn' && !calm ? 0.8 + 0.2 * Math.sin(now * 23 + i) : 1);
      if (v <= power) continue;
      power = v;
      tint = name === 'weapon' ? me.weapon : C[name];
    }
    /* Свет стоит между бойцом и зрителем со стороны врага: видны и лицо, и пол */
    lamp.position.set(me.x + me.dir * 0.85, f?.floor ? 0.8 : me.chest.y * 0.75, 1.35);
    lamp.updateMatrixWorld();
    lamp.intensity = power;
    if (tint) lamp.color.copy(tint);
  });
}
