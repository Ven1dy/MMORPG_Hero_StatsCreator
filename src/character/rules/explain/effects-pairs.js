/**
 * Что дают пары «число и процент»: урон, мана, защита, сила крита и снижение урона. Запись такая же, как в effects.js.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME } from '../../data/game.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, formatFixed, short } from './format.js';
import { playerShare } from './limits.js';

/* Процент ко всему числу героя: сколько единиц дает 1% и сколько дают все проценты. what - "урона" */
const percentOf = (id, key, what) => {
  const plain = () => totals[key] / bonus(totals.sum(id));
  return [() => `+${short(plain() / 100)} ${what}`, v => `+${short((plain() * v) / 100)} ${what}`];
};

/* Прямое число к защите вместе с процентом к ней */
const armor = (up, what) => {
  const say = v => `+${short((v * bonus(totals.sum(up)) * CLASSES[hero.cls].k.def) / 100)} ${what}`;
  return [() => say(1), say];
};

/* На арене прямые числа уменьшаются той же долей, что и весь урон по игроку */
const onPlayer = v => `по игроку ${short((v * playerShare()) / 100)}`;

export const PAIR_EFFECTS = {
  dmg: percentOf('dmg', 'atk', 'урона'),
  mpp: percentOf('mpp', 'mp', 'маны'),
  pdf: armor('pdp', 'физ. защиты'),
  pdp: percentOf('pdp', 'pd', 'физ. защиты'),
  mdf: armor('mdp', 'маг. защиты'),
  mdp: percentOf('mdp', 'md', 'маг. защиты'),
  cdf: [
    () => '+1 урона каждому криту',
    v => `крит нанесет ${formatFixed((totals.atk * totals.v.cd) / 100 + v)} вместо ${formatFixed((totals.atk * totals.v.cd) / 100)}, прибавка ${onPlayer(v)}`,
    'Прибавляется к удару после силы крита и до защиты врага.',
  ],
  cdrf: [
    () => '-1 урона у каждого крита врага',
    v => `каждый крит врага слабее на ${short(v)}, на арене на ${short((v * GAME.PVP) / 100)}`,
    'Режет только прибавку крита: слабее обычного удара крит не станет.',
  ],
  dmrf: [
    () => '-1 урона у каждого удара',
    v => `каждый удар слабее на ${short(v)}, на арене на ${short((v * GAME.PVP) / 100)}`,
    'Половина удара проходит всегда. Яд, огонь и отражение число не режет.',
  ],
};
