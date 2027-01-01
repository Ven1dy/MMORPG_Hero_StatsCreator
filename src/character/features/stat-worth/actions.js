/**
 * Кнопки вкладки «Что выгоднее усилить»: цель и порядок строк. В браузере не сохраняются.
 */

export const statWorth = { target: 'player', by: 'all' };

export const statWorthActions = {
  /* против кого считать */ worthFor(x) {
    statWorth.target = x;
  },
  /* по чему сортировать */ worthBy(x) {
    statWorth.by = x;
  },
};
