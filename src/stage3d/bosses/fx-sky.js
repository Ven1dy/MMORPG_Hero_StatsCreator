/**
 * Небо под китом: грозовые облака из мягких пятен и разряды молний.
 */
import { T } from '../kit/three.js';
import { dice } from '../beasts/pet-mesh.js';
import { clock } from './hide.js';
import { glowing, mark, NOISE, thin } from './fx.js';

/* Облака: одна сетка квадратов, повернутых к камере. Верх светлый, низ темный, внутри вспышки молний */
export function clouds(n = 46, wide = 2.5) {
  const roll = dice(5),
    at = [],
    uv = [],
    size = [],
    ix = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      r = Math.sqrt((i + 0.5) / n) * wide,
      w = (1.5 - r * 0.28) * (0.8 + roll() * 0.4),
      p = [Math.cos(a) * r, 0.42 + roll() * 0.25 - r * 0.05, Math.sin(a) * r];
    for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) (at.push(...p), uv.push(x, y), size.push(w, i * 3.17));
    ix.push(...[0, 1, 2, 0, 2, 3].map(q => q + i * 4));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('size', new T.Float32BufferAttribute(size, 2));
  /* сначала четные пятна, потом нечетные: половина от всех закрывает ту же площадь */
  const quads = Array.from({ length: n }, (_, i) => ix.slice(i * 6, i * 6 + 6));
  g.setIndex([0, 1].flatMap(odd => quads.filter((_, i) => i % 2 === odd)).flat());
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: clock },
    vertexShader: `
  attribute vec2 size;
  uniform float t;
  varying vec4 v;
  void main() {
    vec3 p=position+vec3(sin(t*.23+size.y),.3*sin(t*.31+size.y*2.),cos(t*.19+size.y))*.12;
    v=vec4(uv,size.y,p.y);
    vec4 m=modelViewMatrix*vec4(p,1.);
    m.xy+=(uv-.5)*vec2(1.,.72)*size.x*length(modelMatrix[1].xyz);
    gl_Position=projectionMatrix*m;
  }
`,
    fragmentShader: `
  uniform float t;
  varying vec4 v;
  ${NOISE}
  void main() {
    vec2 p=v.xy-.5;
    float q=n(p*4.+v.z+t*.05)*.55+n(p*9.-v.z-t*.04)*.3+n(p*19.+v.z)*.15;
    float a=smoothstep(.5,.12,length(p)+(q-.5)*.42);
    float up=clamp(p.y*1.3+.45+(q-.5)*.9,0.,1.);
    vec3 c=mix(vec3(.018,.028,.06),vec3(.2,.29,.42),up*up);
    float flash=pow(max(0.,sin(t*.9+v.z*2.)),40.)*(.6+.4*sin(t*37.));
    c+=vec3(.3,.62,1.)*flash*(1.-up)*1.2;
    gl_FragColor=vec4(c,a*.62);
  }
`,
  });
  const o = mark(new T.Mesh(g, m), 'clouds');
  o.renderOrder = 1;
  o.onBeforeRender = () => thin(o, n, 6);
  return o;
}

/* Молнии: пары [откуда, куда]. Каждая вспыхивает на короткое время в свой момент */
export function bolts(list, c) {
  const roll = dice(9),
    at = [],
    next = [],
    side = [],
    ix = [];
  list.forEach(([a, b], k) => {
    const N = 11,
      line = Array.from({ length: N }, (_, i) => a.map((v, q) => v + (b[q] - v) * (i / (N - 1)) + (i % (N - 1) ? (roll() - 0.5) * 0.3 : 0)));
    line.forEach((p, i) => {
      const o = at.length / 3,
        n = line[i + 1] ?? p.map((v, q) => v * 2 - line[i - 1][q]);
      for (const s of [1, -1]) (at.push(...p), next.push(...n), side.push(s * (1 - i / N) * 0.022, k));
      if (i < N - 1) ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    });
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.setAttribute('next', new T.Float32BufferAttribute(next, 3));
  g.setAttribute('side', new T.Float32BufferAttribute(side, 2));
  g.setIndex(ix);
  const m = glowing(
    { c: { value: new T.Color(c) } },
    `
  attribute vec3 next;
  attribute vec2 side;
  uniform float t;
  varying float a;
  void main() {
    vec4 p=modelViewMatrix*vec4(position,1.),q=modelViewMatrix*vec4(next,1.);
    vec2 d=normalize(q.xy-p.xy+1e-5);
    p.xy+=vec2(-d.y,d.x)*side.x;
    float f=fract(t*.23+side.y*.37);
    a=step(f,.09)*(.55+.45*sin(t*70.+side.y));
    gl_Position=projectionMatrix*p;
  }
`,
    `
  uniform vec3 c;
  varying float a;
  void main() {
    if(a<=0.) discard;
    gl_FragColor=vec4(mix(c,vec3(1.),.4)*a*5.,0.);
  }
`,
  );
  return mark(new T.Mesh(g, m), 'bolts');
}
