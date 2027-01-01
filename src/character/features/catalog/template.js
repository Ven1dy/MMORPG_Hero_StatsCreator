/**
 * Раздел «Каталог вещей»: оружие, сеты, вещи с боссов и четыре вида спутников вкладками.
 */
import { bossTemplate } from '../boss-items/template.js';
import { companionsTemplate } from '../companions/template.js';
import { setsTemplate } from '../sets/template.js';
import { weaponsTemplate } from '../weapons/template.js';
import { tabsHtml } from '../../ui/tabs.js';

export const catalogTemplate = `<section class="band cband" id="catalog">
    <div class="in">
      <h2>Каталог вещей</h2>
      ${tabsHtml('catalog', 'Какие вещи', [
        ['weapon', 'Оружие', weaponsTemplate],
        ['sets', 'Сеты', setsTemplate],
        ['boss', 'Вещи с боссов', bossTemplate],
        ['wings', 'Крылья', companionsTemplate('wings')],
        ['pet', 'Питомцы', companionsTemplate('pet')],
        ['mount', 'Скакуны', companionsTemplate('mount')],
        ['spirit', 'Духи', companionsTemplate('spirit')],
      ])}
    </div>
  </section>`;
