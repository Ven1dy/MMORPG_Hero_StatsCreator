/**
 * Вставки в шейдер рельефа.
 */

export const RELIEF_HEAD = `
  uniform float uD,uS,uR,uG,t;
  uniform vec3 uC,uF;
  float hh(vec2 p) {
    return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);
  }
  float nn(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);
  }
`;

/* Проявление снизу вверх с рваным краем и вырез вокруг кисти */
export const RELIEF_CUT = `if(uF.z>0.&&length((vMapUv-uF.xy)*vec2(1.,1.5))>uF.z)discard;float dn=nn(vMapUv*vec2(16.,24.))*.6+nn(vMapUv*vec2(46.,70.))*.4;float dd=uD*1.5-vMapUv.y*1.02-dn*.42;if(uS>0.?(uD<1.&&dd<0.):(dd>=0.))discard;
      #include <alphatest_fragment>`;

/* Светлый контур, край проявления, призрачное свечение спутников */
export const RELIEF_LIGHT = `
  #include <emissivemap_fragment>
  {
    float fr=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
    totalEmissiveRadiance+=uC*pow(fr,2.6)*uR;
    if(uD<1.)totalEmissiveRadiance+=mix(uC,vec3(1.),.35)*exp(-abs(dd)*26.)*5.*step(.001,uD);
    if(uG>0.) {
      float sc=.75+.25*sin(vMapUv.y*60.-t*3.);
      totalEmissiveRadiance+=uC*(diffuseColor.r*.55+.18+pow(fr,1.6)*1.4)*sc;
      diffuseColor.rgb*=uC*.5;
      diffuseColor.a*=uG*smoothstep(.0,.3,vMapUv.y)*(.6+pow(fr,1.5)*.6);
    }
  }
`;
