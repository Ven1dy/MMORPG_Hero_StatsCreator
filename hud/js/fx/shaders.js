/**
 * Шейдеры сцены: слой картинки, частицы, круги на полу и ленты.
 */
const NOISE = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 1.7) * 0.17; }`;

export const LAYER_VERT = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/* warp - волна, tint - добавленный свет, fade - прозрачность, melt - растворение по шуму */
export const LAYER_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D map;
  uniform vec3 tint;
  uniform float fade, melt, warp, time, lift;
  ${NOISE}
  void main() {
    vec2 uv = vUv;
    if (warp > 0.0) uv += (vec2(fbm(uv * 14.0 + time * 0.7), fbm(uv * 14.0 - time * 0.6 + 9.0)) - 0.5) * warp;
    vec4 c = texture2D(map, uv);
    c.rgb = c.rgb * (1.0 + lift) + tint * (0.25 + c.rgb);
    float a = c.a * fade;
    if (melt > 0.0) a *= smoothstep(melt * 1.25 - 0.2, melt * 1.25, fbm(vUv * 9.0));
    gl_FragColor = vec4(c.rgb, a);
  }`;

export const POINT_VERT = `
  attribute vec4 look;
  attribute vec4 tone;
  uniform float ratio;
  varying vec4 vTone;
  varying vec2 vLook;
  void main() {
    vTone = tone;
    vLook = look.yz;
    gl_PointSize = max(1.0, look.x * ratio);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

/* Вид частицы: 0 свечение, 1 звезда, 2 язык пламени, 3 осколок, 4 клуб дыма */
export const POINT_FRAG = `
  precision highp float;
  varying vec4 vTone;
  varying vec2 vLook;
  ${NOISE}
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float s = sin(vLook.y), c = cos(vLook.y);
    p = mat2(c, -s, s, c) * p;
    float r = length(p), a = 0.0;
    vec3 col = vTone.rgb;
    if (vLook.x < 0.5) { a = pow(max(0.0, 1.0 - r), 2.2); col += a * a * 0.2; }
    else if (vLook.x < 1.5) {
      float k = max(0.0, 1.0 - r);
      a = k * k * 0.5 + 0.05 * k / (abs(p.x) + 0.05) + 0.05 * k / (abs(p.y) + 0.05);
      col += a * 0.2;
    } else if (vLook.x < 2.5) {
      /* Острие смотрит вверх, основание широкое, край рвет шум */
      float up = clamp(0.5 - p.y * 0.5, 0.0, 1.0);
      float n = fbm(vec2(p.x * 2.4 + vLook.y * 7.0, p.y * 2.0 + vTone.a * 4.0));
      float side = abs(p.x + (n - 0.5) * 0.9 * up) / mix(0.5, 0.04, pow(up, 1.3));
      a = smoothstep(1.0, 0.15, side + (n - 0.5) * 0.7) * smoothstep(0.0, 0.22, up) * smoothstep(1.0, 0.75, up);
      col = mix(vec3(0.85, 0.16, 0.02), vTone.rgb, smoothstep(0.1, 0.6, a));
      col = mix(col, vec3(1.0, 0.74, 0.3), pow(a, 3.0) * 0.4);
    } else if (vLook.x < 3.5) {
      float d = abs(p.x) * 3.4 + abs(p.y);
      a = smoothstep(1.0, 0.72, d);
      col *= p.x > 0.0 ? 0.95 : 0.6;
    } else {
      float n = fbm(p * 1.7 + vLook.y);
      a = smoothstep(1.0, 0.0, r + (n - 0.5) * 0.9) * 0.8;
    }
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * vTone.a);
  }`;

/* Круг на полу. kind: 0 огонь, 1 иней, 2 вир, 3 ударная волна, 4 свечение */
export const FLOOR_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 tint, edge;
  uniform float fade, time, grow;
  uniform int kind;
  ${NOISE}
  void main() {
    vec2 p = (vUv * 2.0 - 1.0) * 1.2;
    float r = length(p), t = atan(p.y, p.x), a = 0.0;
    vec3 col = tint;
    if (kind == 0) {
      float n = fbm(vec2(cos(t), sin(t)) * 9.0 + vec2(time * 0.5, r * 6.0 - time));
      float rim = (0.016 / (abs(r - 0.985 - (n - 0.5) * 0.09) + 0.014) - 0.09) * smoothstep(0.22, 0.6, n);
      float patches = smoothstep(0.57, 0.72, fbm(p * 4.2 + 3.0)) * smoothstep(1.0, 0.8, r);
      float glow = smoothstep(0.63, 0.78, fbm(p * 7.0 + time * 0.12)) * patches;
      a = clamp(rim, 0.0, 1.0) * 0.95 + patches * 0.62;
      col = mix(vec3(0.07, 0.05, 0.05), mix(tint, edge, clamp(rim * rim, 0.0, 1.0) * 0.8), clamp(rim * 1.4 + glow * 1.5, 0.0, 1.0));
    } else if (kind == 1) {
      float n = fbm(p * 5.0), v = abs(fbm(p * 9.0 + 4.0) - 0.5);
      float front = smoothstep(grow * 1.08, grow * 1.08 - 0.18, r + (n - 0.5) * 0.16);
      float veins = smoothstep(0.055, 0.0, v);
      a = front * (0.06 + n * n * 0.75 + veins * 0.55) * smoothstep(1.08, 0.9, r);
      col = mix(tint, edge, veins * 0.8 + smoothstep(0.12, 0.0, abs(r - grow)) * 0.5);
    } else if (kind == 2) {
      float arm = sin(t * 3.0 + log(r + 0.04) * 6.0 + time * 7.0) * 0.5 + 0.5;
      float n = fbm(vec2(t * 2.0 + time * 2.0 + log(r + 0.05) * 3.0, r * 6.0));
      a = smoothstep(1.0, 0.72, r) * (0.3 + arm * n * 1.1) ;
      col = mix(tint * 0.5, edge, arm * n * 1.2) * smoothstep(0.0, 0.22, r);
    } else if (kind == 3) {
      float d = r - grow;
      a = smoothstep(0.16, 0.0, abs(d)) * (d > 0.0 ? 1.0 : 0.7) + smoothstep(grow, grow * 0.3, r) * 0.0;
      a += smoothstep(0.4, 0.0, -d) * step(d, 0.0) * 0.28;
      col = mix(tint, edge, smoothstep(0.05, 0.0, abs(d)));
    } else a = pow(max(0.0, 1.0 - r), 1.6);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * fade);
  }`;

export const RIBBON_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 tint, edge;
  uniform float fade, time, flow;
  ${NOISE}
  void main() {
    float d = abs(vUv.y * 2.0 - 1.0);
    float n = flow > 0.0 ? 0.45 + fbm(vec2(vUv.x * 9.0 - time * flow, vUv.y * 3.0)) * 0.9 : 1.0;
    float core = smoothstep(0.34, 0.05, d), halo = pow(max(0.0, 1.0 - d), 2.4);
    gl_FragColor = vec4(mix(tint, edge, core), (core + halo * 0.6) * n * fade);
  }`;
