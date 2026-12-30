/**
 * Раздел «Открытые вопросы». Сами вопросы лежат в data/questions.js.
 */
import { $ } from '../../../core/dom.js';
import { QUESTIONS } from '../../data/questions.js';
import { answer, state } from '../../state.js';

/* Вопросы с вариантами и общий текст ответов для копирования */
export function renderQuestions() {
  $('qs').innerHTML = QUESTIONS.map(
    q => `<fieldset><legend>${q.q}</legend>
        <p>${q.p}</p>
        <div class="ans">
          ${q.o.map((o, i) => `<button data-ans="${q.id}-${i}" aria-pressed="${answer(q.id) === i}">${o}</button>`).join('')}
        </div>${q.live ? '<span class="live"><i class="ra ra-gears"></i>Меняет правила на странице</span>' : ''}</fieldset>`,
  ).join('');
  $('ans').value = QUESTIONS.map(
    (q, i) => `${i + 1}. ${q.q} ${q.o[answer(q.id)]}${!(state.ans[q.id] in q.o) ? ' (по умолчанию)' : ''}`,
  ).join('\n');
}
