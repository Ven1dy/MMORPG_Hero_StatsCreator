/**
 * Разметка предмета выбранного качества: имя, виды, 3D и список, где это качество взять.
 */

export const heroTemplate = `<div id="hero">
        <svg id="scene" viewBox="0 0 1400 820" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        </svg><canvas id="gl" aria-hidden="true"></canvas>
        <div class="what" aria-live="polite">
          <div id="qname">
          </div>
          <div id="qsub" class="stk">
          </div>
        </div>
        <div class="kinds" id="kinds">
        </div>
        <div id="artw">
          <div id="art" role="img" aria-label="Предмет выбранного качества: его можно вращать">
          </div>
        </div>
        <div class="ways" id="ways" aria-live="polite">
        </div>
      </div>`;
