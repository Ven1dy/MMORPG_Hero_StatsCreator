/**
 * Разметка раздела «Настройка вещи»: выбор слота, сама вещь и панель «Было - стало», ниже таблица роста.
 */
import { growthTemplate } from '../growth/template.js';

export const itemPropsTemplate = `<section class="band cband" id="iprops">
    <div class="in">
      <h2>Настройка вещи</h2>
      <p class="lead">Выбери слот и поменяй вещь: качество, тип брони и каждую доп. характеристику, а у щита, пояса, плаща, рюкзака и бижутерии еще и особое свойство. Блок "Было - стало" показывает, что изменится у героя. Одну и ту же характеристику можно поставить не больше чем на <span data-r="G.SAME">6</span> вещей.</p>
      <div class="gsl" id="ipslots" role="group" aria-label="Слот">
      </div>
      <div class="ipgrid">
        <div class="gp ipmain" id="ipitem">
        </div>
        <aside class="gp ipdiff" id="ipdiff" aria-label="Было - стало" aria-live="polite" tabindex="0">
        </aside>
      </div>
      ${growthTemplate}
    </div>
  </section>`;
