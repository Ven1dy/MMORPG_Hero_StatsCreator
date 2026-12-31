/**
 * Какое особое свойство дает больше побед. Бои идут кругами: заметно слабые свойства выбывают, остальные дерутся дальше.
 */
import { bestValues, optionsOf } from './options.js';
import { specialText } from '../specials.js';

/* Боев на свойство за круг, боев в одном задании, кругов самое большее */
const PER_ROUND = 240;
const TASK = 40;
const ROUNDS = 8;

/* С какого круга можно выбывать и когда заканчивает вид вещей, где лучшие уже ясны */
const DROP_FROM = 2;
const SETTLE = 4;

/* Подгонка силы противника: пределы, число шагов, боев на шаг */
const SCALE = { lo: 0.2, hi: 5, steps: 7, fights: 120 };

const share = x => x.w / x.n;
/* Дисперсия доли побед; поправка не дает нуля, когда побед 0 или 100% */
const spread = x => {
  const p = (x.w + 1) / (x.n + 2);
  return (p * (1 - p)) / x.n;
};
const gap = (a, b) => Math.sqrt(spread(a) + spread(b));

/* n боев с противником foe, заданиями по TASK */
async function winsOf(play, task, n) {
  const parts = [];
  for (let i = 0; i < n; i += TASK) parts.push(play({ ...task, from: task.from + i, n: Math.min(TASK, n - i) }));
  return (await Promise.all(parts)).reduce((a, b) => a + b, 0);
}

/* Во сколько раз изменить противника, чтобы герой без свойств побеждал в половине боев */
export async function evenScale(play, foe) {
  let { lo, hi } = SCALE;
  for (let i = 0; i < SCALE.steps; i++) {
    const k = Math.sqrt(lo * hi),
      wins = await winsOf(play, { sx: {}, foe, k, from: i * SCALE.fights }, SCALE.fights);
    if (wins * 2 > SCALE.fights) lo = k;
    else hi = k;
  }
  return Math.sqrt(lo * hi);
}

/* Ответ для экрана: свойства по убыванию прибавки. gain и error - побед на 100 боев */
function report(groups, base) {
  return groups.map(({ family, slots, q, list }) => {
    const rows = [...list].sort((a, b) => share(b) - share(a)),
      last = rows[Math.min(slots.length, rows.length) - 1];
    return {
      family,
      slots,
      rows: rows.map((x, i) => ({
        id: x.sp.id,
        name: x.sp.n,
        text: specialText(x.sp, q),
        gain: (share(x) - share(base)) * 100,
        error: gap(x, base) * 200,
        pick: i < slots.length,
        /* отставание от последнего выбранного меньше погрешности */
        close: i >= slots.length && share(last) - share(x) < 2 * gap(last, x),
      })),
    };
  });
}

/* Кто выбывает: отстал от последнего проходного места больше, чем на 2.5 погрешности */
function dropWeak({ slots, list }, round) {
  const last = [...list].sort((a, b) => share(b) - share(a))[Math.min(slots.length, list.length) - 1];
  for (const x of list) if (share(last) - share(x) > 2.5 * gap(last, x)) x.out = true;
  if (round >= SETTLE && list.filter(x => !x.out).length <= slots.length) for (const x of list) x.out = true;
}

/* play(задание) - обещание с числом побед, onStep(ответ) - промежуточный итог после каждого круга.
   Возвращает { groups, base, all, fights }: base и all - доли побед без свойств и со всеми лучшими */
export async function rankSpecials(build, foes, play, onStep = () => {}) {
  let fights = 0;
  const counted = task => ((fights += task.n), play(task)),
    groups = optionsOf(build).map(g => ({ ...g, list: g.list.map(x => ({ ...x, w: 0, n: 0 })) })),
    base = { w: 0, n: 0 },
    scales = await Promise.all(foes.map(foe => evenScale(counted, foe))),
    /* добавить к счету x по n боев, поровну на каждого противника */
    more = async (x, sx, n) => {
      const each = n / foes.length,
        from = x.n / foes.length,
        wins = await Promise.all(foes.map((foe, i) => winsOf(counted, { sx, foe, k: scales[i], from }, each)));
      x.w += wins.reduce((a, b) => a + b, 0);
      x.n += n;
    };
  for (let round = 1; round <= ROUNDS; round++) {
    const active = groups.flatMap(g => g.list.filter(x => !x.out));
    if (!active.length) break;
    await Promise.all([more(base, {}, PER_ROUND * 2), ...active.map(x => more(x, { [x.sp.id]: x.v }, PER_ROUND))]);
    if (round >= DROP_FROM) for (const g of groups) dropWeak(g, round);
    onStep({ groups: report(groups, base), base: share(base), fights });
  }
  const done = report(groups, base),
    all = { w: 0, n: 0 };
  await more(all, bestValues(done, build), PER_ROUND * SETTLE);
  return { groups: done, base: share(base), all: share(all), fights };
}
