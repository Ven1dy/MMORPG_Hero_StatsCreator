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
  cost: 60,
  stn: 75,
  rfi: 75,
  ric: 75,
  rli: 75,
  rna: 75,
  rlt: 75,
  rdk: 75,
};

/* Число, которое работает в бою */
export const capped = (id, v) => (id in CAPS ? Math.min(CAPS[id], v) : v);
