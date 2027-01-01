/**
 * Разметка раздела «Персонаж и лут»: добыча, сумка с карточкой вещи и герой со слотами в одной панели.
 */
import { dollTemplate } from '../../ui/doll.js';
import { upgradeTemplate } from '../upgrade/template.js';

const LOOT = `<div class="sim-col sim-loot">
          <h3>Добыча</h3>
          <div class="srcs" id="ssrc">
          </div>
          <div class="opt" id="sopt">
          </div>
          <div class="odds chance" id="chance">
          </div>
          <div class="go" id="sgo">
          </div>
          <ul id="log" aria-live="polite">
          </ul>
        </div>`;

const BAG = `<div class="sim-col sim-bag">
          <div>
            <div class="baghead">
              <h3>Сумка</h3>
              <span id="bagn" class="small"></span>
            </div>
            <div class="res" id="res">
            </div>
            <div id="bag">
            </div>
            <div class="bulk" id="bulk">
            </div>
          </div>
          <div id="card">
          </div>
        </div>`;

const HERO = `<div class="sim-col sim-hero" id="gear">
          <div class="baghead">
            <h3>Герой</h3>
            <div class="bulk">
              <button class="btn" id="best"><i class="ra ra-helmet"></i>Надеть лучшее</button><button class="btn" id="wipe" title="Вещи и ресурсы станут начальными, профессии и уровень останутся">Начать заново</button>
            </div>
          </div>
          ${dollTemplate}
          <div class="sim-extra">
            <div class="fams" id="fams" role="group" aria-label="Особые предметы">
            </div>
            <div class="power">
              <span>Сила<br>экипировки</span><b id="pw"></b>
            </div>
          </div>
        </div>`;

export const simulatorTemplate = `<section id="sim" class="band">
    <div class="in">
      <div class="sim-top">
        <h2>Персонаж и лут</h2>
        <p class="lead">Добыл вещь, надел лучшее, остальное разобрал на 30% ресурсов или продал торговцу. В сумке 30 мест, и когда она полная, лут не падает. Нажми на вещь: ее можно снять или возвысить у мастера до Celestial. Пустой слот у героя покажет, что в него надевают.</p>
      </div>
      <div class="sim-stage">
        ${LOOT}
        ${BAG}
        ${upgradeTemplate}
        ${HERO}
      </div>
    </div>
  </section>`;
