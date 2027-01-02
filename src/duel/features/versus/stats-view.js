/**
 * Вкладка «Статы»: слева числа левого бойца, справа правого, имя характеристики посередине.
 */
import { icon } from '../../../character/ui/icon.js';
import { versusStats } from '../../rules/versus.js';

const gapMark = gap => `<em><i aria-hidden="true">▲</i> +${gap}</em>`;

const side = (x, i) => {
  const { text, note } = x.sides[i],
    best = x.best === i;
  return `<td class="vsw-n${best ? ' vsw-best' : ''}">${best ? gapMark(x.gap) : ''}${note ? `<small>${note}</small>` : ''}<b>${text}</b></td>`;
};

const row = x => `<tr${x.sides.some(s => s.value) ? '' : ' class="vsw-zero"'}>
      ${side(x, 0)}<th scope="row" title="${x.what}"${x.color ? ` style="--c:${x.color}"` : ''}>${icon(x.icon || '')}<span>${x.name}</span></th>${side(x, 1)}
    </tr>`;

const part = x =>
  `${x.name ? `<tr class="vsw-part"><th colspan="3" scope="colgroup">${x.name}</th></tr>` : ''}${x.rows.map(row).join('')}`;

/* names - имена бойцов для чтения вслух */
export const statsHtml = (A, B, names) => `<table class="vsw-stats">
    <thead class="vsw-read"><tr><th scope="col">${names[0]}</th><th scope="col">Характеристика</th><th scope="col">${names[1]}</th></tr></thead>
    ${versusStats(A, B)
      .map(g => `<tbody><tr class="vsw-group"><th colspan="3" scope="colgroup">${g.name}</th></tr>${g.parts.map(part).join('')}</tbody>`)
      .join('')}
  </table>`;
