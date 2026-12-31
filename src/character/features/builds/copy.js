/**
 * Показать текст или ссылку сборки и положить в буфер обмена.
 */
import { ui } from './store.js';
import { $ } from '../../../core/dom.js';

const TEXT_OK =
  'Скопировано. Этот текст можно отправить другому: кнопка «Вставить из текста» вернет из него сборку.';

/* Открыть поле под именем новой сборки. kind: copy - текст, link - ссылка */
function openBox(kind, text) {
  ui.box = kind;
  $('bldtal').textContent = kind === 'link' ? 'Ссылка на сборку' : 'Текст сборки';
  $('bldapply').hidden = true;
  $('bldbox').hidden = false;
  $('bldta').value = text;
}

/* ok - сообщение об успехе; quiet - поле открывается, только если скопировать не вышло. Возвращает, получилось ли */
export async function copyText(text, { kind = 'copy', ok = TEXT_OK, quiet = false } = {}) {
  const ta = $('bldta'),
    from = document.activeElement;
  let done = false;
  if (!quiet) openBox(kind, text);
  try {
    await navigator.clipboard.writeText(text);
    done = true;
  } catch (e) {
    openBox(kind, text);
    ta.focus({ preventScroll: quiet });
    ta.select();
    try {
      done = document.execCommand('copy');
    } catch (x) {
      /* копировать придется вручную */
    }
    if (quiet && done) {
      ui.box = '';
      $('bldbox').hidden = true;
      from?.focus({ preventScroll: true });
    } else if (quiet) ta.scrollIntoView({ block: 'center' });
  }
  if (quiet && done) return true;
  ui.msg = done ? ok : `Выдели ${kind === 'link' ? 'ссылку' : 'текст'} ниже и скопируй.`;
  $('bldmsg').textContent = ui.msg;
  return done;
}
