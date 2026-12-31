/**
 * Кости подвижного героя: имена, номера и места суставов в позе покоя. Без three: этим пользуются и расчеты весов.
 */
import { RIG } from '../model/rig.js';

/* Плечи и локти ближе к телу, как после model/proportion.js */
const near = ([x, y, z], d) => [x - Math.sign(x) * d, y, z];

export const JOINT = {
  hips: [0, 1.9, 0],
  spine: [0, 2.06, 0],
  chest: [0, 2.38, 0],
  neck: [0, 3.0, 0.01],
  head: [0, 3.12, 0.03],
  armR: near(RIG.shoulder.r, 0.033),
  foreR: near(RIG.elbow.r, 0.035),
  handR: RIG.wrist.r,
  armL: near(RIG.shoulder.l, 0.033),
  foreL: near(RIG.elbow.l, 0.035),
  handL: RIG.wrist.l,
  legR: RIG.hip.r,
  shinR: RIG.knee.r,
  footR: RIG.ankle.r,
  legL: RIG.hip.l,
  shinL: RIG.knee.l,
  footL: RIG.ankle.l,
  padR: near(RIG.shoulder.r, 0.033),
  padL: near(RIG.shoulder.l, 0.033),
  cloakTop: [0, 2.86, -0.27],
  cloakLow: [0, 1.75, -0.42],
  shield: [RIG.fist.l[0], RIG.fist.l[1], RIG.fist.l[2] + 0.02],
};

export const NAMES = Object.keys(JOINT);

/* Имя кости -> номер в скелете */
export const B = Object.fromEntries(NAMES.map((n, i) => [n, i]));

/* Место рукояти в кулаке */
export const GRIP = { r: [RIG.fist.r[0], RIG.fist.r[1], RIG.fist.r[2] + 0.02], l: JOINT.shield };

/* Конец стопы: по нему ступня стоит на полу */
export const TOE = { r: RIG.toe.r, l: RIG.toe.l };
