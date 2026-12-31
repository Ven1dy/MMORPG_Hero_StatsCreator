/**
 * Заглушка Three.js: любое обращение, в том числе к холсту, возвращает ту же заглушку. Нужна, чтобы прочитать списки моделей без видеокарты.
 */
import './browser.js';

const stub = new Proxy(function () {}, {
  get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : key === Symbol.iterator ? [][Symbol.iterator].bind([]) : stub),
  set: () => true,
  apply: () => stub,
  construct: () => stub,
});

window.THREE = stub;
window.Path2D = stub;
document.createElement = () => stub;
