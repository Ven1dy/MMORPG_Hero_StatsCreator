/**
 * Расчеты мест интерфейса в единицах кадра: сдвиг внутри экрана, новый размер рамки, место подсказки и проверка сохраненного.
 */
const clamp = (x, min, max) => Math.max(min, Math.min(Math.max(min, max), x));

/* Сдвиг, при котором блок целиком виден. box - место блока без сдвига. Блок больше экрана прижимается к левому верхнему краю */
export const keepInside = (box, [x, y], screen) => [
  clamp(x, -box.left, screen.width - box.right),
  clamp(y, -box.top, screen.height - box.bottom),
];

/* Рамку тянут за сторону dir (n, s, e, w или угол) на mx, my. Противоположная сторона стоит на месте */
export function pullBox(box, dir, [mx, my], limits, screen) {
  const { minW, minH, maxW, maxH, top = 0 } = limits;
  const next = { ...box };
  if (dir.includes('w')) next.left = clamp(box.left + mx, Math.max(0, box.right - maxW), box.right - minW);
  if (dir.includes('e')) next.right = clamp(box.right + mx, box.left + minW, Math.min(screen.width, box.left + maxW));
  if (dir.includes('n')) next.top = clamp(box.top + my, Math.max(top, box.bottom - maxH), box.bottom - minH);
  if (dir.includes('s')) next.bottom = clamp(box.bottom + my, box.top + minH, Math.min(screen.height, box.top + maxH));
  return next;
}

/* Пропорциональное изменение за сторону dir. min и max - границы ratio, нового размера к прежнему. Боковая сторона сохраняет середину по высоте */
export function scaleBox(box, dir, [mx, my], { min, max }, screen) {
  const w = box.right - box.left;
  const tall = box.bottom - box.top;
  const sx = dir.includes('e') ? mx : dir.includes('w') ? -mx : 0;
  const sy = dir.includes('s') ? my : dir.includes('n') ? -my : 0;
  const side = dir.length === 1;
  const grow = side ? sx / w + sy / tall : (sx * w + sy * tall) / (w * w + tall * tall);
  const roomW = dir.includes('w') ? box.right : screen.width - box.left;
  const roomH = side ? screen.height : dir.includes('n') ? box.bottom : screen.height - box.top;
  const ratio = clamp(1 + grow, min, Math.min(max, roomW / w, roomH / tall));
  const left = dir.includes('w') ? box.right - w * ratio : box.left;
  const middle = clamp((box.top + box.bottom - tall * ratio) / 2, 0, screen.height - tall * ratio);
  const top = side ? middle : dir.includes('n') ? box.bottom - tall * ratio : box.top;
  return { ratio, left, top, right: left + w * ratio, bottom: top + tall * ratio };
}

/* Рамка вокруг нескольких рамок */
export const aroundAll = boxes => ({
  left: Math.min(...boxes.map(b => b.left)), top: Math.min(...boxes.map(b => b.top)),
  right: Math.max(...boxes.map(b => b.right)), bottom: Math.max(...boxes.map(b => b.bottom)),
});

/* Подсказка над блоком box, а если сверху нет места - под ним. x - середина подсказки */
export function tipPlace(box, x, size, screen, gap = 16) {
  const above = box.top - gap - size.height;
  return { left: clamp(x - size.width / 2, 8, screen.width - size.width - 8), top: above >= 8 ? above : box.bottom + gap };
}

/* Сохраненные места: { имя: { x, y, w, h, k } }, k - увеличение. Неизвестные имена и не числа пропускаются */
export function cleanPlaces(saved, ids) {
  const out = {};
  for (const id of ids) {
    const good = Object.entries(saved?.[id] ?? {}).filter(([k, v]) => 'xywhk'.includes(k) && Number.isFinite(v));
    if (good.length) out[id] = Object.fromEntries(good);
  }
  return out;
}

/* Место целого блока из прежней версии достается каждой его части */
export function spreadGroups(places, groups) {
  const out = { ...places };
  for (const { id, of } of groups) {
    const { x = 0, y = 0 } = out[id] ?? {};
    if (x || y) for (const part of of) out[part] ??= { x, y };
    delete out[id];
  }
  return out;
}
