/**
 * Меч, щит и амулет в SVG. Детали добавляются с качеством q.
 */
import { mixColor } from '../../ui/color.js';

/* Рисованные предметы: их видно, пока 3D не загрузилось */
export function swordSvg(q, c) {
  const st = q === 0 ? '#8c8279' : '#dfe8e6',
    sh = q === 0 ? '#645b54' : '#93a8a9',
    w = q < 3 ? 19 : q < 6 ? 23 : 26,
    gold = q < 2 ? '#6f6257' : q < 5 ? '#b99657' : mixColor('#d8b56d', c, 0.35);
  const tip =
    q === 0
      ? `M${300 - w} 382V170l12 14 7-26 13 20 ${w - 13}-10V382z`
      : `M${300 - w} 382V112Q${300 - w} 82 300 40Q${300 + w} 82 ${300 + w} 112V382z`;
  const half = q === 0 ? `M300 382V178l${w}-10V382z` : `M300 382V40Q${300 + w} 82 ${300 + w} 112V382z`;
  const guard =
    q < 3
      ? `M236 382h128v17H236z`
      : q < 6
        ? `M222 372q36 14 78 10 42 4 78-10l-7 26q-34 9-71 8-37 1-71-8z`
        : `M196 340q18 40 104 40t104-40q12 44-42 62-30 8-62 7-32 1-62-7-54-18-42-62z`;
  return `<path d="${tip}" fill="${st}"/>
    <path d="${half}" fill="${sh}"/>
    ${q > 0 ? `<path d="M296 366V110l4-14 4 14v256z" fill="${q > 2 ? c : '#6f8385'}"/>` : `<path d="M285 220l12 12-7 16 14 10M312 290l-10 14 9 12" stroke="#453d37" stroke-width="3" fill="none"/>`}
    ${
      q > 2
        ? [140, 190, 240, 290]
            .slice(0, q - 1)
            .map(
              (y, i) =>
                `<path d="${['M291 0l9-10 9 10-9 10z', 'M291-9v18l18-18v18', 'M300-11v22M291-4l9 8 9-8', 'M291 9l9-18 9 18z'][i]}" transform="translate(0 ${y + 20})" fill="none" stroke="${mixColor(c, '#ffffff', 0.55)}" stroke-width="3.500"/>`,
            )
            .join('')
        : ''
    }
    ${q > 6 ? `<path d="M${300 - w} 330q-26-8-30-44 14 16 30 14zM${300 + w} 330q26-8 30-44-14 16-30 14zM${300 - w} 270q-20-6-24-34 11 12 24 11zM${300 + w} 270q20-6 24-34-11 12-24 11z" fill="${mixColor(c, '#ffffff', 0.2)}"/>` : ''}
    <path d="${guard}" fill="${gold}"/>
    <path d="M300 ${q < 3 ? 382 : q < 6 ? 382 : 380}h${q < 3 ? 64 : 78}v0q-20 26-78 27z" fill="#000" opacity=".22"/>
    <rect x="289" y="402" width="22" height="78" fill="#4a2c22"/>
    <path d="M289 414l22 10v7l-22-10zM289 434l22 10v7l-22-10zM289 454l22 10v7l-22-10z" fill="${gold}"/>
    <circle cx="300" cy="492" r="${q < 3 ? 14 : 18}" fill="${gold}"/>
    ${
      q > 1
        ? `<circle cx="300" cy="492" r="${q < 3 ? 6 : 10}" fill="${c}"/>
          <circle cx="300" cy="392" r="${q < 6 ? 9 : 14}" fill="${c}" stroke="#0b1517" stroke-width="3"/>
          <circle cx="296" cy="388" r="4" fill="#fff" opacity=".8"/>`
        : ''
    }`;
}

export function shieldSvg(q, c) {
  const st = q === 0 ? '#7b7068' : mixColor('#5f7c80', c, q > 2 ? 0.3 : 0.05),
    ds = mixColor(st, '#081416', 0.35),
    gold = q < 2 ? '#8d7d6d' : q < 5 ? '#c3a061' : mixColor('#dcbb76', c, 0.3);
  const s = 'M300 74q74 44 146 36 10 226-146 362Q144 336 154 110q72 8 146-36z',
    r = 'M300 74q74 44 146 36 10 226-146 362z',
    inn = 'M300 108q58 34 116 30 4 184-116 294Q180 322 184 138q58 4 116-30z';
  return `<path d="${s}" fill="${gold}"/>
    <path d="${r}" fill="#000" opacity=".2"/>
    <path d="${inn}" fill="${st}"/>
    <path d="M300 108q58 34 116 30 4 184-116 294z" fill="${ds}"/>
    ${q > 2 ? `<path d="M284 112h32v316l-16 14-16-14zM190 226h220v30H190z" fill="${gold}"/>` : `<path d="M250 130v240M350 130v240" stroke="${ds}" stroke-width="5"/>`}
    ${q > 4 ? `<path d="M300 160l24 60 62 5-48 40 16 62-54-34-54 34 16-62-48-40 62-5z" fill="${mixColor(c, '#0b1517', 0.15)}" stroke="${mixColor(c, '#ffffff', 0.5)}" stroke-width="4"/>` : ''}
    ${
      q > 1
        ? `<circle cx="300" cy="242" r="${q > 4 ? 30 : 36}" fill="${gold}"/>
          <circle cx="300" cy="242" r="${q > 4 ? 22 : 26}" fill="${c}"/>
          <path d="M286 232q10-14 26-9" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>`
        : `<circle cx="300" cy="242" r="30" fill="${gold}"/>`
    }
    ${[
      [174, 140],
      [426, 140],
      [190, 270],
      [410, 270],
      [240, 372],
      [360, 372],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="7" fill="${q > 5 ? c : mixColor(gold, '#000000', 0.3)}"/>`,
      )
      .join('')}
    ${q > 6 ? `<path d="M154 112q-60-10-70-78 34 34 76 34zM446 112q60-10 70-78-34 34-76 34zM156 200q-46-6-60-52 28 20 58 16zM444 200q46-6 60-52-28 20-58 16z" fill="${gold}"/>` : ''}
    ${q === 0 ? '<path d="M352 100l-26 66 30 34-44 62 22 44-30 48" stroke="#231d19" stroke-width="7" fill="none"/><path d="M446 110l-40 24 20 26 18-6z" fill="#0f2327"/>' : ''}`;
}

export function amuletSvg(q, c) {
  const gold = q < 2 ? '#8d7d6d' : q < 5 ? '#c3a061' : mixColor('#dcbb76', c, 0.25),
    dk = mixColor(gold, '#000000', 0.35),
    n = q < 3 ? 0 : q < 6 ? 6 : q < 9 ? 8 : 12;
  let sp = '';
  for (let i = 0; i < n; i++)
    sp += `<path d="M300 ${q > 5 ? 178 : 194}l13 40h-26z" transform="rotate(${(i * 360) / n} 300 320)" fill="${i * 2 < n ? gold : dk}"/>`;
  return `<path d="M168 40q10 120 122 196M432 40q-10 120-122 196" fill="none" stroke="${gold}" stroke-width="9" stroke-dasharray="${q === 0 ? '12 9 12 9 30 26' : '13 7'}" stroke-linecap="round"/>
    ${sp}<circle cx="300" cy="320" r="96" fill="${gold}"/>
    <path d="M300 224a96 96 0 0 1 0 192z" fill="${dk}"/>
    <circle cx="300" cy="320" r="78" fill="#10272b"/>
    <polygon points="300,252 350,286 350,354 300,388 250,354 250,286" fill="${c}"/>
    <polygon points="300,252 350,286 300,320" fill="#fff" opacity=".25"/>
    <polygon points="300,252 250,286 300,320" fill="#fff" opacity=".5"/>
    <polygon points="250,354 300,320 300,388" fill="#000" opacity=".15"/>
    <polygon points="350,354 300,320 300,388" fill="#000" opacity=".34"/>
    <polygon points="350,286 350,354 300,320" fill="#000" opacity=".18"/>
    ${q === 0 ? '<path d="M276 264l18 40-22 24 34 50" stroke="#231d19" stroke-width="6" fill="none"/>' : ''}
    ${q > 1 ? `<circle cx="300" cy="222" r="14" fill="${gold}"/><circle cx="300" cy="222" r="7" fill="${c}"/>` : ''}
    ${
      q > 4
        ? `<path d="M300 424l20 38-20 48-20-48z" fill="${c}"/>
          <path d="M300 424l20 38-20 48z" fill="#000" opacity=".28"/>`
        : ''
    }
    ${q > 6 ? `<path d="M206 340q-80 6-122-62 52 24 116 8zM394 340q80 6 122-62-52 24-116 8zM214 378q-60 22-106-20 44 6 92-16zM386 378q60 22 106-20-44 6-92-16z" fill="${gold}"/>` : ''}`;
}
