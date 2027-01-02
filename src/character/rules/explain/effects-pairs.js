/**
 * Что дают пары «число и процент», поглощение и «Все основные». Запись такая же, как в effects.js.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME } from '../../data/game.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, formatFixed, short } from './format.js';
import { playerShare } from './limits.js';
import { allGive } from './main.js';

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

const HALF = 'Складывается с прямым снижением урона. Половина удара проходит всегда.';

/* Поглощение: what - "выстрел", whose - чей это удар на арене */
const absorb = (what, whose) => [
  () => `-1 урона, когда в тебя попадает ${what}`,
  v => `${what} слабее на ${short(v)}, на арене ${whose} - на ${short((v * GAME.PVP) / 100)}`,
  HALF,
];

const absorbMob = what => [
  () => `-1 урона, когда в тебя попадает ${what} монстра`,
  v => `${what} монстра или босса слабее на ${short(v)}`,
  `${HALF} На арене не действует: там нет монстров.`,
];

const alpShare = () => bonus(totals.sum('alp'));

export const PAIR_EFFECTS = {
  fme: absorb('удар вблизи', 'удар воина'),
  fra: absorb('выстрел', 'выстрел лучника'),
  fma: absorb('заклинание', 'заклинание мага'),
  pfm: absorbMob('удар вблизи'),
  pfr: absorbMob('выстрел'),
  pfs: absorbMob('заклинание'),
  all: [() => allGive(alpShare), v => allGive(() => v * alpShare())],
  alp: [() => allGive(id => totals.t[id] / alpShare() / 100), v => allGive(id => (totals.t[id] / alpShare() / 100) * v)],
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
