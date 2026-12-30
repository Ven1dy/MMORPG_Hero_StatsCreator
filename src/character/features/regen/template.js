/**
 * Разметка раздела «Восстановление раз в 10 секунд».
 */

export const regenTemplate = `<section class="band cband">
    <div class="in">
      <h2>Восстановление раз в 10 секунд</h2>
      <p class="lead">Здоровье и мана приходят порциями. Полный запас с нуля возвращается примерно за <span data-r="G.FULL">15</span> минут, каким бы большим он ни был: у воина порция больше, но и восстанавливать ему больше. Чуть ускорить это может только бижутерия.</p>
      <div class="rg">
        <div class="frame">
          <svg id="rsvg" viewBox="0 0 900 270" role="img" aria-label="Три класса восстанавливают здоровье с нуля за одинаковое время">
          </svg>
        </div>
        <div id="rtxt">
        </div>
      </div>
      <p class="rw" id="rwarn">
      </p>
    </div>
  </section>`;
