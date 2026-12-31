/**
 * Оболочки вокруг бойца: щит, глухая защита, неуязвимость.
 */
import { T } from '../../kit/three.js';
import { LAYERED, makeBatch } from './batch.js';

/* spot - центр и поворот к врагу; size - полуоси и яркость; tint - цвет и доля передней половины; hit - ход волны от удара */
const VERTEX = `
  attribute vec4 spot,size,tint,hit;
  varying vec3 l,g,e;
  varying vec4 c,k;
  varying vec2 u;
  void main() {
    float s=sin(spot.w),o=cos(spot.w);
    vec3 p=position*size.xyz,n=normalize(normal/size.xyz);
    p=vec3(p.x*o+p.z*s,p.y,p.z*o-p.x*s)+spot.xyz;
    l=position;
    u=uv;
    g=vec3(n.x*o+n.z*s,n.y,n.z*o-n.x*s);
    e=cameraPosition-p;
    c=tint;
    k=vec4(size.w,hit.xyz);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`;

/* Враг со стороны +z оболочки: там пластины ярче и от удара расходится кольцо */
const FRAGMENT = `
  varying vec3 l,g,e;
  varying vec4 c,k;
  varying vec2 u;
  uniform float time;
  float hex(vec2 p) {
    p=abs(p);
    return max(dot(p,vec2(.5,.866)),p.x);
  }
  void main() {
    vec3 n=normalize(g),v=normalize(e);
    float r=pow(1.-abs(dot(n,v)),2.2),f=l.z*.5+.5;
    vec2 q=u*vec2(26.,14.),s=vec2(1.,1.732),a=mod(q,s)-s*.5,b=mod(q-s*.5,s)-s*.5;
    float h=smoothstep(.38,.5,min(hex(a),hex(b)));
    float x=(acos(clamp(l.z,-1.,1.))/3.1416-k.y*.8)*9.,w=exp(-x*x)*k.z;
    float y=.5+.5*sin(l.y*7.-time*2.6);
    float m=mix(1.,smoothstep(.45,.95,f),c.a);
    float t=(r*.85+h*(.1+.14*y+c.a*.25)+.025+c.a*.06)*m+w*(.35+h*.8);
    t*=smoothstep(-1.,-.8,l.y)*k.x;
    gl_FragColor=vec4(mix(c.rgb,vec3(1.),clamp(w*.5+r*r*.3,0.,.7))*t,clamp(t*.22,0.,.3));
  }
`;

export function makeShells(time) {
  const material = new T.ShaderMaterial({
      ...LAYERED,
      depthWrite: false,
      uniforms: { time },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
    }),
    batch = makeBatch(new T.SphereGeometry(1, 36, 24), material, 8, ['spot', 'size', 'tint', 'hit'], 11),
    { data } = batch;
  return {
    ...batch,
    /* Центр, поворот к врагу, полуширина и полувысота, цвет, яркость, front - только со стороны врага, wave - ход волны от удара */
    put(x, y, z, turn, wide, tall, c, light, front = 0, wave = 1, power = 0) {
      if (light <= 0.01) return;
      data.set([x, y, z, turn, wide, tall, wide, light, c.r, c.g, c.b, front, wave, power, 0, 0], batch.next());
    },
  };
}
