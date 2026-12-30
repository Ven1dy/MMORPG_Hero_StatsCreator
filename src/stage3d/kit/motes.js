/**
 * Частицы: искры, снег, пыльца.
 */
import { color, vec3 } from './math.js';
import { T } from './three.js';

/* Частицы: at - откуда, rise - куда за одну жизнь, orb - радиус орбиты */
export function addMotes(
  shared,
  to,
  { n = 40, c = '#fff', size = 0.06, at, rise = [0, 0.6, 0], speed = 0.35, op = 1, orb = 0, layer },
) {
  const p = new Float32Array(n * 3),
    s = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    p.set(at(i / n, i), i * 3);
    s.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('s', new T.BufferAttribute(s, 4));
  const m = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        t: shared.t,
        px: shared.px,
        c: { value: color(c) },
        r: { value: vec3(...rise) },
        k: { value: vec3(size, speed, op) },
        o: { value: orb },
      },
      vertexShader: `
  attribute vec4 s;
  uniform float t,px,o;
  uniform vec3 r,k;
  varying float a,w;
  void main() {
    float f=fract(s.x+t*k.y*(.6+.8*s.y));
    vec3 p=position+r*f*(.5+s.z)+vec3(sin(t*1.3+s.x*40.),cos(t*1.1+s.y*40.),sin(t+s.z*40.))*.05;
    if(o>0.) {
      float g=s.x*6.283+t*(1.2+s.y*1.6)*(s.z>.5?1.:-1.);
      float q=o*(.45+.75*s.w);
      p=position+vec3(cos(g)*q,sin(g*1.3+s.y*6.)*q*.55,sin(g)*q);
    }
    w=s.w;
    a=(o>0.?.6+.4*sin(t*4.+s.x*50.):sin(f*3.1416))*k.z;
    vec4 m=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*m;
    gl_PointSize=max(1.5,px*k.x*(.45+s.w)/-m.z);
  }
`,
      fragmentShader: `
  uniform vec3 c;
  varying float a,w;
  void main() {
    float d=length(gl_PointCoord-.5)*2.;
    float k=exp(-d*d*5.)+exp(-d*d*40.);
    gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.35,0.,d)*.7)*k*a*1.6*smoothstep(1.,.7,d),1.);
  }
`,
    }),
  );
  m.frustumCulled = false;
  m.userData.fx = 1;
  if (layer !== undefined) m.layers.set(layer);
  to.add(m);
  return m;
}
