/**
 * Твердые предметы эффектов: стрелы, лед, камни. Свет считает свой шейдер, источники сцены не нужны.
 */
import { T } from '../../kit/three.js';
import { LAYERED, makeBatch } from './batch.js';
import { arrowGeometry, iceGeometry, rockGeometry } from './solid-shapes.js';

/* m0, m1, m2 - строки матрицы места; tint - цвет и непрозрачность; look - жар, светящийся край, номер, блик */
const VERTEX = `
  attribute vec4 m0,m1,m2,tint,look;
  varying vec3 l,g,e;
  varying vec4 c,k;
  float sq(vec3 a) {
    return max(dot(a,a),1e-6);
  }
  void main() {
    vec4 p=vec4(position,1.);
    vec3 s=vec3(sq(vec3(m0.x,m1.x,m2.x)),sq(vec3(m0.y,m1.y,m2.y)),sq(vec3(m0.z,m1.z,m2.z)));
    vec3 o=normal/s,w=vec3(dot(m0,p),dot(m1,p),dot(m2,p));
    l=position;
    g=vec3(dot(m0.xyz,o),dot(m1.xyz,o),dot(m2.xyz,o));
    e=cameraPosition-w;
    c=tint;
    k=look;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }
`;

const FRAGMENT = `
  varying vec3 l,g,e;
  varying vec4 c,k;
  void main() {
    vec3 n=normalize(g),v=normalize(e),h=normalize(v+vec3(-.4,.6,.7));
    n*=sign(dot(n,v)+1e-4);
    float d=.32+.7*max(dot(n,vec3(-.4,.6,.7)),0.),r=pow(1.-max(dot(n,v),0.),2.5);
    vec3 o=c.rgb*d+c.rgb*r*k.y+vec3(pow(max(dot(n,h),0.),40.)*k.w);
    vec3 q=sin(l*6.+k.z*7.+sin(l.yzx*9.));
    float t=smoothstep(.55,.0,abs(q.x+q.y*.6+q.z*.4));
    o+=vec3(1.7,.5,.09)*k.x*(t+.18+r*.8);
    float a=clamp(c.a+r*k.y*.4*step(c.a,.99),0.,1.);
    gl_FragColor=vec4(o*a,a);
  }
`;

/* Предмет короче этого занимает на экране меньше пикселя и мерцает */
const SMALL = 0.05;

const NAMES = ['m0', 'm1', 'm2', 'tint', 'look'];

/* Три пакета с одним материалом: { arrow, ice, rock } */
export function makeSolids() {
  const material = new T.ShaderMaterial({ ...LAYERED, side: T.DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT }),
    batch = (g, max) => withPut(makeBatch(g, material, max, NAMES, 10));
  return { arrow: batch(arrowGeometry(), 24), ice: batch(iceGeometry(), 160), rock: batch(rockGeometry(), 48) };
}

const x = new T.Vector3(),
  y = new T.Vector3(),
  z = new T.Vector3();

/* put: точка, куда смотрит +y, длина и толщина, цвет, непрозрачность, жар, край, поворот вокруг оси, блик */
function withPut(batch) {
  const { data } = batch;
  return {
    ...batch,
    put(px, py, pz, dx, dy, dz, long, thick, c, alpha, heat = 0, rim = 0, spin = 0, shine = 0.6) {
      if (alpha <= 0.01 || long <= SMALL) return;
      y.set(dx, dy, dz).normalize();
      x.set(y.y, -y.x, 0.31).cross(y).normalize();
      z.crossVectors(x, y);
      const s = Math.sin(spin) * thick,
        o = Math.cos(spin) * thick,
        i = batch.next(),
        row = (j, a, b, c, d) => {
          data[j] = a * o + c * s;
          data[j + 1] = b * long;
          data[j + 2] = c * o - a * s;
          data[j + 3] = d;
        };
      row(i, x.x, y.x, z.x, px);
      row(i + 4, x.y, y.y, z.y, py);
      row(i + 8, x.z, y.z, z.z, pz);
      data[i + 12] = c.r;
      data[i + 13] = c.g;
      data[i + 14] = c.b;
      data[i + 15] = alpha;
      data[i + 16] = heat;
      data[i + 17] = rim;
      data[i + 18] = spin;
      data[i + 19] = shine;
    },
  };
}
