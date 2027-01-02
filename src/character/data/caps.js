/**
 * Пределы характеристик: больше этого числа характеристика в бою не считается.
 * Панель и таблицы показывают полную сумму, предел режет ее через capped().
 */

export const CAPS = {
  cr: 100,
  pen: 80,
  mpen: 80,
  cdr: 50,
  eva: 60,
  par: 50,
  blk: 75,
  blp: 30,
  res: 90,
  cdres: 75,
  tgh: 75,
  dmr: 30,
  sbc: 75,
  cost: 60,
  stn: 75,
  rfi: 30,
  ric: 30,
  rli: 30,
  rna: 30,
  rlt: 30,
  rdk: 30,
};

/* Число, которое работает в бою */
export const capped = (id, v) => (id in CAPS ? Math.min(CAPS[id], v) : v);

/* Прямое снижение урона: удар теряет на это число, но половина его проходит всегда */
export const cutHit = (hit, flat) => Math.max(hit / 2, hit - flat);
