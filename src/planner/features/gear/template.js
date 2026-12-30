/**
 * Разметка раздела «Персонаж и слоты».
 */

export const gearTemplate = `<section id="gear" class="band">
    <div class="in">
      <h2>Персонаж и слоты</h2>
      <p class="lead">Основа взята из Classic Idle: 57 слотов, те же виды вещей, тот же герой и рисунки. Жми на любой слот: справа видно, что в него надевают и что для него уже есть в игре. Надетые крылья, плащ, броня и оружие сразу появляются на герое.</p>
      <div class="gg">
        <div class="frame">
          <h3>Персонаж</h3>
          <div class="pd" id="pd" style="margin-top:12px">
          </div>
        </div>
        <div class="frame">
          <h3>Украшения</h3>
          <div class="duo five" id="jw">
          </div>
          <h3>Компаньоны</h3>
          <div class="duo" id="cp">
          </div>
        </div>
        <div class="frame">
          <div id="gd1" aria-live="polite">
          </div>
        </div>
      </div>
      <div class="frame gt">
        <h3>Особые предметы</h3>
        <p class="small" style="margin-top:4px">Пять семейств по пять мест. Их сила пока взята как пятая часть обычной вещи.</p>
        <div class="fams" id="fams">
        </div>
      </div>
      <div class="frame gt">
        <h3>Инструменты профессий</h3>
        <p class="small" style="margin-top:4px">Ускоряют добычу и ремесло, боевых статов не дают. В Classic Idle места уже есть, а сама механика отложена, поэтому здесь они тоже пустые.</p>
        <div class="tools" id="tools">
        </div>
      </div>
      <div class="frame gt">
        <h3>Материалы вещей в Classic Idle</h3>
        <p class="small" style="margin-top:4px">Уровень вещи задает материал. Потолок там 80, а у нас 50, поэтому лестницу придется сжать или часть материалов убрать.</p>
        <div class="mats" id="mats">
        </div>
      </div>
    </div>
  </section>`;
