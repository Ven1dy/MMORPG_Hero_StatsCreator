/**
 * Разметка раздела «Что надеть лучше».
 */

export const bestItemTemplate = `<section class="band cband" id="bibox">
    <div class="in">
      <h2>Что надеть лучше</h2>
      <p class="lead">Сайт перебирает варианты вещей и характеристик и показывает, какая замена усилит героя больше всего. Качество вещей, уровень и класс остаются твоими.</p>
      <div class="bi-set" id="biset">
      </div>
      <p class="bi-note" id="binote"></p>
      <div class="bi-state">
        <p id="bistate" role="status"></p>
        <button class="btn" type="button" id="biundo" data-c="bestUndo" hidden></button>
      </div>
      <div id="biout" aria-busy="true">
      </div>
      <p class="bi-note">Оценка усредненная: без случайности, бега, маны, контроля и толпы. Характеристики, которые нужны только для этого, подбор считает бесполезными и заменяет. Особые свойства вещей оценка тоже не учитывает и оставляет выбранные тобой: их сравнивает следующий раздел. Точный ответ дают бои на вкладке «Арена».</p>
    </div>
  </section>`;
