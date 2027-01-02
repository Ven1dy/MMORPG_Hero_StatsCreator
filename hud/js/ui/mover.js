/**
 * Места и размеры частей интерфейса: сдвиг от исходного места, ширина и высота или увеличение, сохранение и возврат.
 * Все в единицах кадра. Названия и границы частей - в data/blocks.js, указатель обрабатывает dragger.js.
 */
import { aroundAll, cleanPlaces, keepInside, pullBox, scaleBox, spreadGroups } from '../core/place.js';
import { readJson, writeJson } from '../core/store.js';
import { BLOCKS, GROUPS } from '../data/blocks.js';

const KEY = 'mmo-hud-place-v1';
/* Расстояние до нижнего края, при котором окно считается стоящим внизу */
const LOW = 200;
/* Изменение размера за одно нажатие клавиши */
const STEP = 0.05;
const wide = box => box.right - box.left;
const tall = box => box.bottom - box.top;

/* nodes: { имя части: элемент }, resizers: { имя части: функция(увеличение) } для частей, которые растут не стилем scale */
export function createMover(hud, nodes, resizers = {}) {
  const places = spreadGroups(cleanPlaces(readJson(KEY), [...BLOCKS, ...GROUPS].map(b => b.id)), GROUPS);
  const blocks = BLOCKS.map(b => ({ ...b, node: nodes[b.id], at: [0, 0], k: 1 }));
  const byId = id => blocks.find(b => b.id === id);
  const groups = GROUPS.map(g => ({ ...g, blocks: g.of.map(byId) }));
  const measured = b => [b.node, ...(b.parts ? b.node.querySelectorAll(b.parts) : [])];
  const save = () => writeJson(KEY, places);

  const screen = () => ({ width: hud.offsetWidth, height: hud.offsetHeight });
  const scale = () => hud.getBoundingClientRect().width / hud.offsetWidth;
  function boxOf(list) {
    const k = scale();
    const rects = list.map(n => n.getBoundingClientRect()).filter(r => r.width);
    if (!rects.length) return null;
    const { left, top, right, bottom } = aroundAll(rects);
    return { left: left / k, top: top / k, right: right / k, bottom: bottom / k };
  }
  const own = b => boxOf([b.node]);
  const box = item => {
    if (item.of) return aroundAll(item.blocks.map(box));
    const found = boxOf(measured(item));
    return found && { ...found, top: found.top - (item.over ?? 0) };
  };

  function applySize(b) {
    const { w, h, k = 1 } = places[b.id] ?? {};
    if (b.size) {
      const max = screen();
      const put = (name, v) => (v ? b.node.style.setProperty(name, `${v}px`) : b.node.style.removeProperty(name));
      put('--w', w && Math.min(w, max.width));
      put('--h', h && Math.min(h, max.height - (b.size.top ?? 0)));
    }
    if (!b.scale || b.k === k) return;
    b.k = k;
    if (resizers[b.id]) return resizers[b.id](k);
    b.node.style.transformOrigin = '0 0';
    b.node.style.scale = k === 1 ? '' : String(k);
  }
  /* Ставит часть на сохраненное место. В маленьком окне сдвиг уменьшается, сохраненное значение остается прежним */
  function settle(b) {
    applySize(b);
    const now = box(b);
    if (!now) return;
    const base = { left: now.left - b.at[0], right: now.right - b.at[0], top: now.top - b.at[1], bottom: now.bottom - b.at[1] };
    const { x = 0, y = 0 } = places[b.id] ?? {};
    b.at = places[b.id] ? keepInside(base, [x, y], screen()) : [0, 0];
    b.node.style.translate = b.at.some(Boolean) ? `${b.at[0].toFixed(1)}px ${b.at[1].toFixed(1)}px` : '';
    b.node.dataset.near = (base.top + base.bottom) / 2 + b.at[1] < screen().height / 2 ? 'top' : 'bottom';
  }
  const settleAll = () => blocks.forEach(settle);
  function place(b, spot) {
    places[b.id] = { ...places[b.id], ...spot };
    settle(b);
    Object.assign(places[b.id], { x: b.at[0], y: b.at[1] });
  }
  /* Часть получает размер dims и встает левым верхним углом на left, top. Исходное место при новом размере может быть другим */
  function put(b, { left, top }, dims) {
    places[b.id] = { ...places[b.id], ...dims };
    applySize(b);
    const now = own(b);
    place(b, { x: left - now.left + b.at[0], y: top - now.top + b.at[1] });
  }

  /* Состояние до перетаскивания: от него считается каждый следующий шаг */
  const grab = item => ({ box: box(item), all: (item.blocks ?? [item]).map(b => ({ b, at: [...b.at], k: b.k, own: own(b) })) });

  function move(item, from, by) {
    /* Группа упирается в край целиком, расстояния внутри нее не меняются */
    const [mx, my] = item.of ? keepInside(from.box, by, screen()) : by;
    for (const { b, at } of from.all) place(b, { x: at[0] + mx, y: at[1] + my });
  }
  /* Во сколько раз часть может вырасти и уменьшиться от текущего размера */
  function limits({ b, k, own: o }) {
    if (b.scale) return { min: b.scale.min / k, max: b.scale.max / k };
    const { minW, minH, maxW, maxH } = b.size;
    return { min: Math.max(minW / wide(o), minH / tall(o)), max: Math.min(maxW / wide(o), maxH / tall(o)) };
  }
  function pull(item, from, by, dir) {
    if (item.size) {
      const next = pullBox(from.all[0].own, dir, by, item.size, screen());
      return put(item, next, { w: wide(next), h: tall(next) });
    }
    const all = from.all.map(limits);
    const start = item.of ? from.box : from.all[0].own;
    const next = scaleBox(start, dir, by, { min: Math.max(...all.map(l => l.min)), max: Math.min(...all.map(l => l.max)) }, screen());
    for (const { b, k, own: o } of from.all)
      put(b, { left: next.left + (o.left - start.left) * next.ratio, top: next.top + (o.top - start.top) * next.ratio },
        b.scale ? { k: k * next.ratio } : { w: wide(o) * next.ratio, h: tall(o) * next.ratio });
  }

  let busy = false;
  /* Размер частей меняется сам: другая карта, вторая строка вкладок чата, открытое окно */
  const watch = new ResizeObserver(() => !busy && settleAll());
  for (const b of blocks) for (const n of measured(b)) watch.observe(n);
  addEventListener('resize', settleAll);
  settleAll();

  return {
    blocks, groups, box, grab, move, pull, scale, save,
    hold: on => (busy = on),
    nudge(item, by) {
      move(item, grab(item), by);
      save();
    },
    /* sign: 1 - больше, -1 - меньше */
    zoom(item, sign) {
      const b = box(item);
      pull(item, grab(item), [sign * STEP * wide(b), sign * STEP * tall(b)], 'se');
      save();
    },
    /* Высота окна больше или меньше на by. Окно у нижнего края растет вверх, остальные - вниз */
    grow(id, by) {
      const b = byId(id);
      const low = screen().height - own(b).bottom <= LOW;
      pull(b, grab(b), [0, low ? -by : by], low ? 'n' : 's');
      save();
    },
    reset() {
      for (const id of Object.keys(places)) delete places[id];
      settleAll();
      save();
    },
  };
}
