/**
 * Шейдер пола: рисунок плит, свет, мягкая тень, затемнение под бойцами, вспышки ударов, отражение дальнего света, туман.
 */

export const FLOOR_VERTEX = `
  varying vec3 p;
  varying float far;
  void main() {
    p=(modelMatrix*vec4(position,1.)).xyz;
    vec4 m=viewMatrix*vec4(p,1.);
    far=-m.z;
    gl_Position=projectionMatrix*m;
  }
`;

const SHADOWS = `
  float noise(vec2 q) {
    return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));
  }
  vec2 disc(int i,float n,float turn) {
    float a=float(i)*2.399963+turn;
    return vec2(cos(a),sin(a))*sqrt((float(i)+.5)/n);
  }
  /* Тень ключевого света: чем дальше от точки то, что ее закрывает, тем шире размыт край */
  float keyShadow(float turn) {
    vec4 s=uShadowMatrix*vec4(p,1.);
    if(s.x<=0.||s.x>=1.||s.y<=0.||s.y>=1.||s.z>=1.) return 1.;
    float z=s.z-.0012,gap=0.,n=0.;
    for(int i=0;i<6;i++) {
      float d=unpackRGBAToDepth(texture2DLodEXT(uShadow,s.xy+disc(i,6.,turn)*uSpread*.16,0.));
      if(d<z) { gap+=z-d; n+=1.; }
    }
    if(n<.5) return 1.;
    float wide=clamp(gap/n*uRange*.03,.02,.17),k=0.;
    for(int i=0;i<TAPS;i++) k+=step(z,unpackRGBAToDepth(texture2DLodEXT(uShadow,s.xy+disc(i,float(TAPS),turn)*uSpread*wide,0.)));
    k/=float(TAPS);
    vec2 e=smoothstep(0.,.05,s.xy)*smoothstep(1.,.95,s.xy);
    return mix(1.,k,e.x*e.y);
  }
  float fireShadow(float turn) {
    #ifdef FIRE_SHADOW
      vec4 s=uFireMatrix*vec4(p,1.);
      s.xyz/=s.w;
      if(s.x<=0.||s.x>=1.||s.y<=0.||s.y>=1.) return 1.;
      float k=0.;
      for(int i=0;i<10;i++) k+=step(s.z-.0006,texture2DLodEXT(uFireMap,s.xy+disc(i,10.,turn)*vec2(.008,.016),0.).r);
      vec2 e=smoothstep(0.,.08,s.xy)*smoothstep(1.,.92,s.xy);
      return mix(1.,k*.1,e.x*e.y);
    #else
      return 1.;
    #endif
  }
`;

export const FLOOR_FRAGMENT = `
  #include <packing>
  varying vec3 p;
  varying float far;
  uniform sampler2D uMap,uRune,uShadow,uFireMap;
  uniform mat4 uShadowMatrix,uFireMatrix;
  uniform vec2 uSpread;
  uniform float uRange,uTile,uBump,uGloss,uTime,uShineSize,uRepeat;
  uniform vec3 uTint,uRuneColor,uHeat,uKey,uKeyColor,uSky,uGround,uBack,uBackColor,uFire,uFireColor,uShine,uShineColor,uFog;
  uniform vec2 uFogAt;
  uniform vec4 uBody[8];
  uniform vec3 uLamp[2],uLampColor[2];
  ${SHADOWS}
  float height(vec2 q) {
    return dot(texture2D(uMap,q).rgb,vec3(.3,.59,.11));
  }
  void main() {
    vec2 q=p.xz/uTile,e=vec2(.0022,0.);
    vec3 t=texture2D(uMap,q).rgb,v=normalize(cameraPosition-p);
    float h=dot(t,vec3(.3,.59,.11)),near=smoothstep(34.,12.,far),turn=noise(gl_FragCoord.xy)*6.283;
    vec3 n=normalize(vec3((h-height(q+e.xy))*uBump*near,1.,(h-height(q+e.yx))*uBump*near));
    /* Светятся только красные места рисунка: швы с расплавом */
    float hot=smoothstep(.25,.75,t.r-t.b);
    vec3 base=t*uTint*(1.-hot*step(.001,uHeat.r));
    /* Тело закрывает свет, идущий со всех сторон: темное пятно под ногами и под упавшим */
    float open=1.;
    for(int i=0;i<8;i++) {
      vec3 d=uBody[i].xyz-p;
      float l=dot(d,d);
      open*=1.-clamp(d.y/sqrt(l)*uBody[i].w*uBody[i].w/l,0.,.92);
    }
    float lit=keyShadow(turn);
    /* Рассеянный свет в тени тоже слабее: иначе тень на темном полу не читается */
    vec3 c=mix(uGround,uSky,.5+.5*n.y)*open*mix(.42,1.,lit);
    c+=uKeyColor*max(0.,dot(n,uKey))*lit*mix(1.,open,.6);
    c+=uBackColor*max(0.,dot(n,uBack))*mix(1.,open,.7)*mix(.6,1.,lit);
    vec3 f=uFire-p;
    float l=length(f);
    /* Тень от огня ложится к зрителю. Она слабее ключевой, поэтому гасит и часть остального света */
    float burn=fireShadow(turn);
    c*=mix(.38,1.,burn);
    vec3 fire=uFireColor*burn*max(0.,dot(n,f/l))*4./(1.+l*l*.16)*open;
    c+=fire;
    vec3 flash=vec3(0.);
    for(int i=0;i<2;i++) {
      vec3 d=uLamp[i]-p;
      float r=length(d),k=max(0.,1.-r/8.);
      flash+=uLampColor[i]*k*k*(.35+.65*max(0.,dot(n,d/r)));
    }
    c+=flash*mix(1.,open,.6);
    vec3 col=base*c;
    /* Блики: пол смотрит на камеру под малым углом, поэтому дальний свет в нем виден полосой */
    float skim=pow(1.-max(0.,v.y),3.),shade=mix(.35,1.,lit)*open;
    vec3 r=reflect(-v,normalize(mix(vec3(0.,1.,0.),n,.55)));
    if(uGloss>.02&&r.z<-.02) {
      vec3 s=p+r*((uShine.z-p.z)/r.z)-uShine;
      if(uRepeat>0.) s.x=mod(s.x+uRepeat*.5,uRepeat)-uRepeat*.5;
      s/=uShineSize;
      col+=uShineColor*exp(-dot(s.xy,s.xy)*1.1)*skim*uGloss*shade*(.4+h);
    }
    vec3 w=normalize(v+f/l);
    col+=fire*pow(max(0.,dot(n,w)),26.)*uGloss*.55*(.4+h);
    col+=uKeyColor*pow(max(0.,dot(n,normalize(v+uKey))),30.)*uGloss*.12*lit;
    /* Рунные круги */
    float side=clamp(floor(p.x/15.+.5),-1.,1.),a=uTime*.04;
    vec2 u=vec2(p.x-side*15.,p.z)/(side==0.?4.6:3.4);
    if(uRuneColor.r+uRuneColor.g>.001&&dot(u,u)<1.) {
      u=vec2(u.x*cos(a)-u.y*sin(a),u.x*sin(a)+u.y*cos(a))*.5+.5;
      vec4 m=texture2D(uRune,u);
      col+=uRuneColor*m.r*m.a*(side==0.?1.:.66)*mix(.22,1.,lit)*mix(.45,1.,burn)*open;
    }
    col+=uHeat*hot*(.75+.25*sin(uTime*.9+p.x*.7+p.z*1.1))*mix(.55,1.,lit*open);
    gl_FragColor=vec4(mix(col,uFog,smoothstep(uFogAt.x,uFogAt.y,far)),1.);
  }
`;
