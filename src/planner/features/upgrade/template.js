/**
 * Разметка мастера возвышения: место в панели «Персонаж и лут» вместо добычи и сумки, пока мастер открыт.
 */
import { masterSvg } from './master-svg.js';

export const upgradeTemplate = `<div class="sim-col sim-master" id="up" hidden>
          <div class="baghead">
            <h3>Мастер возвышения</h3>
            <button class="btn" data-leave="1">К добыче и сумке</button>
          </div>
          <p class="small">Мастер доводит до Celestial любую вещь, даже сюжетный хлам, профессия для этого не нужна. Выше нынешнего качества видна цена, ниже - только сравнение. Другую вещь выбери на герое или в сумке.</p>
          <div class="ladder" id="upl" role="group" aria-label="С каким качеством сравнить">
          </div>
          <div class="upg">
            <div class="npc">
              <div class="nw">${masterSvg}<div id="hold">
                </div>
              </div>
              <p class="say" id="upsay" aria-live="polite">
              </p>
            </div>
            <div id="upv">
            </div>
            <div id="pay">
            </div>
          </div>
        </div>`;
