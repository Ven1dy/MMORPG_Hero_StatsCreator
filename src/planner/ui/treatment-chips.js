/**
 * Кнопки выбора заточки или подкладки для крафта: общие для симулятора и раздела профессий.
 */
import { PROPS } from '../data/props.js';
import { TREATMENTS } from '../data/treatments.js';
import { chosenTreatment, treatmentOptions } from '../rules/treatments.js';

/* k - ремесло, i - ветка. Значение кнопки: ремесло-свойство, без свойства - ничего не наносить */
export const treatmentChips = (k, i) => {
  const now = chosenTreatment(k, i);
  return `<div class="pf-chips">
      <button data-trt="${k}-" aria-pressed="${now === undefined}">${TREATMENTS[k].none}</button>
      ${treatmentOptions(k, i)
        .map(
          o =>
            `<button data-trt="${k}-${o.p}" aria-pressed="${now === o.p}"><i class="ra ra-${o.i}"></i>${PROPS[k][o.p]}</button>`,
        )
        .join('')}
    </div>`;
};
