/**
 * Перетаскивание частей интерфейса указателем: с Shift за любое место, за шапку с data-grip, за стороны и углы для размера.
 * Места считает mover.js. В data-grip может стоять имя группы: тогда двигаются все ее части.
 */
import { h } from '../core/dom.js';

/* Меньший путь указателя в пикселях экрана считается щелчком */
const STILL = 4;

/* Полосы и уголки, за которые меняют размер. start(событие, сторона) */
export const pullSides = (sides, start) => sides.map(dir => h(`i.pull.is-${dir}`, { 'aria-hidden': 'true', onpointerdown: e => start(e, dir) }));

export function createDragger(hud, mover) {
  let drag = null;
  const held = on => {
    mover.hold(on);
    document.documentElement.classList.toggle('is-moving', on);
    for (const { b } of drag.from.all) b.node.classList.toggle('is-held', on);
  };

  /* item - часть или группа, dir - сторона, пустая при переносе */
  function start(e, item, dir = '') {
    if (e.button || drag) return;
    drag = { item, dir, x: e.clientX, y: e.clientY, k: mover.scale(), from: mover.grab(item), on: false };
  }
  addEventListener('pointermove', e => {
    if (!drag) return;
    const by = [e.clientX - drag.x, e.clientY - drag.y];
    if (!drag.on && Math.hypot(...by) < STILL) return;
    if (!drag.on) {
      drag.on = true;
      getSelection().removeAllRanges();
      held(true);
    }
    mover[drag.dir ? 'pull' : 'move'](drag.item, drag.from, by.map(v => v / drag.k), drag.dir);
    hud.dispatchEvent(new Event('moved'));
  });
  const stop = () => {
    if (!drag) return;
    if (!drag.on) return (drag = null);
    held(false);
    drag = null;
    mover.save();
    /* Щелчок, которым закончилось перетаскивание, не нажимает кнопку под указателем */
    const mute = e => (e.stopPropagation(), e.preventDefault());
    addEventListener('click', mute, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', mute, { capture: true }));
  };
  for (const name of ['pointerup', 'pointercancel', 'blur']) addEventListener(name, stop);

  hud.addEventListener('pointerdown', e => {
    const b = mover.blocks.find(x => x.node.contains(e.target));
    if (!b || e.target.closest('input')) return;
    if (e.shiftKey) {
      e.stopPropagation();
      return start(e, b);
    }
    const grip = !e.target.closest('.pull') && e.target.closest('[data-grip]');
    if (grip) start(e, mover.groups.find(g => g.id === grip.dataset.grip) ?? b);
  }, true);
  /* С Shift браузер выделяет текст чата и переносит картинки */
  hud.addEventListener('mousedown', e => e.shiftKey && !e.target.closest('input') && e.preventDefault(), true);
  hud.addEventListener('dragstart', e => drag && e.preventDefault(), true);

  for (const b of mover.blocks) b.node.append(...pullSides(b.sides, (e, dir) => !e.shiftKey && start(e, b, dir)));
  return { start };
}
