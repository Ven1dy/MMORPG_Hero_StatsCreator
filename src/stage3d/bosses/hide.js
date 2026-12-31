/**
 * Материал босса: один на все тело, поэтому босс рисуется за один вызов. Все различия хранятся в вершинах.
 * color - цвет, heat - цвет свечения (0 - нет). sway: [смещение x, y, z, фаза] - колебание вершины на видеокарте.
 * skin: [шероховатость, металл, сила рельефа, вид рельефа]. Вид: 0 - чешуя, 1 - камень, 2 - кожа.
 * Металл меньше нуля - светящиеся трещины: -1 - самые яркие.
 */
import { T } from '../kit/three.js';
import { hidePattern } from './hide-pattern.js';

/* Время движения: общее для всех боссов, на странице виден один */
export const clock = { value: 0 };

const VERTEX = `
  attribute vec4 skin,sway;
  attribute vec3 heat;
  varying vec4 vSkin;
  varying vec3 vAt,vOut,vHeat;
`;

const MOVE = `
  #include <begin_vertex>
  vSkin=skin;
  vAt=position;
  vOut=normal;
  vHeat=heat;
  transformed+=sway.xyz*(sin(uTime+sway.w)+.22*sin(uTime*2.3+sway.w*1.7));
`;

const FRAGMENT = `
  uniform sampler2D uPattern;
  uniform float uTime,uRepeat,uDepth,uPulse;
  uniform vec3 uRim,uEmber;
  varying vec4 vSkin;
  varying vec3 vAt,vOut,vHeat;
`;

const COLOR = `
  #include <color_fragment>
  /* на краю треугольника сглаживание берет точку вне его, и значения вершин уходят ниже нуля */
  diffuseColor.rgb=clamp(diffuseColor.rgb,0.,1.);
  vec3 hot=clamp(vHeat,0.,6.);
  /* к краю пятна свечение гаснет быстрее, чем посередине */
  hot*=min(1.,max(hot.r,max(hot.g,hot.b))*.42);
  float lamp=clamp((hot.r+hot.g+hot.b)*1.5,0.,1.);
`;

/* Рисунок накладывается с трех сторон, рельеф считается по разнице соседних точек экрана */
const RELIEF = `
  #include <normal_fragment_maps>
  {
    vec3 on=abs(normalize(vOut+vec3(0.,1e-5,0.))),w=on*on*on*on;
    w/=w.x+w.y+w.z;
    vec3 q=vAt*uRepeat;
    q+=.07*sin(q.zxy*1.9+1.7*sin(q.yzx*.9));
    vec4 m=texture2D(uPattern,q.zy)*w.x+texture2D(uPattern,q.xz)*w.y+texture2D(uPattern,q.xy)*w.z;
    float wide=texture2D(uPattern,q.xy*.21+q.zz*.13).g;
    float k=clamp(vSkin.w,0.,2.),h=m.r*max(0.,1.-k)+m.g*max(0.,1.-abs(k-1.))+m.b*max(0.,k-1.),rough=clamp(vSkin.z,0.,1.5);
    vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);
    float det=dot(px,r1);
    vec3 slope=sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*uDepth*rough;
    normal=normalize(abs(det)*normal-slope);
    float side=1.-abs(dot(normal,normalize(vViewPosition)));
    diffuseColor.rgb*=mix(1.,(.5+h)*(.55+.9*wide),min(1.,rough)*(1.-lamp));
    roughnessFactor=clamp(vSkin.x-(h-.4)*rough*.22,.06,1.);
    metalnessFactor=clamp(vSkin.y,0.,1.);
    float flow=texture2D(uPattern,vAt.xy*.16+vec2(vAt.z*.11,-uTime*.035)).g;
    hot*=mix(1.,.25+1.5*flow+.2*sin(uTime*1.3+vAt.y),uPulse);
    float seam=clamp(-vSkin.y,0.,1.);
    hot+=uEmber*seam*smoothstep(.02+.16*seam,.0,m.a-.03)*(.3+1.6*flow);
    hot+=uRim*side*side*side*max(0.,.45+.55*normal.y)*(1.-lamp);
  }
`;

const LIGHT = `
  #include <emissivemap_fragment>
  totalEmissiveRadiance+=hot;
`;

/* repeat - частота рисунка, depth - глубина рельефа, pulse - переливы свечения, rim - цвет кромки, ember - цвет трещин */
export function hideMaterial({ repeat = 1.2, depth = 0.02, pulse = 0.4, rim = '#000', ember = '#ff5a14', heat = 4 }) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: T.DoubleSide }),
    own = {
      uTime: clock,
      uPattern: { value: hidePattern() },
      uRepeat: { value: repeat },
      uDepth: { value: depth },
      uPulse: { value: pulse },
      uRim: { value: new T.Color(rim) },
      uEmber: { value: new T.Color(ember).multiplyScalar(heat) },
    };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = 'uniform float uTime;' + VERTEX + s.vertexShader.replace('#include <begin_vertex>', MOVE);
    s.fragmentShader =
      FRAGMENT +
      s.fragmentShader
        .replace('#include <color_fragment>', COLOR)
        .replace('#include <normal_fragment_maps>', RELIEF)
        .replace('#include <emissivemap_fragment>', LIGHT);
  };
  m.customProgramCacheKey = () => 'boss-hide';
  return m;
}

/* Тень движется вместе с телом */
export function hideShadow() {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uTime = clock;
    s.vertexShader =
      'uniform float uTime; attribute vec4 sway;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=sway.xyz*(sin(uTime+sway.w)+.22*sin(uTime*2.3+sway.w*1.7));');
  };
  m.customProgramCacheKey = () => 'boss-shadow';
  return m;
}
