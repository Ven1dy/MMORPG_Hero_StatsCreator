/**
 * Режим расстановки: над каждой частью рамка с названием, вокруг героя, цели, карты и умений - общая рамка.
 * Рамку тянут мышью за середину или за сторону, с клавиатуры стрелки двигают, плюс и минус меняют размер.
 */
import { h } from '../core/dom.js';
import { pullSides } from './dragger.js';

const STEP = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
const ZOOM = { '+': 1, '=': 1, '-': -1 };
const CORNERS = ['nw', 'ne', 'sw', 'se'];
const EVERY = ['n', 's', 'e', 'w', ...CORNERS];
/* Запас общей рамки, высота строки ее названия и высота части, при которой название мельче */
const GAP = 9;
const LABEL = 24;
const THIN = 30;

export function createArrange(hud, mover, dragger) {
  const label = item => `${item.name}: рухати стрілками, розмір плюсом і мінусом`;
  const pulls = (item, sides) => pullSides(sides, (e, dir) => (e.stopPropagation(), dragger.start(e, item, dir)));
  const grip = (item, kind, ...inside) => h(`button.${kind}`, { 'aria-label': label(item), onpointerdown: e => dragger.start(e, item), onkeydown: e => press(e, item) }, h('span', {}, item.name), ...inside);
  const frames = mover.blocks.filter(b => b.name).map(item => ({ item, node: grip(item, 'frame', ...pulls(item, item.size ? EVERY : CORNERS)) }));
  const rings = mover.groups.map(item => ({ item, node: h('div.ring', {}, grip(item, 'ring-name'), ...pulls(item, CORNERS)) }));
  const node = h('div.arrange', { role: 'group', 'aria-label': 'Розстановка інтерфейсу', hidden: true }, ...frames.map(f => f.node), ...rings.map(f => f.node),
    h('div.arrange-bar', {}, h('p', {}, 'Тягни частину за середину, щоб пересунути, за край - щоб змінити розмір'),
      h('button', { onclick: () => { mover.reset(); draw(); } }, 'Повернути на місця'), h('button.is-main', { onclick: () => stop() }, 'Готово')));
  hud.append(node);

  const lay = (el, b, gap = 0) => Object.assign(el.style, { left: `${b.left - gap}px`, top: `${b.top - gap}px`, width: `${b.right - b.left + gap * 2}px`, height: `${b.bottom - b.top + gap * 2}px` });
  function draw() {
    if (node.hidden) return;
    for (const { item, node: frame } of frames) {
      const box = mover.box(item);
      lay(frame, box);
      frame.classList.toggle('is-thin', box.bottom - box.top < THIN);
      /* У нижнего края название тонкой части поднято, чтобы не уйти за экран */
      frame.classList.toggle('is-floor', box.bottom > hud.offsetHeight - 4);
    }
    for (const { item, node: ring } of rings) {
      const box = mover.box(item);
      lay(ring, box, GAP);
      /* Название стоит под рамкой, у нижнего края экрана - над ней */
      ring.classList.toggle('is-low', box.bottom + GAP + LABEL > hud.offsetHeight);
    }
  }
  function press(e, item) {
    if (STEP[e.key]) mover.nudge(item, STEP[e.key]);
    else if (ZOOM[e.key]) mover.zoom(item, ZOOM[e.key]);
    else return;
    e.preventDefault();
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
