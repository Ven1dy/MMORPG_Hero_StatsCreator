/**
 * Копирование ответов.
 */
import { $ } from '../../../core/dom.js';

export function bindQuestions() {
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('ans').value);
      $('copied').textContent = 'Скопировано';
    } catch (e) {
      $('ans').focus();
      $('ans').select();
      $('copied').textContent = 'Текст выделен: нажми Ctrl+C';
    }
  };
}
