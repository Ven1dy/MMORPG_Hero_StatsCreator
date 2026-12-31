/**
 * Просмотр одной 3D-модели: помост, свет, вращение, масштаб, смена модели. Общий для вещей и боссов.
 */
import { graphics, onGraphics } from '../../core/graphics.js';
import { makeRenderer } from '../create.js';
import { keepPace, limitDetail, restPace } from '../render/pace.js';
import { changeModel, removeModel } from './change.js';
import { drawFrame } from './frame.js';
import { bindOrbit } from './orbit.js';
import { makeView, resize, setEffects } from './view.js';

/* Быстрые нажатия подряд собирают только последнюю модель */
const SETTLE = 60;

/* canvas - холст, host - блок, по размеру которого он рисуется: принимает мышь, касания и клавиши. null, если WebGL 2 нет.
   У host класс on - модель на холсте, класс busy - следующая модель собирается.

   set(source) - показать модель. Обещание true - модель на холсте, false - за это время выбрана другая.
     Ошибка постройки уходит в обещание. source = {
       key - по нему видно, что модель та же,
       build: async ctx => THREE.Group; ctx = { uniforms: { t, px } для частиц, renderer, gone() - модель уже не нужна },
       view: { yaw, pitch - начальный поворот и наклон камеры, рад,
               height - сколько единиц модели по высоте вписать в кадр: нужно, если крылья или рога сильно выше тела,
               lift - просвет над помостом, доля высоты, sway - качаться на столько рад вместо полного оборота },
       group - у моделей одной группы поворот и масштаб сохраняются при смене,
       color - цвет подсветки и кольца помоста }
     Модель стоит лицом к +z. userData.tick у любой ее части - функции f(время, dt). userData.fx - в габариты не входит.
   show(on) - пауза, dispose() - освободить все вместе с холстом WebGL */
export function createViewer(canvas, host) {
  const renderer = makeRenderer(canvas);
  if (!renderer) return null;
  const view = makeView(canvas, host, renderer);
  let shown = true,
    seen = true,
    raf = 0,
    last = 0,
    timer = 0,
    turn = 0,
    skip = null,
    now = { key: null, done: null };
  const live = () => shown && seen && !view.dead && !document.hidden && !!view.model;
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
    if (!view.calm) wake();
  };
  /* без анимаций рисуется один кадр на событие */
  const wake = () => {
    if (raf || !live()) return;
    if (performance.now() - last > 200) {
      restPace(view.pace);
      last = performance.now();
    }
    raf = requestAnimationFrame(frame);
  };
  const redraw = () => {
    resize(view);
    if (live()) drawFrame(view, 0);
  };
  const fit = new ResizeObserver(redraw),
    sight = new IntersectionObserver(x => {
      seen = x.at(-1).isIntersecting;
      wake();
    }),
    free = [
      bindOrbit(view, wake),
      onGraphics(g => {
        view.detail = limitDetail(view.detail, g);
        setEffects(view, g.effects);
        redraw();
      }),
    ];
  fit.observe(host);
  sight.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', () => {
    view.dead = true;
    host.classList.remove('on', 'busy');
  });
  resize(view);

  async function change(source, mine) {
    const stale = () => mine !== turn || view.dead;
    try {
      if (!(await changeModel(view, source, stale))) return false;
      host.classList.add('on');
      wake();
      return true;
    } catch (e) {
      if (stale()) return false;
      now = { key: null, done: null };
      throw e;
    } finally {
      if (mine === turn) host.classList.remove('busy');
    }
  }

  return {
    set(source) {
      if (view.dead) return Promise.resolve(false);
      if (source.key === now.key) return now.done;
      const mine = ++turn;
      clearTimeout(timer);
      skip?.(false);
      host.classList.add('busy');
      const done = new Promise((ok, fail) => {
        skip = ok;
        timer = setTimeout(() => change(source, mine).then(ok, fail), view.model ? SETTLE : 0);
      });
      now = { key: source.key, done };
      return done;
    },
    show(on) {
      shown = !!on;
      wake();
    },
    dispose() {
      if (view.dead && !view.scene) return;
      turn++;
      clearTimeout(timer);
      skip?.(false);
      cancelAnimationFrame(raf);
      free.forEach(f => f());
      fit.disconnect();
      sight.disconnect();
      document.removeEventListener('visibilitychange', wake);
      host.classList.remove('on', 'busy');
      removeModel(view);
      view.dead = true;
      view.free();
      view.scene = null;
    },
    /* для проверок */ _view: view,
  };
}
