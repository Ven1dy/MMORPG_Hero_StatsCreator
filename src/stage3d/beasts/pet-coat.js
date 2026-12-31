/**
 * Материал питомца: один на шкуру, доспех и свет. Все различия хранятся в вершинах.
 * color: обычный цвет, больше 1 - свечение. skin: [шероховатость, металл, рельеф, вертикаль].
 * Рельеф > 0 - шерсть, < 0 - чешуя (у металла и ниже -1 - зерно и царапины). Вертикаль 1 - шерсть растет вниз, 0 - вдоль тела.
 */
import { T } from '../kit/three.js';

const SIZE = 128;
let pattern;

/* Шум на квадрате без шва: nx и ny - число узлов */
function lattice(nx, ny, seed) {
  const a = Float32Array.from({ length: nx * ny }, (_, i) => {
    const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  });
  return (u, v) => {
    const x = u * nx,
      y = v * ny,
      i = Math.floor(x),
      j = Math.floor(y),
      s = (x - i) ** 2 * (3 - 2 * (x - i)),
      t = (y - j) ** 2 * (3 - 2 * (y - j)),
      at = (p, q) => a[(p % nx) + (q % ny) * nx];
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
  };
}

/* Чешуя внахлест: высота в точке, 8 рядов на квадрат */
function scale(u, v) {
  let best = 0;
  const y = v * 8,
    row = Math.floor(y);
  for (let r = row - 1; r <= row + 1; r++) {
    const shift = (r & 1) * 0.5,
      x = u * 8 - shift,
      dx = x - Math.floor(x) - 0.5,
      dy = y - r - 0.5,
      e = dy < 0 ? dy * 0.8 : dy * 1.25,
      d = Math.sqrt(dx * dx * 2.25 + e * e);
    best = Math.max(best, (1 - d * 1.15) * (0.75 - dy * 0.3));
  }
  return Math.max(0, best);
}

/* Каналы: R - пряди шерсти вдоль v, G - чешуя, B - зерно и царапины */
function patternTexture() {
  const d = new Uint8Array(SIZE * SIZE * 4),
    [h1, h2, h3] = [lattice(26, 3, 1), lattice(56, 5, 2), lattice(9, 2, 3)],
    [n1, n2, n3] = [lattice(6, 6, 4), lattice(17, 17, 5), lattice(48, 4, 6)];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE,
        v = y / SIZE,
        o = (y * SIZE + x) * 4;
      d[o] = 255 * (h1(u, v) * 0.45 + h2(u, v) * 0.35 + h3(u, v) * 0.2);
      d[o + 1] = 255 * Math.min(1, scale(u, v));
      d[o + 2] = 255 * (n1(u, v) * 0.45 + n2(u, v) * 0.35 + n3(u, v) * 0.2);
      d[o + 3] = 255;
    }
  const t = new T.DataTexture(d, SIZE, SIZE);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

const VERTEX = `
  attribute vec4 skin;
  varying vec4 vSkin;
  varying vec3 vAt,vOut;
`;

const FRAGMENT = `
  uniform sampler2D uPattern;
  uniform float uRepeat;
  varying vec4 vSkin;
  varying vec3 vAt,vOut;
`;

const COLOR = `
  #include <color_fragment>
  vec3 hot=max(vColor.rgb-1.,0.);
  float lamp=step(.001,hot.r+hot.g+hot.b);
  diffuseColor.rgb=mix(diffuseColor.rgb,hot*.6,lamp);
`;

/* Рисунок накладывается с трех сторон. У шерсти сбоку два направления: вдоль тела и вниз */
const RELIEF = `
  #include <normal_fragment_maps>
  float fur=max(vSkin.z,0.);
  {
    vec3 on=abs(normalize(vOut+vec3(0.,1e-5,0.))),w=on*on*on;
    w/=w.x+w.y+w.z;
    vec3 q=vAt*uRepeat;
    q+=.11*sin(q.zxy*2.3+1.7*sin(q.yzx*1.1));
    float hair=w.x*mix(texture2D(uPattern,vec2(q.y,q.z*.24)).r,texture2D(uPattern,vec2(q.z,q.y*.24)).r,vSkin.w)
      +w.y*texture2D(uPattern,vec2(q.x,q.z*.24)).r+w.z*texture2D(uPattern,vec2(q.x,q.y*.24)).r;
    vec2 r=(texture2D(uPattern,q.zy).gb*w.x+texture2D(uPattern,q.xz).gb*w.y+texture2D(uPattern,q.xy).gb*w.z);
    float rest=mix(r.x,r.y,max(step(.5,vSkin.y),step(vSkin.z,-1.05))),rough=max(-vSkin.z,0.),h=(hair-.5)*fur+(rest-.5)*rough;
    vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);
    float det=dot(px,r1);
    vec3 slope=sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*.004;
    normal=normalize(abs(det)*normal-slope);
    float fr=1.-abs(dot(normal,normalize(vViewPosition)));
    diffuseColor.rgb*=max(.2,1.+(hair-.5)*fur*.4+h*.15)*(1.+fur*fr*fr*.55);
    roughnessFactor=clamp(vSkin.x+(rest-.5)*rough*.25,.05,1.);
    metalnessFactor=vSkin.y;
  }
`;

const LIGHT = `
  #include <emissivemap_fragment>
  totalEmissiveRadiance+=hot;
`;

/* Новый материал: форму и материал освобождает dispose, рисунок и программа общие для всех питомцев */
export function coatMaterial(repeat = 5) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: T.DoubleSide });
  pattern ??= patternTexture();
  m.onBeforeCompile = s => {
    s.uniforms.uPattern = { value: pattern };
    s.uniforms.uRepeat = { value: repeat };
    s.vertexShader = VERTEX + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin=skin;vAt=position;vOut=normal;');
    s.fragmentShader =
      FRAGMENT +
      s.fragmentShader
        .replace('#include <color_fragment>', COLOR)
        .replace('#include <normal_fragment_maps>', RELIEF)
        .replace('#include <emissivemap_fragment>', LIGHT);
  };
  m.customProgramCacheKey = () => 'pet-coat';
  return m;
}
