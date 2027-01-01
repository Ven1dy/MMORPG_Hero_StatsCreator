/**
 * Разметка вкладки одного вида спутников: крылья, питомцы, скакуны или духи.
 */
import { kindWhere } from '../../ui/where.js';

export const companionsTemplate = kind => `<p class="lead">Подходят любому классу. Каждый удваивает одну свою характеристику и умеет что-то особенное.</p>
      ${kindWhere('companion')}
      <div class="cog" id="co-${kind}">
      </div>`;
