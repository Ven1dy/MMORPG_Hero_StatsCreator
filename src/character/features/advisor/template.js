/**
 * Раздел «Советы по сборке»: три подсказки вкладками - какая вещь, какая характеристика, какое особое свойство.
 */
import { bestItemTemplate } from '../best-item/template.js';
import { bestSpecialTemplate } from '../best-special/template.js';
import { statWorthTemplate } from '../stat-worth/template.js';
import { tabsHtml } from '../../ui/tabs.js';

export const advisorTemplate = `<section class="band cband" id="advisor">
    <div class="in">
      <h2>Советы по сборке</h2>
      ${tabsHtml('advisor', 'Какой совет', [
        ['item', 'Что надеть лучше', bestItemTemplate],
        ['stat', 'Что выгоднее усилить', statWorthTemplate],
        ['special', 'Какое особое свойство лучше', bestSpecialTemplate],
      ])}
    </div>
  </section>`;
