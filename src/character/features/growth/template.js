/**
 * Разметка таблицы «Как растет вещь»: раскрывается под «Настройкой вещи».
 */

export const growthTemplate = `<details class="grow">
        <summary>Как растет эта вещь: таблица по всем качествам</summary>
        <p class="lead">С Uncommon каждый ранг открывает по одной доп. характеристике, всего их бывает <span data-r="G.NL">4</span>. Дальше новых нет, растут эти: скорость атаки начинается с <span data-r="S1.as">1</span>%, а на Celestial дает <span data-r="S9.as">9</span>%. Уровень меняй ползунком на экране героя.</p>
        <h3 id="gname">
        </h3>
        <div class="gt0">
          <table id="gtab">
          </table>
        </div>
      </details>`;
