/**
 * Разметка вкладки «Сеты».
 */
import { kindWhere } from '../../ui/where.js';

export const setsTemplate = `<p class="lead">По три на класс, пороги бонусов разные, как в Diablo 3. В сете 7 частей, поэтому даже полный оставляет место для вещи с босса. У сетовых вещей имморталки нет.</p>
      ${kindWhere('set')}
      <div class="sg" id="sgrid">
      </div>`;
