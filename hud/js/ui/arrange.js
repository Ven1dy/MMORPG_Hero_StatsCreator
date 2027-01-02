/**
 * Режим расстановки: над каждой частью интерфейса рамка с названием, рамку тянут мышью или двигают стрелками.
 */
import { h } from '../core/dom.js';

const STEP = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };

export function createArrange(hud, mover) {
  const frames = mover.blocks.map(b => ({
    b,
    node: h('button.frame', { 'aria-label': `${b.name}: рухати стрілками`, onpointerdown: e => mover.start(e, b), onkeydown: e => nudge(e, b) }, h('span', {}, b.name)),
  }));
  const node = h('div.arrange', { role: 'group', 'aria-label': 'Розстановка інтерфейсу', hidden: true }, ...frames.map(f => f.node),
    h('div.arrange-bar', {}, h('p', {}, 'Перетягни частини екрана туди, де зручно'),
      h('button', { onclick: () => { mover.reset(); draw(); } }, 'Повернути на місця'), h('button.is-main', { onclick: () => stop() }, 'Готово')));
  hud.append(node);

  function draw() {
    if (node.hidden) return;
    for (const { b, node: frame } of frames) {
      const box = mover.box(b);
      Object.assign(frame.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.right - box.left}px`, height: `${box.bottom - box.top}px` });
    }
  }
  function nudge(e, b) {
    const by = STEP[e.key];
    if (!by) return;
    e.preventDefault();
    mover.nudge(b, by);
    draw();
  }
  function stop() {
    if (node.hidden) return false;
    node.hidden = true;
    return true;
  }
  hud.addEventListener('moved', draw);
  addEventListener('resize', draw);
  return {
    stop,
    start() {
      node.hidden = false;
      draw();
    },
  };
}
