/**
 * Разметка раздела «Мастер возвышения».
 */
import { masterSvg } from './master-svg.js';

export const upgradeTemplate = `<section id="up" class="band">
    <div class="in">
      <h2 id="uph">Мастер возвышения</h2>
      <p class="lead">Любой игрок может довести любую вещь, даже сюжетный хлам, до Celestial. Профессия для этого не нужна. Кладешь ее на алтарь, добавляешь ресурсы, и мастер еще до оплаты показывает, какой она станет. Выбери вещь, а потом любой камень качества: выше нынешнего увидишь еще и цену, ниже - только сравнение.</p>
      <div class="strip" id="ups" role="group" aria-label="Вещи для улучшения">
      </div>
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
        <div class="frame">
          <div id="upv">
          </div>
        </div>
        <div class="frame">
          <div id="pay">
          </div>
        </div>
      </div>
    </div>
  </section>`;
