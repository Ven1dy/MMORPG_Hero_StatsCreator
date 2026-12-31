/**
 * Сбруя четвероногого питомца по ступени украшений k.g: ошейник с камнем, подпруга, щиток на груди,
 * наплечники, гребень на спине. Размеры и места приходят в spec, форма ложится на тело f.
 */
import { around, band, gearPaints, jewel, part, plate, rune, spike } from './pet-gear.js';

const FRONT = Math.PI / 2;

/* Контур щитка: полуширина w, верх up, острый низ down */
const crest = (w, up, down) => a => {
  const s = Math.sin(a),
    c = Math.cos(a);
  return [Math.sign(c) * Math.abs(c) ** 0.8 * w * (s < 0 ? 1 + s * 0.35 : 1), s > 0 ? s * up : -(Math.abs(s) ** 1.5) * down];
};

/* spec: neck { c, ax, w }, girth { c, ax, w }, chest { from, dir, far, w, up, down },
   side { y, z, w, up, down }, ridge { n, at(i) -> [откуда, куда], w }, size - крупность деталей.
   Возвращает { parts, bare }: куски сбруи и проверку, растет ли в точке шерсть */
export function harness(k, f, { neck: N, girth: G, chest: C, side: D, ridge: R, size: z = 1 }) {
  const P = gearPaints(k),
    neck = around(f, N.c, N.ax, N.reach ?? 0.6),
    rich = k.g > 1,
    wide = N.w * (rich ? 1.25 : 1),
    out = [part(band(neck, wide, 0.02 * z), rich ? P.steel : P.strap)],
    edge = (place, at, w, h) => part(band((a, q, o) => place(a, q + at, o), w * z, h * z, 0.005 * z), P.trim),
    stone = neck(FRONT, 0, 0.03 * z),
    /* У наклонного ошейника камень смотрит вперед, а не в землю */
    gaze = [0, Math.max(stone.out[1], -0.25), Math.max(stone.out[2], 0.6)],
    covers = [];
  if (k.g) for (const s of [-0.5, 0.5]) out.push(edge(neck, s * wide, 0.014, 0.025));
  out.push(jewel(P, stone.p.map((v, i) => v + gaze[i] * 0.02 * z), gaze, (0.036 + k.g * 0.004) * z));
  if (rich || !k.g)
    for (let i = 1; i < 10; i++) {
      const s = neck(FRONT + (i / 10) * Math.PI * 2, 0, 0.026 * z);
      out.push(spike(P.trim, s.p, s.out, (k.g > 2 ? 0.075 : 0.025) * z, 0.015 * z, 4));
    }
  if (k.g && G) {
    const girth = around(f, G.c, G.ax);
    out.push(part(band(girth, G.w, 0.022 * z), P.strap));
    if (rich) for (const s of [-0.5, 0.5]) out.push(edge(girth, s * G.w, 0.012, 0.027));
    covers.push((x, y, w) => Math.abs((x - G.c[0]) * G.ax[0] + (y - G.c[1]) * G.ax[1] + (w - G.c[2]) * G.ax[2]) < G.w * 0.5);
  }
  if (k.g && C) {
    const t = [0, -C.dir[2], C.dir[1]],
      [mesh, at] = plate(P, f, (u, v) => [[C.from[0] + u, C.from[1] + t[1] * v, C.from[2] + t[2] * v], C.dir, C.far], crest(C.w * (1 + k.g * 0.06), C.up, C.down), { off: 0.03 * z, dome: 0.025 * z, rim: 0.012 * z }),
      mark = [[0, 0.3], [0.32, -0.25], [0, -0.75], [-0.32, -0.25], [0, 0.3]];
    out.push(mesh);
    if (rich) out.push(rune(P, mark.map(([u, v]) => at(u * C.w, v * (v > 0 ? C.up : C.down), 0.055 * z).p), 0.007 * z));
    const c = at(0, -C.down * 0.2, 0).p;
    covers.push((x, y, w) => Math.abs(x) < C.w * 0.85 && Math.hypot(y - c[1], w - c[2]) < (C.up + C.down) * 0.42);
  }
  if (rich && D) {
    for (const s of [1, -1]) {
      const [mesh, at] = plate(P, f, (u, v) => [[s * 0.8, D.y + v, D.z + u], [-s, 0, 0]], crest(D.w, D.up, D.down), { off: 0.035 * z, dome: 0.035 * z, m: k.g > 3 ? P.trim : P.steel, rim: 0.013 * z });
      out.push(mesh);
      if (k.g < 3) continue;
      const top = at(0, D.up * 0.75, 0.05 * z),
        line = q => rune(P, q.map(([u, v]) => at(u * D.w, v * D.down, 0.064 * z).p), 0.007 * z);
      out.push(line([[-0.45, 0.16], [0, -0.5], [0.45, 0.16]]), jewel(P, at(0, 0.01, 0.075 * z).p, at(0, 0.01).n, 0.026 * z));
      out.push(spike(P.trim, top.p, [s * 0.75, 0.75, -0.35], 0.17 * z, 0.026 * z));
    }
    covers.push((x, y, w) => Math.abs(x) > 0.05 && Math.hypot((w - D.z) / D.w, (y - D.y + D.down * 0.2) / (D.down * 0.8)) < 0.95);
  }
  if (k.g > 2 && R)
    for (let i = 0; i < R.n; i++) {
      const [from, dir] = R.at(i),
        t = [0, -dir[2], dir[1]],
        [mesh, at] = plate(P, f, (u, v) => [[u, from[1] + t[1] * v, from[2] + t[2] * v], dir], a => [Math.cos(a) * R.w, Math.sin(a) * R.w * 1.15], { off: 0.03 * z, dome: 0.02 * z, seg: 6, rim: 0.009 * z }),
        root = at(0, 0, 0.045 * z).p,
        back = [0, -dir[1] * 0.85 + dir[2] * 0.5, -dir[2] * 0.85 - Math.abs(dir[1]) * 0.55];
      out.push(mesh, spike(k.g > 3 ? P.gem : P.trim, root, back, (0.135 - i * 0.012) * z, 0.022 * z));
      covers.push((x, y, w) => Math.abs(x) < R.w && Math.hypot(y - root[1], w - root[2]) < R.w * 1.5);
    }
  return { parts: out, bare: ([x, y, w]) => !covers.some(c => c(x, y, w)) };
}
