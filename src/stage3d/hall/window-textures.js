/**
 * Рисунки стекол.
 */
import { canvasTexture } from '../kit/canvas-texture.js';
import { TAU, random } from '../kit/math.js';

/* Рисунок витража: кольца стекол и лепестки */
export const roseTexture = () =>
  canvasTexture(
    1024,
    1024,
    g => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, 1024, 1024);
      g.translate(512, 512);
      const seg = (r0, r1, n, of, f) => {
        for (let i = 0; i < n; i++) {
          const a = ((i + of) * TAU) / n,
            b = a + TAU / n;
          g.beginPath();
          g.arc(0, 0, r1, a + 0.012, b - 0.012);
          g.arc(0, 0, r0, b - 0.02, a + 0.02, true);
          g.closePath();
          const v = f(i) * random(1.1, 0.85),
            q = g.createRadialGradient(0, 0, r0, 0, 0, r1);
          const k = x => {
            const s = Math.min(255, (x * 255 * v) | 0);
            return `rgb(${s},${s},${s})`;
          };
          q.addColorStop(0, k(0.95));
          q.addColorStop(1, k(0.45));
          g.fillStyle = q;
          g.fill();
        }
      };
      seg(40, 130, 8, 0, i => (i % 2 ? 0.95 : 0.6));
      seg(138, 250, 16, 0.5, i => (i % 2 ? 0.35 : 0.75));
      for (let i = 0; i < 16; i++) {
        g.save();
        g.rotate((i * TAU) / 16);
        g.beginPath();
        g.moveTo(262, 0);
        g.quadraticCurveTo(330, -62, 420, -52);
        g.quadraticCurveTo(452, 0, 420, 52);
        g.quadraticCurveTo(330, 62, 262, 0);
        const q = g.createLinearGradient(262, 0, 450, 0);
        const v = i % 2 ? 200 : 120;
        q.addColorStop(0, `rgb(${v},${v},${v})`);
        q.addColorStop(1, `rgb(${(v * 0.35) | 0},${(v * 0.35) | 0},${(v * 0.35) | 0})`);
        g.fillStyle = q;
        g.fill();
        g.restore();
      }
      seg(456, 506, 48, 0, i => (i % 3 ? 0.3 : 0.65));
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(0, 0, 34, 0, TAU);
      g.fill();
    },
    true,
  );

/* Узкое стрельчатое окно */
export const lancetTexture = () =>
  canvasTexture(
    128,
    512,
    g => {
      const p = new Path2D('M8 512V120Q10 40 64 4Q118 40 120 120V512Z');
      g.fillStyle = '#000';
      g.fillRect(0, 0, 128, 512);
      const q = g.createLinearGradient(0, 0, 0, 512);
      q.addColorStop(0, '#eee');
      q.addColorStop(1, '#333');
      g.fillStyle = q;
      g.fill(p);
      g.globalCompositeOperation = 'source-atop';
      g.strokeStyle = '#000';
      g.lineWidth = 5;
      for (let y = 40; y < 520; y += 40) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(64, y + 36);
        g.lineTo(128, y);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(64, 0);
      g.lineTo(64, 512);
      g.stroke();
    },
    true,
  );
