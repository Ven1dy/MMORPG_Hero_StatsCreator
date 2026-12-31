/**
 * Подготовка холста для 3D до загрузки сцены.
 */

/* Свойства холста те же, что запросит three.js r152: на том же холсте браузер отдаст ему уже готовый контекст */
const OPTIONS = {
  alpha: true,
  depth: true,
  stencil: true,
  antialias: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: 'high-performance',
  failIfMajorPerformanceCaveat: false,
};

/* Видеокарта готовит контекст около секунды. Вызов заранее совмещает это время с загрузкой модулей сцены */
export const warmCanvas = canvas => void canvas.getContext('webgl2', OPTIONS);
