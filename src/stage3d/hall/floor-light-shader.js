/**
 * Шейдер света и теней пола. Результат: цвет - добавленный свет, прозрачность - во сколько раз темнее пол под ним.
 */

import { TOP } from './podium.js';

export const FLOOR_VERTEX = `
  varying vec3 w;
  void main() {
    w=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }
`;

/* uTouch - карта касаний, uOut - силуэты, uShade - сила теней: витраж, левая и правая жаровни.
   uFire - места жаровен, w - яркость. uGlow - свечение оружия: место на полу и яркость */
export const FLOOR_FRAGMENT = `
  uniform sampler2D uTouch,uOut,uRose,uStone;
  uniform mat4 uTouchM,uOutM[3];
  uniform vec3 uShade,uSun,uFireC,uGlowC;
  uniform vec4 uFire[2],uGlow;
  uniform float uCell;
  varying vec3 w;
  float noise(vec2 p) {
    return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));
  }
  /* Доля закрытого света. Чем выше деталь над полом, тем мягче край тени; lamp - размер источника */
  float shade(mat4 m, float cell, float lamp) {
    vec4 p=m*vec4(w,1.);
    vec2 u=p.xy/p.w;
    if(p.w<=0.||min(u.x,u.y)<.02||max(u.x,u.y)>.98) return 0.;
    vec2 c=textureLod(uOut,vec2((u.x+cell)/3.,u.y),4.).rg;
    if(c.r<.004) return 0.;
    float q=lamp*(.0025+clamp(1.-c.g/c.r,0.,1.)*.05),l=max(0.,log2(q*uCell*.9)),a=noise(gl_FragCoord.xy)*6.283,s=0.;
    for(int i=0;i<6;i++) {
      vec2 o=vec2(cos(a),sin(a))*q*sqrt((float(i)+.5)/6.);
      s+=textureLod(uOut,vec2((clamp(u.x+o.x,.01,.99)+cell)/3.,u.y+o.y),l).r;
      a+=2.39996;
    }
    return s/6.;
  }
  vec3 fire(vec4 f, float dark) {
    vec3 l=f.xyz-w;
    float d=dot(l,l);
    return uFireC*f.w*l.y/(sqrt(d)*(1.+d*.42))*(1.-dark);
  }
  void main() {
    vec2 u=(uTouchM*vec4(w,1.)).xy;
    float r=length(w.xz),near=smoothstep(.5,.46,max(abs(u.x-.5),abs(u.y-.5)));
    /* вплотную к подошве темно, вокруг нее широкое мягкое пятно */
    float close=min(1.,textureLod(uTouch,u,2.8).r*2.4),round=min(1.,textureLod(uTouch,u,4.2).g*3.2),wide=min(1.,textureLod(uTouch,u,5.4).g*4.);
    float ao=near*(1.-(1.-close*.9)*(1.-round*.7)*(1.-wide*.65));
    float sun=uShade.x>0.?shade(uOutM[0],0.,1.)*uShade.x:0.;
    float a=uShade.y>0.?shade(uOutM[1],1.,1.8)*uShade.y:0.,b=uShade.z>0.?shade(uOutM[2],2.,1.8)*uShade.z:0.;
    vec2 q=w.xz*float(${0.5 / TOP})+.5;
    float stone=r<${TOP}?.55+2.2*texture2D(uStone,q).g:.42;
    vec2 e=(w.xz-vec2(.25,.75))/vec2(6.4,7.);
    vec3 light=uSun*(.22+textureLod(uRose,e+.5,3.4).r)*smoothstep(.5,.36,length(e))*(1.-sun);
    light+=fire(uFire[0],a)+fire(uFire[1],b);
    vec2 g=w.xz-uGlow.xz;
    light+=uGlowC*uGlow.w*exp(-dot(g,g)*1.3);
    float k=(1.-.92*ao)*(1.-.6*sun)*(1.-.2*(a+b));
    float far=smoothstep(12.,5.,r);
    gl_FragColor=vec4(light*stone*k*far,mix(1.,k,far));
  }
`;
