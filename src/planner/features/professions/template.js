/**
 * Разметка раздела «Профессии».
 */

const sparks = Array.from(
  { length: 14 },
  (_, i) =>
    `<i style="left:${(i * 37 + 8) % 100}%;animation-delay:${-((i * 1.7) % 9)}s;animation-duration:${7 + (i % 5)}s"></i>`,
).join('');

export const professionsTemplate = `<section id="prof" class="band">
    <div class="in">
      <h2>Три ремесла</h2>
      <p class="lead">Опыта в ремеслах нет. Уровень ремесла поднимает шедевр: одна вещь нужной редкости и очки, их 50 на все три. Ранг ветки берется заданием: создать несколько вещей. Рангов на ремесло 10, поэтому одну ветку можно закрыть полностью, а вторую - до развилки на третьем ранге.</p>
      <div class="pf-tabs" id="pftabs">
      </div>
      <div class="pf-room" id="pfroom">
        <img alt="" decoding="async" loading="lazy">
        <canvas aria-hidden="true"></canvas>
        <div class="pf-room-cap" id="pfroomcap" aria-live="polite">
        </div>
      </div>
      <div class="pf-room-steps" id="pfroomsteps" role="group" aria-label="Посмотреть мастерскую на другом звании">
      </div>
      <div class="pf-track" id="pftrack">
      </div>
      <div class="pg">
        <div class="pf-sky" id="pfsky">
          <div class="pf-sparks" aria-hidden="true">${sparks}</div>
          <div id="pftree">
          </div>
        </div>
        <div>
          <div class="pf-node-card" id="pfnode" aria-live="polite">
          </div>
          <div class="pcard" id="pcard">
          </div>
          <div class="baghead">
            <h3 id="ptsl">
            </h3>
            <span class="small" id="ptsn"></span>
          </div>
          <div class="budget" id="budget">
          </div>
          <div class="presets" id="presets">
          </div>
        </div>
        <div class="pf-shop" id="pfshop">
        </div>
      </div>
    </div>
  </section>`;
