/**
 * Разметка первого экрана.
 */

export const heroTemplate = `<section id="hero" class="band" style="padding-block:0">
    <svg id="scene" viewBox="0 0 1400 820" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    </svg><canvas id="gl" aria-hidden="true"></canvas>
    <div class="in">
      <div class="heroin">
        <div>
          <h1>Прогрессия шмота</h1>
          <p class="lead">Одиннадцать качеств, шесть источников вещей и один бюджет очков на все профессии. Жми на камни внизу: предмет меняется вместе с качеством, а мышью или пальцем его можно вращать.</p>
          <div class="what" aria-live="polite">
            <div id="qname">
            </div>
            <div id="qsub" class="stk">
            </div>
          </div>
          <div class="stk" id="qwhere">
          </div>
          <div class="kinds" id="kinds">
          </div>
        </div>
        <div id="artw">
          <svg id="art" viewBox="0 0 600 560" role="img" aria-label="Предмет выбранного качества">
          </svg>
        </div>
      </div>
      <div class="ladder" id="ladder">
      </div>
    </div>
  </section>`;
