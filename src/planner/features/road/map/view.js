/**
 * Карта уровней: сборка слоев.
 */
import { $ } from '../../../../core/dom.js';
import { mapBackground } from './background.js';
import { heroPin, mobDots, questFlags, roadLine } from './route.js';
import { state } from '../../../state.js';

/* Ширина карты и поля: нужны, чтобы перевести нажатие в уровень */
export let mapGeometry = null;

export let drawnWidth = 0;

export function drawMap() {
  const svg = $('map'),
    W = svg.clientWidth || 900,
    sm = W < 620,
    H = sm ? 330 : 470,
    pad = sm ? 26 : 58,
    waves = sm ? 2 : 3,
    mid = H * (sm ? 0.52 : 0.5),
    amp = H * 0.14;
  const X = l => pad + ((l - 1) / 49) * (W - pad * 2),
    Y = l => mid + Math.sin(((l - 1) / 49) * Math.PI * waves + 0.4) * amp;
  mapGeometry = { W, pad };
  if (drawnWidth !== W) {
    drawnWidth = W;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = H + 'px';
    svg.innerHTML = `<g>${mapBackground(W, H, sm, X, Y)}</g><g id="mapd"></g>`;
  }
  const c = state.lv;
  $('mapd').innerHTML =
    roadLine(X, Y, c, sm ? 0.66 : 1) +
    mobDots(X, Y, c, sm) +
    questFlags(X, Y, c, sm) +
    heroPin(X(c), Y(c), c, sm);
}
