/**
 * Скопировать числа текстом и вставить обратно.
 */
import { overrideCount, setOverrides } from '../../../balance/overrides.js';
import { overridesToText, textToOverrides } from '../../../balance/share.js';
import { $ } from '../../../core/dom.js';
import { onFieldsChanged } from './edit.js';
import { renderWorkshop } from './view.js';

export function bindShare() {
  $('wcopy').onclick = async () => {
    const t = overridesToText();
    $('wtext').hidden = false;
    $('wapply').hidden = true;
    $('wta').value = t;
    $('wta').select();
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch (e) {
      try {
        ok = document.execCommand('copy');
      } catch (x) {}
    }
    $('wmsg').textContent = ok
      ? 'Скопировано. Вставь текст в чат, и эти числа станут правилами игры.'
      : 'Выдели текст ниже и скопируй. Вставь его в чат, и эти числа станут правилами игры.';
  };
  $('wpaste').onclick = () => {
    $('wtext').hidden = false;
    $('wapply').hidden = false;
    $('wta').value = '';
    $('wta').focus();
    $('wmsg').textContent = 'Вставь сюда текст, который раньше скопировала мастерская.';
  };
  $('wapply').onclick = () => {
    const o = textToOverrides($('wta').value);
    if (!o) {
      $('wmsg').textContent =
        'Не нашла чисел. Нужен весь текст целиком, вместе с последней строкой, которая начинается с #MMO.';
      return;
    }
    setOverrides(o);
    $('wtext').hidden = true;
    renderWorkshop();
    onFieldsChanged();
    $('wmsg').textContent = `Готово, изменено чисел: ${overrideCount()}.`;
  };
}
