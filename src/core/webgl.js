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

const pause = ms => new Promise(r => setTimeout(r, ms));

/* Сразу после загрузки видеокарта занята картинками страницы: контекст в это время создается 0,3-0,9 с и останавливает
   страницу, а через 600 мс обычно в несколько раз быстрее. Картинка может не загрузиться, поэтому ждать дольше 4 с не нужно */
const loaded = new Promise(ok => {
  if (typeof document === 'undefined' || document.readyState === 'complete') return ok();
  addEventListener('load', () => ok(pause(600)));
  setTimeout(ok, 4000);
});

/* Дождаться, пока видеокарта выполнит отправленное: до этого любой вопрос к ней останавливает страницу. Не дольше 5 с */
async function contextReady(gl) {
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  for (let i = 0; i < 300 && !gl.isContextLost(); i++) {
    await pause(16);
    if (gl.getSyncParameter(mark, gl.SYNC_STATUS) === gl.SIGNALED) break;
  }
  gl.deleteSync(mark);
}

/* Создать контекст холста заранее, пока загружаются модули сцены. antialias - как у рисовальщика сцены */
export async function warmCanvas(canvas, antialias = false) {
  await loaded;
  const gl = canvas.getContext('webgl2', { ...OPTIONS, antialias });
  if (gl) await contextReady(gl);
}
