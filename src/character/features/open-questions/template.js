/**
 * Разметка раздела «Что нужно решить».
 */
import { OPEN_QUESTIONS } from './questions.js';

export const questionsTemplate = `<section class="band cband last">
    <div class="in">
      <h2>Что нужно решить</h2>
      <div class="qa">
        ${OPEN_QUESTIONS.map(([q, p, a]) => `<div><h3>${q}</h3><p>${p}</p><p class="ad">${a}</p></div>`).join('')}
      </div>
    </div>
  </section>`;
