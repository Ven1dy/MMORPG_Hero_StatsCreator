/**
 * Подготовка холста для 3D до загрузки сцены.
 */
import { gpuFree } from './gpu-probe.js';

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

/* Ответ быстрее этого, мс, - видеокарта свободна */
const QUICK = 60;

/* Дождаться, пока видеокарта выполнит отправленное и освободится от других сцен страницы: до этого любой вопрос к ней
   останавливает страницу. Не дольше 5 с */
async function contextReady(gl) {
  const start = performance.now();
  for (let asked = start; asked - start < 5000 && !gl.isContextLost(); ) {
    const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let i = 0; i < 300 && !gl.isContextLost(); i++) {
      await pause(8);
      if (gl.getSyncParameter(mark, gl.SYNC_STATUS) === gl.SIGNALED) break;
    }
    gl.deleteSync(mark);
    const now = performance.now();
    if (asked !== start && now - asked < QUICK) return;
    asked = now;
  }
}

/* Проверки сцен страницы: () => true, пока видеокарта собирает их шейдеры */
const works = new Set();
export const watchWork = f => works.add(f);

/* Контекст, созданный последним: по его ответам видно, занята ли видеокарта */
let last = null;

/* Новый контекст ждет в очереди видеокарты за шейдерами прежних сцен и останавливает страницу до 1 с,
   поэтому создается после них. Скрытая вкладкой сцена узнает об этом не сразу и успевает отправить еще один шейдер:
   нужны 5 проверок подряд без работы. Не дольше 4 с */
async function othersDone() {
  for (let i = 0, free = 0; works.size && i < 160 && free < 5; i++) {
    free = [...works].some(f => f()) ? 0 : free + 1;
    await pause(25);
  }
  /* Первому холсту страницы спросить не у кого: видеокарту проверяет поток */
  await (last ? contextReady(last) : gpuFree());
}

/* Создать контекст холста заранее, пока загружаются модули сцены. antialias - как у рисовальщика сцены */
export async function warmCanvas(canvas, antialias = false) {
  await loaded;
  await othersDone();
  const gl = canvas.getContext('webgl2', { ...OPTIONS, antialias });
  if (!gl) return;
  last = gl;
  await contextReady(gl);
}
