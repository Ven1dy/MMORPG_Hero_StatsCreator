/**
 * Разметка окна вещи.
 */
import { QUALITY } from '../character/data/quality.js';
import { qualityGem } from '../character/ui/quality-gem.js';
import { graphicsPicker } from '../core/graphics-picker.js';

export const windowTemplate = `<div class="look3d-body">
    <div class="look3d-head">
      <div>
        <h2 id="look3dname"></h2>
        <p id="look3dq" aria-live="polite"></p>
      </div>
      <button type="button" class="look3d-close" data-look3dclose aria-label="Закрыть" title="Закрыть (Esc)">✕</button>
    </div>
    <div class="look3d-stage" id="look3dstage" tabindex="0" role="group" aria-label="3D-модель. Стрелки поворачивают, плюс и минус меняют масштаб, Home возвращает исходный вид">
      <img id="look3dstill" alt="">
      <canvas aria-hidden="true"></canvas>
      <p class="look3d-wait" id="look3dwait" role="status"></p>
    </div>
    <div class="look3d-gems" role="group" aria-label="Показать в другом качестве">
      ${QUALITY.map(([n, c], i) => `<button type="button" data-look3dq="${i}" style="--c:${c}" title="${n}" aria-label="${n}">${qualityGem(i)}</button>`).join('')}
    </div>
    <div class="look3d-foot">
      <p>Перетащи, чтобы повернуть. Колесо или щипок - масштаб, двойное нажатие - исходный вид.</p>
      ${graphicsPicker()}
    </div>
  </div>`;
