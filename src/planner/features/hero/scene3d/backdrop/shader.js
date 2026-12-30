/**
 * Шейдеры фона.
 */

/* Небо, луна за предметом, лучи, горы с туманом, замок и елки.
   uT - время, uC - цвет качества, uK - сила качества 0..1, uO - центр предмета, uZ - размер луны, uS - размер экрана, uM - мышь */
export const BACKDROP_SHADER = `
  precision highp float;
  varying vec2 v;
  uniform float uT,uK,uZ;
  uniform vec3 uC;
  uniform vec2 uO,uS,uM;
  float h1(float n) {
    return fract(sin(n*127.1)*43758.5453);
  }
  float h2(vec2 p) {
    p=fract(p*vec2(123.34,456.21));
    p+=dot(p,p+45.32);
    return fract(p.x*p.y);
  }
  float n2(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);
  }
  float fb(vec2 p) {
    float a=.5,s=0.;
    for(int i=0;i<5;i++) {
      s+=a*n2(p);
      p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;
      a*=.5;
    }
    return s;
  }
  float rid(float x,float s) {
    float a=.55,r=0.;
    for(int i=0;i<5;i++) {
      float n=n2(vec2(x,s));
      r+=a*(1.-abs(n*2.-1.));
      x=x*2.03+3.1;
      a*=.47;
    }
    return r;
  }
  float bx(vec2 p,vec2 c,vec2 b) {
    vec2 d=abs(p-c)-b;
    return max(d.x,d.y);
  }
  float roof(vec2 p,vec2 c,float w,float h) {
    vec2 q=p-c;
    return max(-q.y,abs(q.x)-w*(1.-q.y/h));
  }
  float castle(vec2 p) {
    float d=bx(p,vec2(0.,.03),vec2(.17,.05));
    d=min(d,bx(p,vec2(-.13,.09),vec2(.024,.1)));
    d=min(d,roof(p,vec2(-.13,.185),.034,.075));
    d=min(d,bx(p,vec2(.0,.13),vec2(.036,.13)));
    d=min(d,roof(p,vec2(.0,.255),.05,.12));
    d=min(d,bx(p,vec2(.1,.1),vec2(.026,.1)));
    d=min(d,roof(p,vec2(.1,.195),.036,.085));
    d=min(d,bx(p,vec2(.17,.06),vec2(.017,.07)));
    d=min(d,roof(p,vec2(.17,.125),.025,.06));
    d=min(d,bx(p,vec2(-.055,.09),vec2(.012,.07)));
    d=min(d,roof(p,vec2(-.055,.155),.019,.05));
    return d;
  }
  void main() {
    float as=uS.x/uS.y;
    vec2 p=vec2(v.x*as,v.y),o=vec2(uO.x*as,uO.y);
    float px=1.6/uS.y;
    vec3 deep=vec3(.018,.045,.06),c=mix(vec3(.45,.62,.66),uC,clamp(uK*1.4,.15,1.));
    vec3 col=mix(mix(vec3(.10,.23,.27),c*.5,uK*.62),deep,smoothstep(.12,1.,v.y));
    float cl=fb(p*2.1+vec2(uT*.018,-uT*.006)+fb(p*3.+uT*.02)*.9);
    col+=c*pow(cl,2.4)*(.16+.55*uK);
    col*=.72+.55*cl;
    vec2 g=p*70.,gi=floor(g);
    float st=h2(gi);
    vec2 sf=fract(g)-.5-(vec2(h2(gi+3.),h2(gi+9.))-.5)*.6;
    col+=step(.955,st)*smoothstep(.13,.0,length(sf))*(.45+.55*sin(uT*1.5+st*900.))*smoothstep(.35,.75,v.y)*1.1;
    /* луна за предметом */
    vec2 m=p-o-uM*.006;
    float r=length(m)/uZ,mo=smoothstep(1.,1.-px*5.,r);
    float cr=fb(m/uZ*2.6+4.)*.75+fb(m/uZ*6.+9.)*.35;
    vec3 mc=mix(vec3(.46,.56,.58),c,.3+.4*uK)*(.2+.62*cr)*(.55+.55*sqrt(max(0.,1.-r*r)));
    mc+=c*pow(clamp(r,0.,1.),7.)*(.35+.5*uK);
    col=mix(col,mc,mo*.92);
    col+=c*exp(-max(r-1.,0.)*3.2)*(1.-mo)*(.22+.55*uK);
    /* лучи */
    float a=atan(m.y,m.x),ry=n2(vec2(a*5.+uT*.06,1.))*n2(vec2(a*11.-uT*.09,5.));
    ry+=.6*n2(vec2((a+6.283)*5.+uT*.06,1.))*step(3.,abs(a));
    col+=c*ry*exp(-r*.75)*smoothstep(.45,1.,uK)*1.25;
    /* горы: дальние светлее, между слоями туман */
    for(int i=0;i<4;i++) {
      float f=float(i),x=p.x+uM.x*(.004+.007*f);
      float hh=.46-.105*f+(rid(x*(1.25+f*.45)+f*9.7,f*3.7+1.)-.62)*(.42-.075*f);
      if(i==3)hh=.105+.05*n2(vec2(x*3.,2.));
      float e=hh-v.y;
      vec3 lc=mix(mix(vec3(.17,.30,.33),c*.42,uK*.6),vec3(.012,.035,.045),.18+f*.27);
      float lit=fb(vec2(x*9.,v.y*13.+x*5.)+f*4.);
      lc*=.62+.75*lit;
      lc+=c*.13*uK*smoothstep(.05,0.,e)*(1.-f*.2);
      if(i==2) {
        vec2 q=vec2(x-as*.865,v.y-.24);
        q/=as>1.?1.:.55;
        float cs=castle(q);
        e=max(e,-cs);
        lc=mix(lc,vec3(.02,.05,.065),smoothstep(px,-px,cs));
        vec2 w=abs(fract(q*vec2(34.,24.))-.5);
        float win=step(h2(floor(q*vec2(34.,24.))),.3)*smoothstep(.2,.1,w.x)*smoothstep(.3,.2,w.y)*step(cs,-.007)*step(.02,q.y);
        lc+=win*mix(vec3(1.,.72,.3),c,.35)*1.1;
      }
      if(i==3) {
        float k=x*26.,id=floor(k),t=abs(fract(k)-.5)*2.,ph=.05+.085*h1(id+3.);
        float ty=clamp((v.y-hh)/ph,0.,1.);
        float wd=(1.-ty)*(.62+.38*fract(-ty*4.));
        e=max(e,(step(t,wd)-.5)*px*4.*step(v.y,hh+ph));
        lc=vec3(.008,.026,.032);
      }
      col=mix(col,lc,smoothstep(-px,px,e));
      float mist=fb(vec2(p.x*1.7+uT*(.02+f*.012)+f*5.,v.y*5.+f*3.));
      col=mix(col,mix(vec3(.2,.34,.37),c*.62,uK*.62),mist*mist*(i==3?.16:.55)*smoothstep(.2,0.,abs(v.y-(.36-.1*f))));
    }
    /* текст слева и снизу читается на темном */
    float left=as>1.15?smoothstep(.56,.02,v.x)*.62:smoothstep(.62,.3,v.y)*.68;
    col*=1.-left;
    col*=1.-.38*pow(length(v-vec2(.5,.55))*1.25,2.6);
    gl_FragColor=vec4(col,1.);
  }
`;

/* Готовый фон с легким шумом, чтобы не было полос */
export const COPY_SHADER = `
  varying vec2 v;
  uniform sampler2D t;
  void main() {
    vec3 c=texture2D(t,v).rgb;
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
    gl_FragColor=vec4(c,1.);
  }
`;
