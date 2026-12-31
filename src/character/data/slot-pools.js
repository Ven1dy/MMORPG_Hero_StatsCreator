/**
 * Какие доп. характеристики живут в каждом слоте и в каком порядке открываются.
 * sp, pn и df раскрываются по классу через CLASS_STATS.
 */
import { CLASSES } from './classes.js';

/* sp, pn, df раскрываются по классу */
export const CLASS_STATS = {
  w: { sp: 'as', pn: 'pen', df: 'par' },
  a: { sp: 'as', pn: 'pen', df: 'eva' },
  m: { sp: 'cs', pn: 'mpen', df: 'eva', back: 'el' },
};

export const SLOT_POOLS = {
  weapon: 'sp cr dmf cd',
  off: 'blk res tgh rfi',
  head: 'cr hpf acc cdr',
  shoulders: 'cd df pn rfi',
  chest: 'hpf res tgh pve',
  bracers: 'acc sp df ric',
  hands: 'sp cr dmf back',
  belt: 'hpf cdr tgh rna',
  legs: 'hpf df rli pn',
  feet: 'ms df tgh rdk',
  cloak: 'res rlt eva hpf',
  back: 'luck mpf xp hpf',
  wings: 'ms cd cr cdr',
  neck: 'gd exe mst stn',
  ear1: 'exe mpk heal cost',
  ear2: 'stn rgn thr heal',
  ring1: 'dbl gd ls hpk',
  ring2: 'ls dbl ign mst',
  spirit: 'cdr res cr mpf',
  pet: 'pve luck cr acc',
  mount: 'mnt ms xp luck',
};

for (const k in SLOT_POOLS) SLOT_POOLS[k] = SLOT_POOLS[k].split(' ');

export const CLASS_POOLS = { w: {}, a: {}, m: {} };

export const rebuildPools = () => {
  for (const c in CLASSES)
    for (const s in SLOT_POOLS)
      CLASS_POOLS[c][s] = SLOT_POOLS[s]
        .map(x => CLASS_STATS[c][x] || x)
        .filter((x, i, a) => a.indexOf(x) === i);
};

rebuildPools();
