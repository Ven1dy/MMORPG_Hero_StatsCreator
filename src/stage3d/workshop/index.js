/**
 * 3D-мастерская ремесла: одна сцена на кузницу, бронную и стол ювелира. Комната собирается заново при смене звания.
 */
import { graphics } from '../../core/graphics.js';
import { makeRenderer } from '../create.js';
import { keepPace, restPace } from '../render/pace.js';
import { changeRoom } from './build.js';
import { drawFrame, makeView, resize } from './view.js';

/* canvas - холст, host - блок, по размеру которого он рисуется, onLost - браузер отобрал WebGL. null, если WebGL 2 нет.
   Пока комнаты нет на холсте, у host нет класса on: виден снимок под холстом.
   set(описание) - показать комнату, show(видно) - пауза вне экрана */
export function createWorkshop(canvas, host, onLost) {
  const renderer = makeRenderer(canvas);
  if (!renderer) return null;
  const view = makeView(canvas, host, renderer);
  let shown = false,
    raf = 0,
    last = 0,
    key = '',
    timer = 0,
    turn = 0,
    /* комната собирается, холст скрыт под снимком */ waiting = false;
  const live = () => shown && !document.hidden && view.room && !waiting;
  const frame = n => {
    raf = 0;
    if (!live()) return;
    const ms = n - last;
    last = n;
    const next = view.calm ? view.detail : keepPace(view.pace, view.detail, ms, graphics());
    if (next !== view.detail) {
      view.detail = next;
      resize(view);
    }
    drawFrame(view, view.calm ? 0 : Math.min(0.05, ms / 1000 || 0.016));
    if (!view.calm) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf || !live()) return;
    restPace(view.pace);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const fit = new ResizeObserver(() => {
    resize(view);
    if (view.room) drawFrame(view, 0);
  });
  fit.observe(host);
  document.addEventListener('visibilitychange', wake);
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect();
    if (e.pointerType === 'mouse' && !view.calm) view.mouse = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1];
  });
  host.addEventListener('pointerleave', () => (view.mouse = [0, 0]));
  canvas.addEventListener('webglcontextlost', () => {
    shown = false;
    view.dead = true;
    host.classList.remove('on');
    onLost?.();
  });
  resize(view);
  return {
    set(look) {
      const k = JSON.stringify(look);
      if (k === key) return;
      key = k;
      host.classList.remove('on');
      clearTimeout(timer);
      waiting = true;
      const mine = ++turn;
      /* сначала браузер показывает снимок. Быстрая смена званий собирает только последнюю комнату */
      timer = setTimeout(async () => {
        try {
          if (!(await changeRoom(view, look, () => view.calm && wake(), () => mine !== turn || view.dead))) return;
          waiting = false;
          host.classList.add('on');
          wake();
        } catch (e) {
          console.warn(e);
        }
      }, 60);
    },
    show(on) {
      shown = on;
      wake();
    },
    /* для съемки: холст w на h после n кадров */ shoot(w, h, n = 30) {
      resize(view, w, h, 1);
      for (let i = 0; i < n; i++) drawFrame(view, 1 / 30);
      return canvas.toDataURL('image/webp', 0.86);
    },
    ready: () => !waiting && !!view.room && !view.room.waits,
  };
}
