/**
 * Разметка раздела «Колесо профессий».
 */

export const professionsTemplate = `<section id="prof" class="band">
    <div class="in">
      <h2>Колесо профессий</h2>
      <p class="lead">До 10 уровня любая профессия качается бесплатно. Дальше опыт упирается в кап, и поднять его можно только очками. Очки дает уровень героя: к 50 уровню их 50 на все профессии, а путь одной до 50 съедает три четверти. У оружейника, бронника и ювелира есть по три ветки: они растут от крафта своих вещей. Уровень ремесла открывает редкости до Epic, для Legendary и выше нужен еще ранг ветки. Остальные ранги дают пассивные бонусы.</p>
      <div class="pg">
        <svg id="wheel" role="group" aria-label="Колесо профессий">
        </svg>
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
          <div class="chips" id="chips">
          </div>
          <div class="pcard" id="pcard">
          </div>
        </div>
      </div>
    </div>
  </section>`;
