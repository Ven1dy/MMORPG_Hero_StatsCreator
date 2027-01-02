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

/* Подсказка над блоком box, а если сверху нет места - под ним. x - середина подсказки */
export function tipPlace(box, x, size, screen, gap = 16) {
  const above = box.top - gap - size.height;
  return { left: clamp(x - size.width / 2, 8, screen.width - size.width - 8), top: above >= 8 ? above : box.bottom + gap };
}

/* Сохраненные места: { имя: { x, y, w, h } }. Неизвестные имена и не числа пропускаются */
export function cleanPlaces(saved, ids) {
  const out = {};
  for (const id of ids) {
    const good = Object.entries(saved?.[id] ?? {}).filter(([k, v]) => 'xywh'.includes(k) && Number.isFinite(v));
    if (good.length) out[id] = Object.fromEntries(good);
  }
  return out;
}
