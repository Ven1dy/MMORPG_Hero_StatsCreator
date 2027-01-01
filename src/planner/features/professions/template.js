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
      <p class="lead">Выбери ремесло. Слева его мастерская: она меняется со званием, а звание поднимает шедевр. Справа дерево навыков: наведи на узел, чтобы узнать, что он дает, и щелкни, чтобы взять. Рангов на ремесло 10: хватит на одну полную ветку и вторую до третьего ранга.</p>
      <div class="pf-tabs" id="pftabs">
      </div>
      <div class="pf-stage">
        <div class="pf-side">
          <div class="pf-room" id="pfroom">
            <img alt="" decoding="async" loading="lazy">
            <canvas aria-hidden="true"></canvas>
            <div class="pf-room-cap" id="pfroomcap" aria-live="polite">
            </div>
          </div>
          <div class="pf-path" id="pfpath" role="group" aria-label="Звания ремесла: посмотреть мастерскую">
          </div>
          <div class="pcard" id="pcard">
          </div>
          <div class="pf-sum" id="pfsum">
          </div>
        </div>
        <div class="pf-sky" id="pfsky">
          <div class="pf-sparks" aria-hidden="true">${sparks}</div>
          <div class="pf-tree" id="pftree">
          </div>
          <p class="pf-note">Щелчок засчитывает вещи без цены, чтобы проверить ветку. Крафт за ресурсы - в разделе «Персонаж и лут».</p>
        </div>
      </div>
      <div class="pg">
        <div class="pf-shop" id="pfshop">
        </div>
        <div>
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
      </div>
      <div class="pf-node-card" id="pftip" popover="manual" role="dialog" aria-label="Навык ремесла">
      </div>
    </div>
  </section>`;
