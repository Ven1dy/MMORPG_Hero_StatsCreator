/**
 * Материал деталей арены: рассеянный свет, светлый край, отсвет от пола, свечение и покачивание. Один шейдер на все арены.
 */
import { color } from '../../kit/math.js';
import { grit } from '../../kit/textures.js';
import { T } from '../../kit/three.js';

const tone = ([hex, k] = ['#000', 0]) => color(hex).multiplyScalar(k);

const VERTEX_HEAD = 'uniform float uT;uniform vec3 uSway;varying vec3 vPlace;\n';

/* uSway: размах, высота покоя, сторона, куда размах растет: 1 - вверх, -1 - вниз */
const VERTEX_BODY = `
  #include <begin_vertex>
  float vary=0.;
  #ifdef USE_INSTANCING
    vary=instanceMatrix[3].x*.9+instanceMatrix[3].z*.7;
  #endif
  float loose=max(0.,(position.y-uSway.y)*uSway.z);
  transformed.z+=sin(uT*1.15+position.y*1.7+vary)*uSway.x*loose;
  transformed.x+=sin(uT*.8+position.y*.9+vary*1.7)*uSway.x*.5*loose;
`;

const VERTEX_UP = `
  #include <project_vertex>
  vec4 place=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    place=instanceMatrix*place;
  #endif
  vPlace=(modelMatrix*place).xyz;
`;

const FRAGMENT_HEAD = 'uniform vec4 uRim,uLow;uniform vec2 uGrain;uniform sampler2D uGrit;varying vec3 vPlace;\n';

/* Зерно поверхности: картинка проецируется по месту, поэтому у форм не нужны координаты рисунка */
const FRAGMENT_COLOR = `
  #include <color_fragment>
  vec2 spot=vec2(vPlace.x+vPlace.z*.83,vPlace.y)*uGrain.x;
  float grain=smoothstep(.36,.78,texture2D(uGrit,spot).g*.6+texture2D(uGrit,spot*.23).g*.4);
  diffuseColor.rgb*=1.+(grain-.5)*uGrain.y;
  float ember=mix(1.,grain*grain*2.6,step(1.,uGrain.y));
`;

/* У листьев и травы нормаль общая для обеих сторон: иначе половина травинок черная */
const FRAGMENT_NORMAL = `
  #include <normal_fragment_begin>
  #ifdef DOUBLE_SIDED
    normal=normalize(vNormal);
  #endif
`;

const FRAGMENT_BODY = `
  #include <emissivemap_fragment>
  totalEmissiveRadiance*=ember;
  totalEmissiveRadiance+=uRim.rgb*pow(1.-abs(dot(normal,normalize(vViewPosition))),uRim.w);
  totalEmissiveRadiance+=uLow.rgb*exp(-max(vPlace.y,0.)*uLow.w)*(1.+(grain-.5)*uGrain.y);
`;

/* skin - строка skins из описания арены: color, flat, rim [цвет, сила, резкость], low [цвет, сила, спад с высотой],
   glow [цвет, сила], grain [повторов на единицу, контраст: от 1 зерно видно и в свечении], sway [размах, высота, сторона]. more - прочие поля материала */
export function scenery(stage, skin, more) {
  const m = new T.MeshLambertMaterial({
    color: skin.color,
    flatShading: !!skin.flat,
    side: skin.sway ? T.DoubleSide : T.FrontSide,
    emissive: tone(skin.glow),
    ...more,
  });
  const own = {
    uT: stage.uniforms.t,
    uSway: { value: new T.Vector3(...(skin.sway ?? [0, 0, 1])) },
    uGrit: { value: grit },
    uGrain: { value: new T.Vector2(...(skin.grain ?? [0.4, 0])) },
    uRim: { value: new T.Vector4(...tone(skin.rim).toArray(), skin.rim?.[2] ?? 2) },
    uLow: { value: new T.Vector4(...tone(skin.low).toArray(), skin.low?.[2] ?? 1) },
  };
  m.onBeforeCompile = x => {
    Object.assign(x.uniforms, own);
    /* Залу тени не нужны: без этих строк шейдер дешевле */
    x.vertexShader =
      '#undef USE_SHADOWMAP\n' +
      VERTEX_HEAD +
      x.vertexShader.replace('#include <begin_vertex>', VERTEX_BODY).replace('#include <project_vertex>', VERTEX_UP);
    x.fragmentShader =
      '#undef USE_SHADOWMAP\n' +
      FRAGMENT_HEAD +
      x.fragmentShader
        .replace('#include <color_fragment>', FRAGMENT_COLOR)
        .replace('#include <normal_fragment_begin>', FRAGMENT_NORMAL)
        .replace('#include <emissivemap_fragment>', FRAGMENT_BODY);
  };
  m.customProgramCacheKey = () => 'arena-scenery';
  return m;
}
