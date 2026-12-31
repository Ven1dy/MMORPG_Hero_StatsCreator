/**
 * Огонь и искры боссов: все языки пламени одного босса - одна сетка, все искры - одна сетка точек.
 */
import { graphics } from '../../core/graphics.js';
import { T } from '../kit/three.js';
import { clock } from './hide.js';

export const mark = (o, name) => {
  o.frustumCulled = false;
  o.userData.fx = 1;
  o.name = name;
  return o;
};
/* При низкой графике рисуется первая половина из n элементов. Вызывать перед каждым выводом сетки */
export const thin = (o, n, per = 1) => o.geometry.setDrawRange(0, (graphics().effects ? n : n >> 1) * per);
export const glowing = (uniforms, vertexShader, fragmentShader) =>
  new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: clock, ...uniforms }, vertexShader, fragmentShader });

/* Шум для пламени и облаков: функция n(vec2) от 0 до 1 */
export const NOISE = `
  float h(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
  float n(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
  }
`;

/* Языки пламени: list - [x, y, z, ширина, высота], c - цвет. Каждый язык повернут к камере */
export function flames(list, c) {
  const at = [],
    uv = [],
    size = [],
    ix = [];
  list.forEach(([x, y, z, w, h], i) => {
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) (at.push(x, y, z), uv.push(a, b), size.push(w, h, i * 7.31));
    ix.push(...[0, 1, 2, 0, 2, 3].map(q => q + i * 4));
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('size', new T.Float32BufferAttribute(size, 3));
  g.setIndex(ix);
  const m = glowing(
    { c: { value: new T.Color(c) } },
    `
  attribute vec3 size;
  varying vec3 v;
  void main() {
    v=vec3(uv,size.z);
    vec4 m=modelViewMatrix*vec4(position,1.);
    vec3 up=normalize(vec3((viewMatrix*vec4(0.,1.,0.,0.)).xy,.001)),side=vec3(up.y,-up.x,0.);
    float k=length(modelMatrix[1].xyz);
    m.xyz+=(side*(uv.x-.5)*size.x+up*uv.y*size.y*(.9+.1*sin(size.z)))*k;
    gl_Position=projectionMatrix*m;
  }
`,
    `
  varying vec3 v;
  uniform float t;
  uniform vec3 c;
  ${NOISE}
  void main() {
    vec2 p=vec2(v.x-.5,v.y);
    float q=n(vec2(p.x*5.+v.z,p.y*3.2-t*2.1))*.6+n(vec2(p.x*11.-v.z,p.y*7.-t*3.6))*.4;
    p.x+=(q-.5)*.5*p.y;
    float w=.42*pow(max(0.,1.-p.y),.75)*smoothstep(0.,.2,p.y+.04),a=smoothstep(w,w*.1,abs(p.x))*smoothstep(1.,.35,p.y+q*.45);
    a*=smoothstep(0.,.18,p.y);
    gl_FragColor=vec4(mix(c*1.1,mix(c,vec3(1.,.72,.3),.6)*1.5,a*a)*a,0.);
  }
`,
  );
  return mark(new T.Mesh(g, m), 'flames');
}

/* Искры: n штук, at(i) - откуда, rise - куда за одну жизнь, size - размер точки в единицах сцены */
export function sparks(n, at, { c = '#ff8a3a', rise = [0, 1.6, 0], size = 0.05, speed = 0.3, wild = 0.35 } = {}) {
  const p = [],
    s = [];
  for (let i = 0; i < n; i++) (p.push(...at(i)), s.push(Math.random(), Math.random(), Math.random()));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('s', new T.Float32BufferAttribute(s, 3));
  /* высота холста в точках: размер искры не зависит от размера окна */
  const px = { value: 900 },
    m = glowing(
      { px, c: { value: new T.Color(c) }, r: { value: new T.Vector3(...rise) }, k: { value: new T.Vector3(size, speed, wild) } },
      `
  attribute vec3 s;
  uniform float t,px;
  uniform vec3 r,k;
  varying float a;
  void main() {
    float f=fract(s.x+t*k.y*(.6+.8*s.y));
    vec3 q=position+r*f*(.4+s.z)+vec3(sin(t*.9+s.x*40.)+sin(f*9.+s.y*20.),0.,cos(t*.8+s.y*40.)+cos(f*8.+s.z*20.))*k.z*f*.5;
    a=smoothstep(0.,.08,f)*smoothstep(1.,.45,f)*(.7+.3*sin(t*9.+s.z*50.));
    vec4 m=modelViewMatrix*vec4(q,1.);
    gl_Position=projectionMatrix*m;
    gl_PointSize=max(1.5,px*projectionMatrix[1][1]*.5*k.x*(.4+s.z)/-m.z);
  }
`,
      `
  uniform vec3 c;
  varying float a;
  void main() {
    float d=length(gl_PointCoord-.5)*2.,k=exp(-d*d*4.)*smoothstep(1.,.6,d);
    gl_FragColor=vec4(mix(c,vec3(1.,.95,.85),smoothstep(.4,0.,d)*.6)*k*a*2.2,0.);
  }
`,
    ),
    o = mark(new T.Points(g, m), 'sparks'),
    size2 = new T.Vector2();
  o.onBeforeRender = r => {
    thin(o, n);
    const to = r.getRenderTarget();
    px.value = to ? to.height : r.getDrawingBufferSize(size2).y;
  };
  return o;
}
