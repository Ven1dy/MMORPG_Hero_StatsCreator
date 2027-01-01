/**
 * Разметка вкладки «Оружие 50 уровня».
 */
import { kindWhere } from '../../ui/where.js';

export const weaponsTemplate = `<p class="lead">Пять равных по силе видов, и у каждого своя фишка. Поэтому на 50 уровне герои не бегают с одинаковым мечом: выбор зависит от того, как ты играешь. Нажми, чтобы взять в руки.</p>
      ${kindWhere('weapon')}
      <div class="wg" id="wgrid">
      </div>`;
