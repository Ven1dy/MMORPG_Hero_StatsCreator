/**
 * Рисунки пола: плиты зала, лед, железные листы кузницы, трава. Каждый повторяется без шва.
 */
import { SIZE, blots, crack, wrapped } from './paint-tools.js';
import { seeded } from './places.js';
import { canvasTexture } from '../../kit/canvas-texture.js';
import { TAU } from '../../kit/math.js';

function slabs(g, r) {
  g.fillStyle = '#4b5257';
  g.fillRect(0, 0, SIZE, SIZE);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const v = Math.round(r(172, 124));
      g.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
      g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
      g.strokeStyle = 'rgba(255,255,255,.2)';
      g.lineWidth = 2;
      g.strokeRect(x * 256 + 7, y * 256 + 7, 242, 242);
    }
  blots(g, r, 150, ['20,24,28', '225,230,235'], [20, 120], 0.13);
  for (let i = 0; i < 7; i++) crack(g, r, r(SIZE), r(SIZE), r(TAU), 9, 2.2, 'rgba(18,22,26,.6)');
}

function ice(g, r) {
  g.fillStyle = '#97aab4';
  g.fillRect(0, 0, SIZE, SIZE);
  blots(g, r, 60, ['44,72,90', '196,214,224', '70,102,122'], [90, 260], 0.34);
  blots(g, r, 120, ['235,248,255'], [10, 44], 0.2);
  for (let i = 0; i < 16; i++) crack(g, r, r(SIZE), r(SIZE), r(TAU), 16, r(3.4, 1.2), 'rgba(238,250,255,.62)');
  for (let i = 0; i < 14; i++) crack(g, r, r(SIZE), r(SIZE), r(TAU), 10, 1.4, 'rgba(24,66,96,.5)');
}

/* Швы между листами заполнены расплавом: по красному цвету floor.js узнает, что светится */
function plates(g, r) {
  g.fillStyle = '#ff5a10';
  g.fillRect(0, 0, SIZE, SIZE);
  const step = SIZE / 3;
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++) {
      const v = Math.round(r(120, 84)),
        [l, t] = [x * step + 7, y * step + 7],
        w = step - 14;
      g.fillStyle = `rgb(${v},${v - 3},${v - 5})`;
      g.beginPath();
      g.roundRect(l, t, w, w, 26);
      g.fill();
      g.strokeStyle = 'rgba(215,205,195,.3)';
      g.lineWidth = 5;
      g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 3;
      g.strokeRect(l + 44, t + 44, w - 88, w - 88);
      for (const [a, b] of [[28, 28], [w - 28, 28], [28, w - 28], [w - 28, w - 28]]) {
        g.fillStyle = 'rgba(225,215,205,.75)';
        g.beginPath();
        g.arc(l + a, t + b, 8, 0, TAU);
        g.fill();
      }
    }
  blots(g, r, 130, ['12,10,10', '150,140,132'], [16, 90], 0.16);
}

function turf(g, r) {
  g.fillStyle = '#5d6a42';
  g.fillRect(0, 0, SIZE, SIZE);
  blots(g, r, 70, ['52,70,34', '116,104,74', '78,96,50'], [70, 210], 0.42);
  blots(g, r, 26, ['128,116,88'], [40, 110], 0.55);
  g.lineWidth = 2;
  for (let i = 0; i < 5200; i++) {
    const [x, y, a, l] = [r(SIZE), r(SIZE), r(TAU), r(17, 7)],
      v = r(1, 0.45);
    g.strokeStyle = `rgba(${Math.round(120 * v)},${Math.round(146 * v)},${Math.round(70 * v)},.6)`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  /* Плоские камни тропы */
  for (let i = 0; i < 17; i++) {
    const s = r(44, 18),
      v = Math.round(r(150, 112)),
      turn = r(TAU);
    wrapped(g, r(SIZE), r(SIZE), s + 8, () => {
      g.rotate(turn);
      g.fillStyle = 'rgba(24,30,16,.65)';
      g.beginPath();
      g.ellipse(2, 3, s + 5, s * 0.72 + 5, 0, 0, TAU);
      g.fill();
      g.fillStyle = `rgb(${v},${v},${v - 14})`;
      g.beginPath();
      g.ellipse(0, 0, s, s * 0.72, 0, 0, TAU);
      g.fill();
    });
  }
}

const PAINT = { slabs, ice, plates, turf };

/* Картинка пола по имени из описания арены */
export const paintFloor = name => canvasTexture(SIZE, SIZE, g => PAINT[name](g, seeded(name.length * 13)), true);
