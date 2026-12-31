/**
 * Разметка раздела «Какое особое свойство лучше».
 */

export const bestSpecialTemplate = `<section class="band cband" id="bspbox">
    <div class="in">
      <h2>Какое особое свойство лучше</h2>
      <p class="lead">Твой герой в своих вещах проводит тысячи боев: сначала без особых свойств, потом с каждым по очереди. Ответ показывает, на сколько больше побед дает каждое свойство.</p>
      <div class="bsp-set" id="bspset">
      </div>
      <div class="bsp-bar">
        <button class="btn main" type="button" id="bsprun" data-c="bspRun">Провести бои</button>
        <button class="btn" type="button" id="bspall" data-c="bspAll" hidden>Поставить лучшие на все вещи</button>
        <button class="btn" type="button" id="bspundo" data-c="bspUndo" hidden>Вернуть прежние свойства</button>
        <p id="bspstate" role="status"></p>
      </div>
      <div id="bspout">
      </div>
      <p class="bsp-note">Противники твоего уровня, у каждого класса четыре набора вещей. Их силу сайт подгоняет так, чтобы без свойств ты побеждал примерно в половине боев. Все бои один на один: для боссов и группы ответ может быть другим. «Походная кухня» и «Двойное дно» в таком бою не действуют, поэтому здесь их нет.</p>
    </div>
  </section>`;
