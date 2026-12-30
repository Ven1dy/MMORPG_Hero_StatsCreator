/**
 * Ввод в разделе «Мои сборки»: новое имя и выбор двух сборок для сравнения.
 */
import { renderBuildCompare } from './compare-view.js';
import { builds, ui } from './store.js';
import { $ } from '../../../core/dom.js';

/* Enter в поле имени нажимает кнопку сохранения сам, здесь только отмена отправки формы */
export function bindBuilds() {
  $('bldform').addEventListener('submit', e => e.preventDefault());
  $('bldlist').addEventListener('input', e => {
    if (e.target.id === 'bldren' && ui.rename) ui.rename.text = e.target.value;
  });
  $('bldlist').addEventListener('keydown', e => {
    if (e.target.id !== 'bldren' || (e.key !== 'Enter' && e.key !== 'Escape')) return;
    e.preventDefault();
    document.querySelector(`[data-c="bld:${e.key === 'Enter' ? 'named' : 'keep'}:${ui.rename?.id}"]`)?.click();
  });
  for (const k of ['a', 'b'])
    $('bld' + k).addEventListener('change', e => {
      ui[k] = e.target.value;
      renderBuildCompare(builds);
    });
}
