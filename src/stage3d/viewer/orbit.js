/**
 * Управление просмотром: мышь, касания, колесо, щипок, клавиши и медленный оборот без участия человека.
 */
import { clamp } from '../../core/math.js';

const ZOOM = [0.35, 1.35],
  PITCH = [-0.12, 1.05],
  /* рад/с оборота и сколько секунд после касания стол ждет */
  SPIN = 0.32,
  REST = 2.5;

/* Поворот к началу. fresh - первая модель: следующие сохраняют поворот и масштаб, чтобы их было удобно сравнивать */
export function startOrbit(view, { yaw = -0.45, pitch = 0.16, sway = 0 }, fresh) {
  const home = { yaw, pitch, sway };
  if (!fresh && view.orbit && view.orbit.home.yaw === yaw && view.orbit.home.pitch === pitch) {
    view.orbit.home = home;
    return;
  }
  view.orbit = { home, yaw, pitch, zoom: 1, shift: [0, 0], speed: 0, rest: 0, phase: 0, held: false };
}

export function moveOrbit(view, dt) {
  const o = view.orbit;
  if (o.held) return;
  o.yaw += o.speed * dt;
  o.speed *= Math.exp(-dt * 4);
  if (view.calm || (o.rest -= dt) > 0) return;
  if (!o.home.sway) return void (o.yaw += SPIN * dt);
  /* вещь с одной лицевой стороной качается возле начального поворота */
  o.phase += dt * 0.5;
  const turn = o.home.yaw + Math.sin(o.phase) * o.home.sway,
    full = Math.PI * 2;
  o.yaw += (((((turn - o.yaw) % full) + full * 1.5) % full) - full / 2) * Math.min(1, dt * 2);
}

/* Масштаб k раз к точке кадра [x, y] от -1 до 1 */
function zoomTo(view, k, x = 0, y = 0) {
  const o = view.orbit,
    z = clamp(o.zoom * k, ...ZOOM),
    room = Math.max(0, 1 - z);
  o.shift = [clamp(o.shift[0] + x * (o.zoom - z), -room, room), clamp(o.shift[1] + y * (o.zoom - z), -room, room)];
  o.zoom = z;
}

function turnBy(o, x, y) {
  o.yaw += x;
  o.pitch = clamp(o.pitch + y, ...PITCH);
}

const KEYS = {
  ArrowLeft: v => turnBy(v.orbit, -0.16, 0),
  ArrowRight: v => turnBy(v.orbit, 0.16, 0),
  ArrowUp: v => turnBy(v.orbit, 0, 0.09),
  ArrowDown: v => turnBy(v.orbit, 0, -0.09),
  '+': v => zoomTo(v, 0.88),
  '=': v => zoomTo(v, 0.88),
  '-': v => zoomTo(v, 1.14),
  Home: v => startOrbit(v, v.orbit.home, true),
};

/* wake() - нарисовать кадр. Возвращает функцию отписки */
export function bindOrbit(view, wake) {
  const { host } = view,
    points = new Map(),
    off = new AbortController();
  let gap = 0,
    stamp = 0;
  const act = f => {
    if (!view.orbit) return;
    f();
    view.orbit.rest = REST;
    wake();
  };
  const on = (names, f, o) => names.split(' ').forEach(n => host.addEventListener(n, f, { signal: off.signal, ...o }));
  const place = (x, y) => {
    const r = host.getBoundingClientRect();
    return [((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2];
  };
  /* страницу можно листать пальцем поверх сцены, если сама страница не решила иначе */
  if (getComputedStyle(host).touchAction === 'auto') host.style.touchAction = 'pan-y';
  if (!host.hasAttribute('tabindex')) host.tabIndex = 0;
  const pinch = () => {
    const [a, b] = [...points.values()];
    return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  on('pointerdown', e => {
    if (e.target.closest('button,a') || e.button) return;
    points.set(e.pointerId, [e.clientX, e.clientY]);
    host.setPointerCapture(e.pointerId);
    if (points.size === 2) [gap] = pinch();
    act(() => Object.assign(view.orbit, { held: true, speed: 0 }));
  });
  on('pointermove', e => {
    const p = points.get(e.pointerId);
    if (!p || !view.orbit) return;
    const dx = e.clientX - p[0],
      dy = e.clientY - p[1],
      dt = Math.max(8, e.timeStamp - stamp) / 1000;
    stamp = e.timeStamp;
    points.set(e.pointerId, [e.clientX, e.clientY]);
    act(() => {
      if (points.size === 2) {
        const [g, x, y] = pinch();
        zoomTo(view, gap / Math.max(1, g), ...place(x, y));
        gap = g;
      } else if (points.size === 1) {
        const k = 0.009 * Math.min(1, view.orbit.zoom + 0.15);
        turnBy(view.orbit, dx * k, dy * k * 0.7);
        view.orbit.speed = clamp((dx * k) / dt, -5, 5);
      }
    });
  });
  on('pointerup pointercancel lostpointercapture', e => {
    if (!points.delete(e.pointerId) || points.size || !view.orbit) return;
    /* рука остановилась до отпускания - модель не едет дальше */
    if (e.timeStamp - stamp > 60 || view.calm) view.orbit.speed = 0;
    act(() => (view.orbit.held = false));
  });
  /* на открытой странице колесо листает ее, пока сцену не нажали */
  on(
    'wheel',
    e => {
      if (!host.closest('dialog') && !host.contains(document.activeElement)) return;
      e.preventDefault();
      act(() => zoomTo(view, Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * 0.0012), ...place(e.clientX, e.clientY)));
    },
    { passive: false },
  );
  on('dblclick', () => act(() => startOrbit(view, view.orbit.home, true)));
  on('keydown', e => {
    if (e.target !== host || !KEYS[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    act(() => KEYS[e.key](view));
  });
  return () => off.abort();
}
