/**
 * Разметка дороги от 1 до 50 уровня: панорама с ползунком поверх и заголовок экрана.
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

export const roadTemplate = `<div id="road" class="land">
      <svg id="map" aria-hidden="true"></svg>
      <div class="veil"></div>
      <div class="motes" aria-hidden="true">${motes}</div>
      <input type="range" id="lv" min="1" max="50" aria-label="Уровень героя">
      <svg id="marks" aria-hidden="true"></svg>
      <div class="road-head">
        <h1>Прогрессия шмота</h1>
        <p>Тяни героя по дороге: таблица ниже сразу меняется. Кристаллы - сюжетные награды.</p>
      </div>
    </div>`;
