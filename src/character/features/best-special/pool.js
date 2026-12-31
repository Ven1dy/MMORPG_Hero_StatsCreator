/**
 * Раздача боев фоновым потокам. Потоков нет или они сломались - бои считает страница, частями по несколько миллисекунд.
 */
import { makeSides, playFights } from '../../rules/best-special/fights.js';

/* Потоков самое большее; одно ядро всегда остается странице */
const MAX_WORKERS = 6;

/* Одна порция расчета на странице, мс, и боев между проверками времени */
const SLICE = 12;
const STEP = 4;

const pause = () => new Promise(r => setTimeout(r, 0));

/* play(задание) - обещание с числом побед, close() останавливает все. После close обещания не выполняются */
export function openPool(build, overrides) {
  const queue = [],
    workers = [];
  let closed = false,
    pageBusy = false;

  /* Очередь на странице: общая сборка и числа игры здесь уже есть */
  async function playHere() {
    if (pageBusy) return;
    pageBusy = true;
    await pause();
    const sides = makeSides(build);
    let end = performance.now() + SLICE;
    for (let job; !closed && (job = queue.shift()); ) {
      const { from, n } = job.task;
      let wins = 0;
      for (let i = 0; i < n && !closed; i += STEP) {
        wins += playFights(sides, { ...job.task, from: from + i, n: Math.min(STEP, n - i) });
        if (performance.now() < end) continue;
        await pause();
        end = performance.now() + SLICE;
      }
      if (!closed) job.done(wins);
    }
    pageBusy = false;
  }

  const next = w => {
    w.job = queue.shift();
    if (w.job) w.thread.postMessage(w.job.task);
  };

  /* Поток сломался: его задание вернется в очередь. Не осталось ни одного - считает страница */
  function drop(w) {
    if (!workers.includes(w)) return;
    workers.splice(workers.indexOf(w), 1);
    w.thread.terminate();
    if (w.job) queue.unshift(w.job);
    if (!workers.length) playHere();
    else workers.filter(x => !x.job).forEach(next);
  }

  function open() {
    const w = { thread: new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), job: null };
    w.thread.onmessage = ({ data }) => {
      const { done } = w.job;
      next(w);
      done(data);
    };
    w.thread.onerror = w.thread.onmessageerror = () => drop(w);
    w.thread.postMessage({ build, overrides });
    workers.push(w);
  }

  try {
    const count = globalThis.Worker ? Math.min(MAX_WORKERS, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) : 0;
    for (let i = 0; i < count; i++) open();
  } catch {
    /* потоки запрещены настройками браузера: очередь разберет страница */
  }

  return {
    play: task =>
      new Promise(done => {
        queue.push({ task, done });
        const free = workers.find(w => !w.job);
        if (free) next(free);
        else if (!workers.length) playHere();
      }),
    close() {
      closed = true;
      queue.length = 0;
      for (const w of workers.splice(0)) w.thread.terminate();
    },
  };
}
