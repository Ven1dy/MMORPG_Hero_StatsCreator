/**
 * Разметка раздела «Проверка баланса»: тысяча боев выбранной пары и карта всех классов во вкладках.
 */
import { tabsHtml } from '../../../character/ui/tabs.js';
import { balanceMapTemplate } from '../balance-map/template.js';

const pairTemplate = `<p class="lead">Один бой решает удача: криты, уклонения, блоки. Тысяча боев той же пары показывает, кто сильнее на самом деле.</p>
      <div id="dmany" class="dmany">
      </div>
      <h3 class="bh">Журнал тестов</h3>
      <div id="dlog">
      </div>`;

export const testsTemplate = `<section class="band cband" id="checks">
    <div class="in">
      <h2>Проверка баланса</h2>
      ${tabsHtml('checks', 'Что проверить', [
        ['pair', 'Эта пара', pairTemplate],
        ['map', 'Все классы', balanceMapTemplate],
      ])}
    </div>
  </section>`;
