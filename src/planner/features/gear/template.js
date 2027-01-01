/**
 * Разметка раздела «Персонаж и слоты».
 */
import { dollTemplate } from '../../ui/doll.js';

export const gearTemplate = `<section id="gear" class="band">
    <div class="in">
      <h2>Персонаж и слоты</h2>
      <p class="lead">Основа взята из Classic Idle: 26 слотов, те же виды вещей. Жми на любой слот: справа видно, что в него надевают и что для него уже есть в игре. У каждого качества своя броня, оружие и украшения: надетая вещь сразу видна на герое.</p>
      <div class="gg">
        <div class="frame">
          <h3>Персонаж</h3>
          ${dollTemplate('gear')}
        </div>
        <div class="frame">
          <div id="gd1" aria-live="polite">
          </div>
        </div>
      </div>
      <div class="frame gt">
        <h3>Особые предметы</h3>
        <p class="small" style="margin-top:4px">По одному месту на каждый вид. По силе это обычные вещи.</p>
        <div class="fams" id="fams">
        </div>
      </div>
    </div>
  </section>`;
