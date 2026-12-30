/**
 * Разметка первого экрана: класс, сцена с героем, слоты, ползунки.
 */

export const stageTemplate = `<section class="stage" id="cstage">
    <canvas id="cgl" aria-hidden="true"></canvas>
    <div class="sgrid0">
      <div class="lft">
        <div class="ccls" id="ccls" role="group" aria-label="Класс">
        </div>
        <div class="race">
          <span>Раса</span>
          <div id="crace" role="group" aria-label="Раса">
          </div>
        </div>
        <p class="rb" id="crb">
        </p>
        <div class="gp" id="ccard">
        </div>
      </div>
      <div class="mid0">
        <header>
          <h1 id="cname">
          </h1>
          <p id="cdesc">
          </p>
          <p class="pw0">Сила героя <b id="cpow"></b>
          </p>
        </header>
        <div class="hb">
          <div class="cv" id="cl">
          </div>
          <div id="cbox">
            <img id="cimg" alt="Герой выбранного класса">
          </div>
          <div class="cv" id="cr">
          </div>
        </div>
        <div class="ch" id="cb">
        </div>
        <div class="gp ctl">
          <label for="clv">Уровень <b id="clvo"></b></label><input type="range" id="clv" min="1" max="50">
          <div class="ql">
            <span>Весь шмот: <b id="cqn"></b></span>
            <div class="iq" id="cq" role="group" aria-label="Качество всего шмота">
            </div>
          </div>
          <div class="pre" id="cpre" role="group" aria-label="Сборка">
          </div>
          <p class="crul" id="crul" hidden>
          </p>
        </div>
      </div>
      <div class="gp rgt" id="cstat">
      </div>
    </div>
  </section>`;
