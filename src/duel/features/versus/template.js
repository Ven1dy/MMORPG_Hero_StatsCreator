/**
 * Разметка сравнения бойцов: две кнопки под боем и окно с вкладками.
 */

const VIEWS = [
  ['stats', 'Статы'],
  ['gear', 'Шмот'],
];

export const versusButtons = `<div class="dgo2" role="group" aria-label="Сравнить бойцов">
          <button type="button" class="btn" data-versus="stats" aria-haspopup="dialog"><span>Сравнить статы</span></button>
          <button type="button" class="btn" data-versus="gear" aria-haspopup="dialog"><span>Сравнить шмот</span></button>
        </div>`;

export const versusWindow = `<div class="vsw-body">
    <div class="vsw-head">
      <h2 id="vswname">Сравнение бойцов</h2>
      <div class="htabs" role="group" aria-label="Что сравнить">
        ${VIEWS.map(([k, n]) => `<button type="button" data-vswtab="${k}" aria-controls="vswpane">${n}</button>`).join('')}
      </div>
      <button type="button" class="vsw-close" data-vswclose aria-label="Закрыть" title="Закрыть (Esc)">✕</button>
    </div>
    <div class="vsw-duo" id="vswduo">
    </div>
    <div class="vsw-pane" id="vswpane" tabindex="0" role="region" aria-labelledby="vswname">
    </div>
  </div>`;
