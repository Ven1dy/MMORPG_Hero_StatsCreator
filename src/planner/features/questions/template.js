/**
 * Разметка раздела «Что еще нужно решить».
 */

export const questionsTemplate = `<section id="ask" class="band">
    <div class="in">
      <h2>Что еще нужно решить</h2>
      <p class="lead">Выбранный ответ сразу меняет симулятор и профессии там, где есть пометка. Отметь варианты и скопируй итог.</p>
      <div class="book">
        <div class="tome">
          <div class="qs" id="qs">
          </div>
        </div>
      </div>
      <div class="copy">
        <button class="btn main" id="copy"><i class="ra ra-quill-ink"></i>Скопировать ответы</button><span id="copied" class="small" aria-live="polite"></span>
      </div>
      <textarea id="ans" readonly aria-label="Итог ответов" style="margin-top:14px"></textarea>
    </div>
  </section>`;
