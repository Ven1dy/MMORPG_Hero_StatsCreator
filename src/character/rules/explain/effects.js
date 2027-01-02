/**
 * Что доп. характеристика дает в бою: [за единицу, сейчас, примечание]. Формулы те же, что в src/duel/engine.
 * Первые две части - функции от текущего числа. Ключа может не быть: тогда видны только пояснение и сумма.
 */
import { CLASSES } from '../../data/classes.js';
import { BASE_EVASION, GAME, REGEN_TICK } from '../../data/game.js';
import { BASE_STATS } from '../../data/secondary.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, formatNumber, passed, percentText, short } from './format.js';
import { PAIR_EFFECTS } from './effects-pairs.js';
import { blockCut, critFactor, hitChance, limited, playerShare } from './limits.js';

const T = formatFixed(1000);

const NOT_ON_ARENA = 'На арене не действует.';

const grown = v => formatFixed(1000 * bonus(v));

/* Прямая прибавка вместе с процентами героя */
const flat = (what, up, k) => {
  const say = v => `+${short(v * bonus(totals.sum(up)) * (k ? CLASSES[hero.cls].k[k] / 100 : 1))} ${what}`;
  return [() => say(1), say];
};

/* Прибавка к тысяче: unit - "урона", what - "удар", to - "нанесет монстру" */
const more = (unit, what, to, note) => [() => `+10 ${unit} на каждую ${T}`, v => `${what} на ${T} ${to} ${grown(v)}`, note];

const resist = from => id => [() => `-10 урона на каждую ${T}`, v => `из ${T} урона ${from} пройдет ${passed(limited(id, v))}`];

const pierce = id => [() => `-10 защиты врага на каждую ${T}`, v => `${T} защиты врага считается как ${passed(limited(id, v))}`];

/* На сколько в среднем меняется урон, если заменить характеристики на change */
const critChange = change => percentText((critFactor({ ...totals.v, ...change }) / critFactor(totals.v) - 1) * 100);

const critNow = without => percentText((critFactor(totals.v) / critFactor({ ...totals.v, ...without }) - 1) * 100);

/* own - эта ли скорость действует на обычные атаки класса, other - тексты для остальных классов */
const speed = (own, ...other) => {
  const base = () => totals.src.wsp?.[0]?.[1] || 1;
  return [
    () => (own() ? `+${decimal(base() / 100, 3)} атаки в секунду` : other[0]),
    v => (own() ? `${decimal((base() * v) / 100, 2)} атаки в секунду${v === 100 ? '' : ` вместо ${decimal(base(), 2)}`}` : other[1]),
  ];
};

/* Прибавка к одному восстановлению */
const regen = (pool, v) => short((((totals[pool] * REGEN_TICK) / (GAME.FULL * 60)) * v) / 100);

const regenBoth = v => `+${regen('hp', v)} здоровья и +${regen('mp', v)} маны каждые ${REGEN_TICK} с`;

const regenMana = v => `+${regen('mp', v)} маны каждые ${REGEN_TICK} с`;

/* Лечение от ударов: сила лечения и исходящее лечение перемножаются */
const healed = v => short(v * bonus(totals.v.heal || 0) * bonus(totals.v.hout || 0));

const kill = (what, pool) => [
  () => `+1 ${what} за каждого убитого врага`,
  v => `+${formatFixed(v)} ${what}${totals[pool] ? `, это ${percentText((v / totals[pool]) * 100)} запаса` : ''}`,
];

const hits = (v, c) => formatNumber(hitChance(v, BASE_EVASION[c]));

const misses = e => formatNumber(100 - hitChance(BASE_STATS.acc, e));

export const EFFECTS_OF = {
  ...PAIR_EFFECTS,
  dmf: flat('урона', 'dmg', 'dmg'),
  hpf: flat('здоровья', 'hp', 'hp'),
  mpf: flat('маны', 'mpp'),
  hp: [
    v => `+${short(totals.hp / bonus(totals.sum('hp')) / 100)} здоровья`,
    v => `+${formatFixed(totals.hp - (totals.hp * bonus(totals.sum('hp') - v)) / bonus(totals.sum('hp')))} здоровья`,
  ],
  gd: [() => '+1 урона каждой атаке', v => `+${short(v)} урона каждой атаке, по игроку +${short((v * playerShare()) / 100)}`],
  el: more('урона', 'заклинание', 'нанесет'),
  pvp: more('урона', 'удар', 'нанесет игроку'),
  pve: more('урона', 'удар', 'нанесет монстру', NOT_ON_ARENA),
  boss: [
    () => `+10 урона на каждую ${T}`,
    v => `удар на ${T} нанесет боссу ${grown(v + (totals.v.pve || 0))} вместе с уроном по монстрам`,
    NOT_ON_ARENA,
  ],
  skd: more('урона', 'умение', 'нанесет', 'Обычные удары, выстрелы и заклинания посоха не усиливает.'),
  sbc: [
    () => '1 блок врага из 100 не сработает',
    v => `из 100 блоков врага останется ${formatNumber(100 - limited('sbc', v))}`,
    'Полезна только против воина: у остальных нет щита.',
  ],
  aoe: more('урона', 'удар по нескольким врагам', 'нанесет', NOT_ON_ARENA),
  dot: more('урона', 'яд или горение', 'нанесет'),
  back: more('урона', 'удар', 'нанесет в спину', 'Расчет арены положение не учитывает.'),
  rng: [() => '+0,25 м к дальности 25 м', v => `выстрел на 25 м достанет на ${decimal(25 * bonus(v), 1)} м`],
  as: speed(() => hero.cls !== 'm', 'меч и лук бьют на 1% чаще', 'заклинания мага не ускоряет'),
  cs: speed(() => hero.cls === 'm', 'заклинания мага на 1% чаще', 'удары и выстрелы не ускоряет'),
  acc: [
    () => '+1 попадание из 100',
    v => `из 100 атак попадут: ${hits(v, 'w')} по воину, ${hits(v, 'a')} по лучнику, ${hits(v, 'm')} по магу`,
    'Уклонение с вещей врага уменьшит эти числа.',
  ],
  cdr: [() => 'перезарядка 10 с короче на 0,1 с', v => `перезарядка 10 с длится ${decimal(10 * (1 - limited('cdr', v) / 100), 2)} с`],
  ign: [() => '1 применение из 100 без перезарядки', v => `${formatNumber(limited('ign', v))} из 100, умение готово через 0,5 с`],
  cost: [() => '-1 маны у умения за 100', v => `умение за 100 маны стоит ${formatNumber(100 - limited('cost', v))}`],
  cr: [
    v => `1 крит из 100 атак, +${critChange({ cr: v + 1 })} урона в среднем`,
    v => `критов ${formatNumber(limited('cr', v))} из 100 атак, +${critNow({ cr: 0 })} урона в среднем`,
  ],
  cd: [
    v => `+10 урона криту на каждую ${T}, +${critChange({ cd: v + 1 })} урона в среднем`,
    v => `крит превращает ${T} урона в ${formatFixed(10 * v)}`,
  ],
  exe: [
    () => '1 крит из 100 станет вдвое сильнее',
    v => `${formatNumber(limited('exe', v))} из 100 критов нанесут ${percentText(totals.v.cd * 2)} урона, а не ${percentText(totals.v.cd)}`,
  ],
  dbl: [() => '1 атака из 100 сработает дважды', v => `${formatNumber(limited('dbl', v))} из 100 атак сработают дважды`],
  pen: pierce('pen'),
  mpen: pierce('mpen'),
  eva: [() => '+1 промах врага из 100', v => `промахи врага: ${misses(v)} из 100, без уклонения ${misses(0)}`],
  par: [() => '1 отбитый удар из 100', v => `отбиты ${formatNumber(limited('par', v))} из 100 ударов воина`, 'Выстрелы и заклинания не парируются.'],
  blk: [
    () => `1 удар из 100 в щит, -${short(blockCut() / 100)}% урона в среднем`,
    v => `${formatNumber(limited('blk', v))} из 100 ударов в щит, -${percentText((limited('blk', v) * blockCut()) / 100)} урона в среднем`,
    'Щит гасит часть удара, ее увеличивает Сила блока.',
  ],
  blp: [() => 'щит гасит на 1% удара больше', v => `щит гасит ${percentText(blockCut(v))} удара вместо ${percentText(GAME.BLK)}`],
  cdres: [() => '-1% у крита врага силой 200%', v => `крит врага силой 200% нанесет ${percentText(200 - limited('cdres', v))}`],
  res: [() => '1 крит врага из 100 станет обычным ударом', v => `из 100 критов врага останется ${formatNumber(100 - limited('res', v))}`],
  shp: more('прочности', 'щит', 'поглотит'),
  thrt: [() => '+1% к угрозе', v => `+${percentText(v)} к угрозе`, NOT_ON_ARENA],
  tgh: resist('игрока')('tgh'),
  dmr: resist('любого вида')('dmr'),
  thr: [() => `10 урона из ${T} вернется врагу`, v => `из ${T} полученного урона врагу вернется ${formatFixed(10 * v)}`],
  stn: [
    () => 'оглушение 2 с короче на 0,02 с',
    v => `оглушение 2 с длится ${decimal(2 - limited('stn', v) / 50, 2)} с, замедление 50% станет ${percentText(50 - limited('stn', v) / 2)}`,
  ],
  ctd: [() => 'твое оглушение 2 с длиннее на 0,02 с', v => `твое оглушение 2 с длится ${decimal(2 * bonus(v), 2)} с`],
  bfd: [() => 'усиление 10 с длиннее на 0,1 с', v => `усиление 10 с длится ${decimal(10 * bonus(v), 2)} с`],
  rgn: [() => regenBoth(1), regenBoth],
  mpr: [() => regenMana(1), regenMana],
  heal: more('здоровья', 'лечение', 'восстановит'),
  hout: more('здоровья', 'лечение', 'восстановит'),
  ls: [() => `${healed(10)} здоровья с ${T} урона`, v => `${healed(10 * v)} здоровья с ${T} нанесенного урона`],
  hph: [() => `${healed(1)} здоровья за удар`, v => `${healed(v)} здоровья за каждое попадание`],
  mst: [() => `10 маны с ${T} урона`, v => `${short(10 * v)} маны с ${T} нанесенного урона`],
  hpk: kill('здоровья', 'hp'),
  mpk: kill('маны', 'mp'),
  rfi: resist('огнем')('rfi'),
  ric: resist('льдом')('ric'),
  rli: resist('молнией')('rli'),
  rna: resist('ядом')('rna'),
  rlt: resist('светом')('rlt'),
  rdk: resist('тьмой')('rdk'),
  ms: [() => `+${decimal(GAME.RUN / 100, 3)} м/с`, v => `${decimal((GAME.RUN * v) / 100, 2)} м/с${v === 100 ? '' : ` вместо ${decimal(GAME.RUN, 2)}`}`],
  mnt: [() => 'верхом на 1% быстрее', v => `10 минут пути займут ${decimal(1000 / v, 1)} мин`],
  luck: [() => '+1% к шансу добычи', v => `+${percentText(v)} к шансу добычи`],
  xp: [() => `+10 опыта на каждую ${T}`, v => `вместо ${T} опыта получишь ${grown(v)}`],
};
