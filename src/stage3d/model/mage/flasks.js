/**
 * Граненые колбы на поясе.
 */
import { T } from '../../kit/three.js';
import { hang } from './belt-hang.js';
import { cord } from './metal.js';

/* Граненые колбы в кожаных петлях */
export function flasks(F, q) {
  const list = q > 6 ? [0.62, 0.86, 1.1] : q > 3 ? [0.66, 0.92] : [0.76];
  list.forEach((a, i) => {
    const m = hang(-a, 1.93 - i * 0.012, 0.03, 0.08 * (i - 1)),
      put = g => g.applyMatrix4(m),
      turn = (rows, n) => {
        const g = new T.LatheGeometry(
          rows.map(r => new T.Vector2(...r)),
          n,
        ).toNonIndexed();
        g.computeVertexNormals();
        return put(g);
      },
      wide = i % 2 ? 0.8 : 1;
    F.add(
      'gem',
      turn(
        [
          [0.001, -0.085],
          [0.026 * wide, -0.078],
          [0.042 * wide, -0.045],
          [0.04 * wide, -0.01],
          [0.018, 0.03],
          [0.016, 0.06],
        ],
        8,
      ),
      0.95,
    );
    F.add(
      'trim',
      turn(
        [
          [0.016, 0.045],
          [0.025, 0.05],
          [0.025, 0.066],
          [0.017, 0.072],
          [0.016, 0.05],
        ],
        10,
      ),
    );
    F.add(
      'leather',
      turn(
        [
          [0.017, 0.066],
          [0.014, 0.1],
          [0.001, 0.105],
        ],
        9,
      ),
      1.3,
    );
    F.add(
      'leather',
      put(
        cord(
          [
            [0, 0.13, -0.03],
            [0.03, 0.06, 0.0],
            [0.045 * wide, -0.02, 0.012],
            [0, -0.03, 0.046],
            [-0.045 * wide, -0.02, 0.012],
            [-0.03, 0.06, 0],
            [0, 0.13, -0.03],
          ],
          0.007,
          { n: 34, seg: 5 },
        ),
      ),
    );
  });
}
