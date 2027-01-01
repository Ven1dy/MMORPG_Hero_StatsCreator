/**
 * Панорама мира: неподвижные слои рисуются один раз на ширину экрана, вехи и метка - на каждый уровень.
 */
import { $ } from '../../../../core/dom.js';
import { state } from '../../../state.js';
import { farRidges, ground, ridgeColors } from './ridges.js';
import { beacons, heroPin, pinColors, roadBed, roadLight } from './route.js';
import { landmarks, roadside } from './scenery.js';
import { sky } from './sky.js';

let drawn = '';

export function drawMap() {
  const host = $('map').parentElement,
    W = host.clientWidth || 900,
    H = host.clientHeight || 280,
    sm = W < 620,
    /* на низкой панораме рисунок мельче, иначе метка героя задевает заголовок */
    k = sm ? 0.62 : Math.min(1, H / 200),
    pad = sm ? 28 : 64;
  const X = l => pad + ((l - 1) / 49) * (W - pad * 2),
    L = x => 1 + ((x - pad) / (W - pad * 2)) * 49,
    Y = l => H * 0.84 + Math.sin(((l - 1) / 49) * Math.PI * (sm ? 3 : 5)) * H * 0.028;
  const size = `${W} ${H}`;
  if (drawn !== size) {
    drawn = size;
    $('map').setAttribute('viewBox', `0 0 ${size}`);
    $('marks').setAttribute('viewBox', `0 0 ${size}`);
    $('map').innerHTML =
      ridgeColors(W, X) + sky(W, H, k, X) + farRidges(W, H, k, L) + landmarks(k, sm, H, X, Y) + ground(W, H, k, Y, L) + roadside(k, sm, X, Y) + roadBed(X, Y, k);
    host.style.setProperty('--pad', pad + 'px');
  }
  const c = state.lv;
  host.style.setProperty('--x', X(c).toFixed(1) + 'px');
  $('marks').innerHTML = pinColors + roadLight(X, Y, k, c) + beacons(X, Y, k, c) + heroPin(X(c), Y(c), k, c);
}
