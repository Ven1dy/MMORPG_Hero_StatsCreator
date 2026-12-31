/**
 * Разметка раздела «Где какое качество падает»: таблица, пояснение, мировые боссы.
 */

export const sourcesTemplate = `<section id="src" class="band">
    <div class="in">
      <h2>Где какое качество падает</h2>
      <p class="lead">Залитая ячейка - правило из идеи. Пунктир - черновая граница, ее еще нужно утвердить.</p>
      <div class="mx" id="mx">
      </div>
      <div id="srcinfo" class="stk" aria-live="polite">
      </div>
      <div class="foes" id="foes">
        <div class="foe-tabs" id="foetabs" role="group" aria-label="Мировые боссы">
        </div>
        <div class="foe-view" id="foeview" role="img">
          <img alt="" width="1040" height="616" loading="lazy" decoding="async">
          <canvas></canvas>
        </div>
        <div class="foe-card" id="foecard" aria-live="polite">
        </div>
      </div>
    </div>
  </section>`;
