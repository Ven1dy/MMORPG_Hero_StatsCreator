/**
 * Все вещи кузницы: имя рисунка из img/gear/icon -> постройка f(g, k).
 */
import * as blades from './blades.js';
import { charmClover, charmFeather, charmWolf } from './charms.js';
import { artifact, artifactVortex, eye, eyeBeast } from './eyes.js';
import * as guns from './guns.js';
import * as jewelry from './jewelry.js';
import * as magic from './magic.js';
import * as ranged from './ranged.js';
import { relicChalice, relicCrown, relicHourglass, relicScroll, relicSkull } from './relics.js';
import * as shields from './shields.js';
import { spiritDark, spiritFire, spiritIce, spiritLight, spiritWind } from './spirits.js';
import { talisman, talismanDiamond, talismanTree } from './talismans.js';
import { buildShield } from '../weapons/shield.js';

/* Духи в порядке из данных спутников */
export const SPIRITS = [spiritFire, spiritIce, spiritWind, spiritLight, spiritDark];

/* Щит воина с вкладки «Герой» */
const shield = (g, k) => g.add(buildShield(k.c, k.q));

/* Надевают на руку */
export const SHIELDS = { shield, ...shields };

/* Держат в руке */
export const HELD = { ...blades, ...ranged, ...magic, ...guns };

/* Показывают лицом к зрителю */
export const FRONT = {
  ...SHIELDS,
  ...jewelry,
  talisman,
  'talisman-diamond': talismanDiamond,
  'talisman-tree': talismanTree,
  eye,
  'eye-beast': eyeBeast,
  artifact,
  'artifact-vortex': artifactVortex,
  'relic-chalice': relicChalice,
  'relic-crown': relicCrown,
  'relic-hourglass': relicHourglass,
  'relic-scroll': relicScroll,
  'relic-skull': relicSkull,
  'charm-clover': charmClover,
  'charm-feather': charmFeather,
  'charm-wolf': charmWolf,
  ...Object.fromEntries(SPIRITS.map((f, i) => ['spirit-' + i, f])),
};
