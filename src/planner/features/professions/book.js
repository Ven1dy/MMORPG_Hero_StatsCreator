/**
 * Книга мастера: виды вещей ветки и лучшая созданная редкость каждого.
 */
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { branchBook } from '../../rules/branches.js';
import { branchKinds } from '../../rules/masterpiece.js';
import { itemIcon } from '../../ui/icon.js';

/* Вид вещи -> лучшая редкость среди записей ветки */
const bestByKind = book => {
  const best = {};
  for (const key of book) {
    const [t, , q] = key.split('-').map(Number);
    best[t] = Math.max(best[t] ?? 0, q);
  }
  return best;
};

export const masterBook = (k, i) => {
  const book = branchBook(k, i),
    best = bestByKind(book);
  return `<div class="pf-book"><b>Книга мастера, записей: ${book.length}</b>
      <div>${branchKinds(k, i)
        .map(t => {
          const q = best[t],
            text = `${ITEMS[t].n}: ${q === undefined ? 'еще не создано' : 'лучшая ' + QUALITY[q].n}`;
          return `<span class="${q === undefined ? '' : 'on'}" style="--c:${QUALITY[q ?? 1].c}" title="${text}" role="img" aria-label="${text}">${itemIcon(ITEMS[t], q ?? 1)}</span>`;
        })
        .join('')}</div>
    </div>`;
};
