/**
 * Иконки профессий буквами шрифта.
 */
import { PROFESSIONS } from '../../data/professions.js';

/* Символы шрифта RPGAwesome: в SVG иконка рисуется буквой */
export const glyphs = {};

/* Прочитать символы иконок из загруженного шрифта. Вызывается дважды: сразу и когда шрифт догрузился */
export function readGlyphs() {
  const pr = document.createElement('i');
  document.body.append(pr);
  for (const p of PROFESSIONS) {
    pr.className = 'ra ra-' + p.i;
    const c = getComputedStyle(pr, '::before').content;
    glyphs[p.i] = c && c !== 'none' ? c.replace(/["']/g, '') : '';
  }
  pr.remove();
}
