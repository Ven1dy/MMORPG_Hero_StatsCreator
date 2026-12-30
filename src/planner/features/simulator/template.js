/**
 * Разметка раздела «Симулятор лута».
 */

export const simulatorTemplate = `<section id="sim" class="band">
    <div class="in">
      <h2>Симулятор лута</h2>
      <p class="lead">Полный цикл: добыл вещь, надел лучшее, остальное разобрал на 30% ресурсов или продал торговцу. В сумке 30 мест, и когда она полная, лут не падает.</p>
      <div class="simg">
        <div class="frame">
          <h3>Добыча</h3>
          <div class="srcs" id="ssrc">
          </div>
          <div class="opt" id="sopt">
          </div>
          <div class="odds chance" id="chance">
          </div>
          <div class="go" id="sgo">
          </div>
          <ul id="log" aria-live="polite">
          </ul>
        </div>
        <div class="frame">
          <div class="baghead">
            <h3>Сумка</h3>
            <span id="bagn" class="small"></span>
          </div>
          <div class="res" id="res">
          </div>
          <div id="bag">
          </div>
          <div id="card">
          </div>
          <div class="bulk" id="bulk">
          </div>
        </div>
        <div class="frame">
          <h3>Герой</h3>
          <div class="dollw">
            <div id="doll" class="fig" role="img" aria-label="Герой в надетой экипировке">
            </div>
            <div>
              <div class="worn" id="worn">
              </div>
              <div class="power">
                <span>Сила экипировки</span><b id="pw"></b>
              </div>
              <div class="bulk">
                <button class="btn" id="best"><i class="ra ra-helmet"></i>Надеть лучшее</button><button class="btn" id="wipe">Начать заново</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
