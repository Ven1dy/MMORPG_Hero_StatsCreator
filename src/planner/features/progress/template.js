/**
 * Разметка экрана «Прогрессия»: сверху дорога с уровнем, под ней таблица качеств и предмет или мировые боссы.
 */
import { heroTemplate } from '../hero/template.js';
import { roadTemplate } from '../road/template.js';
import { foesTemplate, sourcesTemplate } from '../sources/template.js';

export const progressTemplate = `<section id="prog" class="band">
    ${roadTemplate}
    <div class="board" id="board">
      ${sourcesTemplate}
      ${heroTemplate}
      ${foesTemplate}
    </div>
  </section>`;
