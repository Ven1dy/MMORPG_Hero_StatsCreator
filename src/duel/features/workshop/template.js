/**
 * Разметка мастерской.
 */

export const workshopTemplate = `<section class="band cband" id="shop">
    <div class="in">
      <div class="whead">
        <h2>Мастерская</h2>
        <p class="lead">Здесь все числа игры. Меняй любое: и герой, и арена сразу считают по-новому. Исходные числа не теряются, вернуть можно каждое по отдельности или все сразу.</p>
      </div>
      <div class="wbody">
        <div class="wmenu">
          <input type="search" id="wq" placeholder="Найти число" aria-label="Найти число">
          <span>Что редактируем</span>
          <div class="wtabs" id="wtabs" role="group" aria-label="Что редактируем">
          </div>
        </div>
        <div class="wpane">
          <div class="wpane-top">
            <p class="wnote" id="wnote">
            </p>
            <div class="wtabs wcl" id="wcl" role="group" aria-label="Класс">
            </div>
          </div>
          <div class="wscroll" id="wscroll">
            <div class="wgrid2" id="wgrid2">
            </div>
          </div>
        </div>
      </div>
      <div class="wbar" id="wbar">
        <div class="wres" id="wres" aria-live="polite">
        </div>
        <label class="tg0"><input type="checkbox" id="dlive"><i></i><span class="lg">Считать сразу</span><span class="sm">Авто</span></label><button class="btn main" id="drun"><span>1000 боев</span></button><button class="btn" id="wup"><span>К арене</span></button>
      </div>
      <div class="wio">
        <button class="btn" id="wcopy"><span>Скопировать числа</span></button><button class="btn" id="wpaste"><span>Вставить числа</span></button><button class="btn" id="wzero"><span>Вернуть все исходные</span></button>
        <p id="wmsg" aria-live="polite">
        </p>
      </div>
      <div class="wtext" id="wtext" hidden>
        <textarea id="wta" rows="7" aria-label="Числа игры"></textarea><button class="btn main" id="wapply"><span>Применить</span></button>
      </div>
    </div>
  </section>`;
