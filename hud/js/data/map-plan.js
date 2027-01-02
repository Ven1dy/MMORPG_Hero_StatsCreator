/**
 * План Риверфолда линиями, в координатах карты 750x480. Цвета и толщину линий задает css/maps.css.
 */
const path = (kind, ...list) => list.map(d => `<path class="plan-${kind}" d="${d}"/>`).join('');
const turned = (x, y, turn, body) => `<g transform="translate(${x} ${y}) rotate(${turn})">${body}</g>`;
const tent = (x, y, w, t, turn) => turned(x, y, turn, path('roof', `M${-w / 2} ${-t / 2}h${w}v${t}h${-w}z`) + path('thin', ...[0.25, 0.5, 0.75].map(k => `M${-w / 2 + w * k} ${-t / 2}v${t}`)));
const boat = (x, y, turn) => turned(x, y, turn, path('wood', 'M-24 0Q0-13 24 0Q0 13-24 0z') + path('thin', 'M-6-6v12M6-6v12'));
const tree = (x, y, r) => `<circle class="plan-tree" cx="${x}" cy="${y}" r="${r}"/>`;
const rows = Array.from({ length: 11 }, (_, i) => `M${446 + i * 22} ${372 - i * 1.5}L${446 + i * 25} 480`);

export const PLAN = `<svg class="map-art map-plan" viewBox="0 0 750 480" role="img" aria-label="План Ріверфолда">${[
  path('ground', 'M0 0h750v480H0z'),
  path('grass',
    'M0 0H118Q100 40 85 75Q70 115 0 150z',
    'M20 235L105 240Q150 280 165 355Q110 330 85 300z',
    'M0 285Q60 320 120 370Q190 430 200 480H0z',
    'M230 360Q300 330 400 300Q425 320 410 350Q330 400 250 450Q215 400 230 360z',
    'M262 480Q330 430 430 400V480z',
    'M502 50L604 200Q580 216 540 216Q482 218 482 282L450 275Q450 230 488 170Q506 110 502 50z',
    'M600 325L640 246L750 392V480H724L700 342z'),
  path('water', 'M498 0L520 45L560 115L600 190L640 235L690 300L750 392V0z'),
  path('thin', 'M600 60q12-8 24 0t24 0', 'M640 110q12-8 24 0t24 0', 'M560 40q10-7 20 0t20 0', 'M700 290q12-8 24 0t24 0'),
  path('stone', 'M166 0Q150 110 200 180Q260 250 345 250Q440 240 480 160Q500 100 494 0z'),
  path('wall', 'M325 22a50 50 0 1 0 .1 0z', 'M325 42a30 30 0 1 0 .1 0z'),
  path('thin', 'M304 52l42 42M346 52l-42 42'),
  path('roof', 'M22 150L105 132L135 215L60 248z', 'M508 222L610 262L588 335L480 300z'),
  path('thin', 'M40 200L121 173', 'M494 262L599 299'),
  path('field', 'M430 366L682 347L725 480H430z'),
  path('thin', ...rows),
  path('wood', 'M662 180L712 138L750 188L700 235z', 'M615 228L665 192L682 214L632 250z', 'M685 10L712 0L750 42V100z'),
  path('fence', 'M14 142Q10 210 40 255Q66 285 108 296', 'M48 415Q90 430 126 480', 'M232 324L246 356', 'M270 380L302 402', 'M322 434L358 480'),
  tent(189, 110, 36, 38, -6), tent(177, 186, 36, 42, 4), tent(290, 250, 42, 34, 8), tent(476, 127, 36, 44, -6), tent(463, 23, 42, 36, -38),
  boat(691, 54, 50), boat(727, 106, 66), boat(697, 250, -24),
  tree(28, 398, 25), tree(66, 424, 22), tree(18, 442, 24), tree(78, 388, 17), tree(8, 96, 17)
].join('')}</svg>`;
