/**
 * Раздел «Каталог вещей»: оружие, сеты, вещи с боссов вкладками.
 */
import { bossTemplate } from '../boss-items/template.js';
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
      ])}
    </div>
  </section>`;
