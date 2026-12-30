/**
 * Место подсказки в окне: сбоку от элемента или над ним, всегда целиком в видимой области.
 */

const GAP = 12;
const PAD = 8;
const NAV = 64;

/* Верхний край: ниже меню, а если карточка там не помещается, то от края окна */
const fitTop = (y, h) => {
  const max = innerHeight - PAD - h;
  return Math.max(max >= NAV ? NAV : PAD, Math.min(y, max));
};

/* Граница, от которой отступает подсказка. Для строки внутри карточки это края карточки, иначе подсказка ее закроет */
export function anchorRect(el) {
  const r = el.getBoundingClientRect(),
    card = el.closest('.tip')?.getBoundingClientRect();
  return card
    ? { left: card.left, right: card.right, top: r.top, bottom: r.bottom, width: card.width, height: r.height }
    : r;
}

export function placeTip(box, el, side) {
  const r = anchorRect(el),
    w = box.offsetWidth,
    h = box.offsetHeight,
    W = document.documentElement.clientWidth,
    H = innerHeight,
    left = r.left - GAP - PAD,
    right = W - r.right - GAP - PAD,
    fitLeft = x => Math.max(PAD, Math.min(x, W - PAD - w));
  let x, y;
  if ((side === 'x' || el.closest('.tip')) && Math.max(left, right) >= w) {
    const goRight = r.left + r.width / 2 < W / 2 ? right >= w : left < w;
    x = goRight ? r.right + GAP : r.left - GAP - w;
    y = r.top + r.height / 2 - h / 3;
  } else {
    x = r.left + r.width / 2 - w / 2;
    y = r.top - GAP - h >= NAV || r.top > H - r.bottom ? r.top - GAP - h : r.bottom + GAP;
  }
  box.style.left = fitLeft(x) + 'px';
  box.style.top = fitTop(y, h) + 'px';
}

/* Содержимое поменялось: верхний край на месте, пока нижний не выходит за окно */
export function keepInside(box) {
  box.style.top = fitTop(parseFloat(box.style.top), box.offsetHeight) + 'px';
}
