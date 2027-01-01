/**
 * Проверка из фонового потока, свободна ли видеокарта. Пока она занята, ответа ждет поток, а страница работает.
 */

/* Ответ быстрее этого, мс, - видеокарта свободна */
const QUICK = 60;

/* Дольше этого, мс, не ждать */
const LIMIT = 5000;

/* Код потока: создает маленький холст и спрашивает видеокарту, пока она не ответит быстро */
const CODE = `
const gl = new OffscreenCanvas(1, 1).getContext('webgl2');
for (const start = performance.now(); gl && performance.now() - start < ${LIMIT}; ) {
  const asked = performance.now();
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  if (performance.now() - asked < ${QUICK}) break;
}
gl?.getExtension('WEBGL_lose_context')?.loseContext();
postMessage(0);
`;

/* Обещание: видеокарта свободна или проверить нельзя */
export function gpuFree() {
  if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') return Promise.resolve();
  return new Promise(ok => {
    const url = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' })),
      worker = new Worker(url),
      done = () => {
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        ok();
      },
      timer = setTimeout(done, LIMIT);
    worker.onmessage = worker.onerror = done;
  });
}
