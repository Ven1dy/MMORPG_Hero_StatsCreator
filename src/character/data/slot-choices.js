/**
 * Какие доп. характеристики игрок может поставить на вещь.
 * Списки по типу слота из slots.js. sp, pn, df и back раскрываются по классу, как в slot-pools.js.
 */
import { PLANNED_CHOICES, PLANNED_CLASS_ONLY } from './secondary-planned.js';

const RESISTS = 'rfi ric rli rna rlt rdk';

export const CHOICES = {
  w: 'dmf cr cd sp acc pn cdr back el pve boss pvp aoe dot rng skd sbc',
  o: `hpf hp res cdres tgh blk blp shp cdr thrt pve dmr ${RESISTS}`,
  a: `hpf hp mpf dmf cr cd sp acc pn cdr back pve boss pvp aoe dot df res cdres tgh ms thrt skd dmr ${RESISTS}`,
  c: `hpf hp mpf cr cd cdr eva res cdres tgh shp ms luck xp ${RESISTS}`,
  j: 'gd dbl exe ls mst hpk mpk hph mpr cost ign thr heal hout rgn stn ctd bfd skd',
  x: 'cr cd acc cdr pve boss pvp back eva res hpf mpf ms mnt luck xp',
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
