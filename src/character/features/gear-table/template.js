/**
 * Разметка раздела «Вся одежда в таблице».
 */

export const gearTableTemplate = `<section class="band cband">
    <div class="in">
      <h2>Вся одежда в таблице</h2>
      <p class="lead">Строка - вещь, столбец - что она дает. Самое большое число в столбце выделено. Нажми на вещь, чтобы выбрать ее.</p>
      <div class="gtbl-groups" id="gtblgroups" role="group" aria-label="Какие характеристики показать">
      </div>
      <p class="gtbl-note" id="gtblnote">
      </p>
      <div class="gtbl-box" id="gtblbox" role="region" aria-label="Таблица одежды" tabindex="0">
        <table class="gtbl" id="gtbl">
        </table>
      </div>
    </div>
  </section>`;
