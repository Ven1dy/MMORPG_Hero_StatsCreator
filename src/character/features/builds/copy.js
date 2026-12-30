/**
 * Показать текст сборки и положить его в буфер обмена.
 */
import { ui } from './store.js';
import { $ } from '../../../core/dom.js';

export async function copyText(text) {
  const ta = $('bldta');
  $('bldbox').hidden = false;
  ta.value = text;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (e) {
    ta.focus();
    ta.select();
    try {
      ok = document.execCommand('copy');
    } catch (x) {
      /* копировать придется вручную */
    }
  }
  ui.msg = ok
    ? 'Скопировано. Этот текст можно отправить другому: кнопка «Вставить из текста» вернет из него сборку.'
    : 'Выдели текст ниже и скопируй его.';
  $('bldmsg').textContent = ui.msg;
}
