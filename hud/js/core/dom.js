/**
 * Сборка элементов и тихие обновления: свойство пишется, только если изменилось.
 */
const SVG = 'http://www.w3.org/2000/svg';

/* h('button.slot', { 'aria-label': 'Вир', onclick }, дети) */
export function h(tag, props = {}, ...children) {
  const [name, ...classes] = tag.split('.');
  const node = document.createElement(name || 'div');
  if (classes.length) node.className = classes.join(' ');
  if (name === 'button') node.type = 'button';
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'style') for (const [p, v] of Object.entries(value)) node.style.setProperty(p, v);
    else if (value !== false && value != null) node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.filter(x => x != null && x !== false));
  return node;
}

export function icon(paths, size, width = 1.7) {
  const svg = document.createElementNS(SVG, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
  svg.innerHTML = paths;
  return svg;
}

export function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

export function setVar(node, name, value) {
  node.hudVars ??= {};
  if (node.hudVars[name] === value) return;
  node.hudVars[name] = value;
  node.style.setProperty(name, value);
}

export function toggle(node, name, on) {
  if (node.classList.contains(name) !== on) node.classList.toggle(name, on);
}

/* 6690 -> 6 690 */
export const spaced = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
export const seconds = ms => (ms / 1000).toFixed(1).replace('.', ',');
export const iconUrl = id => `../img/hud/icon/${id}.webp`;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
