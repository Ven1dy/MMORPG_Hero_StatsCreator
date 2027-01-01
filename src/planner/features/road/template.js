/**
 * Разметка раздела «Путь от 1 до 50 уровня»: панорама с ползунком поверх и плашки силы вещей.
 */

/* Огоньки над краями: [вид, сколько, левый край и ширина полосы в процентах] */
const MOTES = [
  ['firefly', 7, 8, 20],
  ['snow', 12, 60, 18],
  ['ember', 9, 80, 9],
];

/* Места и задержки повторяемые: 0,618 раскидывает точки ровно */
const motes = MOTES.map(([kind, n, left, width]) =>
  Array.from({ length: n }, (_, i) => `<i class="mote ${kind}" style="left:${(left + ((i * 0.618) % 1) * width).toFixed(1)}%;animation-delay:-${((i * 1.37) % 7).toFixed(1)}s"></i>`).join(''),
).join('');

export const roadTemplate = `<section id="road" class="band">
    <div class="land">
      <svg id="map" aria-hidden="true"></svg>
      <div class="veil"></div>
      <div class="motes" aria-hidden="true">${motes}</div>
      <input type="range" id="lv" min="1" max="50" aria-label="Уровень героя">
      <svg id="marks" aria-hidden="true"></svg>
      <div class="road-head">
        <h2>Путь от 1 до 50 уровня</h2>
        <p>Тяни героя по дороге. Кристаллы - сюжетные награды.</p>
      </div>
    </div>
    <div class="in">
      <div class="pow" id="pow">
      </div>
      <p class="small pow-note">Числа - сила вещей на этом уровне: уровень вещи × качество, от 1,0 у Broken до 3,0 у Celestial. Квесты и мобы × 0,8, крафт × 1,3. Формула черновая.</p>
    </div>
  </section>`;
