/**
 * Вставки в шейдер доспеха: рисунок поверхности с трех сторон, потертые ребра, проявление и контровой свет.
 */

export const VERTEX_HEAD = `
  uniform float uB;
  attribute float dark;
  varying float vRise,vDark;
  varying vec3 vPlace,vSide;
`;

/* vPlace и vSide - место и нормаль до анимации: рисунок не плывет по ткани.
   uB - вдох от -1 до 1: грудь и спина расширяются от оси героя вместе со всем, что на них надето */
export const VERTEX_BODY = `
  #include <project_vertex>
  {
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;
    #endif
    wp=modelMatrix*wp;
    vRise=abs(wp.y);
    wp.xz*=1.+uB*.011*smoothstep(2.05,2.65,vRise)*(1.-smoothstep(2.75,3.12,vRise));
    mvPosition=viewMatrix*wp;
    gl_Position=projectionMatrix*mvPosition;
    vDark=dark;
    vPlace=position;
    vSide=normal;
  }
`;

export const FRAGMENT_HEAD = `
  uniform float uD,uS,uR,uRepeat;
  uniform vec3 uC;
  uniform vec4 uSkin;
  uniform sampler2D uMap;
  uniform mat3 normalMatrix;
  varying float vRise,vDark;
  varying vec3 vPlace,vSide;
`;

/* Рисунок накладывается по трем осям мира, координаты UV не нужны.
   uSkin: наклон, шероховатость, оттенок, ребра. bend > 0 - выпуклое ребро, < 0 - впадина */
export const SURFACE = `
  #include <normal_fragment_maps>
  {
    float bend=0.;
    #ifndef FLAT_SHADED
      vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition);
      bend=-(dot(dFdx(vNormal),px)+dot(dFdy(vNormal),py))/max(dot(px,px)+dot(py,py),1e-7);
    #endif
    vec3 on=normalize(vSide+vec3(0.,1e-5,0.)),w=pow(abs(on),vec3(5.));
    w/=w.x+w.y+w.z;
    vec3 q=vPlace*uRepeat;
    vec4 a=texture2D(uMap,q.zy),b=texture2D(uMap,q.xz),c=texture2D(uMap,q.xy),m=a*w.x+b*w.y+c*w.z-.5;
    vec3 g=vec3(0.,a.y-.5,a.x-.5)*w.x+vec3(b.x-.5,0.,b.y-.5)*w.y+vec3(c.xy-.5,0.)*w.z;
    g-=on*dot(g,on);
    normal=normalize(normal-normalMatrix*g*uSkin.x*2.*(gl_FrontFacing?1.:-1.));
    float edge=smoothstep(9.,46.,bend)*uSkin.w,pit=smoothstep(5.,34.,-bend);
    diffuseColor.rgb*=max(.12,1.+m.w*2.*uSkin.z)*(1.-.45*pit);
    diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.7+.05,1.),edge*(.55+m.w));
    roughnessFactor=clamp(roughnessFactor+m.z*uSkin.y-edge*.12+pit*.2,.06,1.);
  }
`;

/* Край проявления и светлый контур. uD - доля проявления, uS - знак: 1 появляется, -1 исчезает */
export const LIGHT = `
  #include <emissivemap_fragment>
  {
    float dn=fract(sin(dot(floor(gl_FragCoord.xy/3.),vec2(12.9,78.2)))*43758.5)*.1;
    float dd=uD*1.2-vRise/4.2-dn;
    if(uD<1.&&(uS>0.?dd<0.:dd>=0.)||uS<0.&&uD>=1.)discard;
    float fr=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
    totalEmissiveRadiance+=uC*pow(fr,3.)*uR*(1.-vDark);
    if(uD<1.)totalEmissiveRadiance+=mix(uC,vec3(1.),.2)*exp(-abs(dd)*42.)*2.6*step(.001,uD);
  }
`;

/* Затенение из shade.js: в щели не попадает свет неба и отражения. Без атрибута dark ничего не меняет */
export const SHADE = `
  #include <aomap_fragment>
  {
    float open=clamp(1.-vDark*1.15,0.,1.);
    reflectedLight.indirectDiffuse*=open;
    reflectedLight.indirectSpecular*=mix(open*open,open,.3);
    reflectedLight.directDiffuse*=mix(.4,1.,open);
    reflectedLight.directSpecular*=mix(.15,1.,open);
  }
`;
