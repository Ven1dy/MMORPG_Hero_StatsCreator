/**
 * Какие доп. характеристики игрок может поставить на вещь.
 * Списки по типу слота из slots.js. sp, pn, df и back раскрываются по классу, как в slot-pools.js.
 */
import { PLANNED_CHOICES, PLANNED_CLASS_ONLY } from './secondary-planned.js';

const RESISTS = 'rfi ric rli rna rlt rdk';
const ABSORBS = 'fme fra fma pfm pfr pfs';

/* Их нет больше ни на каких вещах */
const JEWELRY_ONLY = 'gd dbl exe ls mst hpk mpk hph mpr cost ign thr heal hout rgn stn ctd bfd';

export const JEWELRY_IDS = JEWELRY_ONLY.split(' ');

export const CHOICES = {
  w: 'dmf dmg cr cd cdf sp acc pn cdr back el pve boss pvp aoe dot rng skd sbc',
  o: `hpf hp pdf pdp mdf mdp res cdres cdrf tgh blk blp shp cdr thrt pve dmr dmrf ${ABSORBS} ${RESISTS}`,
  a: `all alp hpf hp mpf mpp dmf dmg pdf pdp mdf mdp cr cd cdf sp acc pn cdr back pve boss pvp aoe dot df res cdres cdrf tgh ms thrt skd dmr dmrf ${ABSORBS} ${RESISTS}`,
  c: `all alp hpf hp mpf mpp pdf mdf cr cd cdf cdr eva res cdres cdrf tgh shp ms mnt luck xp ${RESISTS}`,
  j: `${JEWELRY_ONLY} mpp skd dmg cdf`,
};

for (const t in CHOICES) CHOICES[t] = `${CHOICES[t]} ${PLANNED_CHOICES[t]}`.split(' ');

/* Характеристики, которые есть смысл носить только этим классам */
export const CLASS_ONLY = {
  as: 'wa',
  cs: 'm',
  pen: 'wa',
  mpen: 'm',
  back: 'wa',
  el: 'm',
  par: 'w',
  blk: 'w',
  blp: 'w',
  thrt: 'w',
  rng: 'am',
  dot: 'am',
  ...PLANNED_CLASS_ONLY,
};
