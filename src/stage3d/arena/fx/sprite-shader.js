/**
 * Шейдер плоских эффектов: свечение, искры, пламя, дым, кольца и знаки на полу. Все формы в одном шейдере.
 */

/* a: место и форма; b: поворот и сдвиг к камере; режим 0 - к камере, 1 - вдоль отрезка, 2 - на полу;
   c: ширина, высота, параметр формы, непрозрачность; d: цвет и яркость; e: вектор отрезка и номер режима */
export const SPRITE_VERTEX = `
  attribute vec4 a,b,c,d,e;
  varying vec2 v;
  varying vec3 k;
  varying vec4 q;
  void main() {
    v=position.xy*2.;
    k=d.rgb;
    q=vec4(a.w,c.z,d.a,c.w);
    vec4 m=viewMatrix*vec4(a.xyz,1.);
    if(e.w>1.5) {
      float s=sin(b.x),o=cos(b.x);
      vec2 p=position.xy*c.xy;
      m=viewMatrix*vec4(a.xyz+vec3(p.x*o-p.y*s,0.,-p.x*s-p.y*o),1.);
    } else if(e.w>.5) {
      vec3 x=mat3(viewMatrix)*e.xyz,w=normalize(cross(x,m.xyz)+vec3(0.,1e-5,0.));
      m.xyz+=x*position.x+w*position.y*c.y;
      m.xyz*=1.-b.y/max(-m.z,1.);
    } else {
      float s=sin(b.x),o=cos(b.x);
      vec2 p=position.xy*c.xy;
      m.xy+=vec2(p.x*o-p.y*s,p.x*s+p.y*o);
      m.xyz*=1.-b.y/max(-m.z,1.);
    }
    gl_Position=projectionMatrix*m;
  }
`;

const NOISE = `
  float h(vec2 p) {
    return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);
  }
  float n(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
  }
  float bump(float x,float w) {
    return exp(-x*x/(w*w));
  }
`;

/* f - сила формы, w - доля белого в середине, o - насколько закрывает фон, p - параметр формы */
export const SPRITE_FRAGMENT = `
  varying vec2 v;
  varying vec3 k;
  varying vec4 q;
  uniform float time;
  ${NOISE}
  void main() {
    int s=int(q.x+.5);
    float r=length(v),p=q.y,f=0.,w=0.,o=0.,g=atan(v.y,v.x);
    vec3 c=k;
    if(s==0) {
      f=exp(-r*r*4.)*smoothstep(1.,.6,r);
      w=exp(-r*r*20.)*.75;
      o=f;
    } else if(s==1) {
      vec2 d=abs(vec2(v.x+v.y,v.x-v.y))*.7071;
      float x=exp(-abs(v.y)*30.)*exp(-abs(v.x)*3.)+exp(-abs(v.x)*30.)*exp(-abs(v.y)*3.);
      x+=p*.6*(exp(-d.x*34.)*exp(-d.y*5.)+exp(-d.y*34.)*exp(-d.x*5.));
      w=exp(-r*r*26.);
      f=(x+w)*smoothstep(1.,.7,r);
    } else if(s==2) {
      float x=v.x*.5+.5;
      f=exp(-v.y*v.y*6.)*x*x*smoothstep(1.,.9,x)*smoothstep(1.,.7,abs(v.y));
      w=x*x*x*exp(-v.y*v.y*14.)*.8;
    } else if(s==3) {
      float x=n(vec2(v.x*3.+p*9.-time*14.,p*31.));
      w=bump(v.y,.22);
      f=(bump(v.y,.45)*(.65+.5*x)+w*.7)*smoothstep(1.,.92,abs(v.x));
    } else if(s==4) {
      float x=1.-v.x*v.x;
      f=smoothstep(x*x,x*x*.1,abs(v.y))*x;
      w=smoothstep(x*.45,0.,abs(v.y));
    } else if(s==5) {
      float x=abs(mod(atan(v.x,v.y)+.6283,1.2566)-.6283),y=.2116/(.95*sin(x)+.379*sin(.6283-x));
      f=smoothstep(y,y-.1,r);
      w=smoothstep(.6,0.,r)*.4;
      o=f;
    } else if(s==6) {
      vec2 u=vec2(v.x*.5,v.y*.5+.5);
      float x=n(vec2(u.x*5.+p*37.,u.y*3.5-time*2.6))*.6+n(vec2(u.x*11.-p*19.,u.y*7.-time*4.2))*.4;
      u.x+=(x-.5)*.34*u.y;
      float y=.3*pow(max(0.,1.-u.y),.75)*smoothstep(0.,.16,u.y+.05);
      f=smoothstep(y,y*.15,abs(u.x))*smoothstep(1.,.45,u.y+x*.35);
      c=mix(k*.75,mix(k,vec3(1.,.62,.16),.75)*1.5,f*f);
      o=f;
    } else if(s==7) {
      f=smoothstep(1.,.15,r+(n(v*2.4+p*17.)-.5)*.6+(n(v*5.+p*7.)-.5)*.3);
      c=k*(.7+.6*n(v*3.+p*11.)+v.y*.2);
      o=f;
    } else if(s==8) {
      vec2 d=abs(v);
      f=smoothstep(.3,.18,min(d.x,d.y))*smoothstep(.9,.75,max(d.x,d.y));
      w=f*.35;
      o=f;
    } else if(s==9) {
      f=bump(r-.84,p)*smoothstep(1.,.93,r)+.2*smoothstep(.35,.84,r)*step(r,.84);
      w=bump(r-.84,p*.4)*.35;
      o=f;
    } else if(s==10) {
      float x=fract(g*1.9099+time*.5),y=1.-p*.62;
      f=bump(r-.93,.025)+bump(r-.7,.014)+bump(r-y*.93,.03)*p;
      f+=step(.55,x)*bump(r-.815,.05)*.8+.16*p*smoothstep(.95,0.,r);
      f+=bump(min(abs(v.x),abs(v.y)),.015)*step(r,.5)*step(.16,r);
      o=.4*smoothstep(1.,.8,r);
    } else if(s==11) {
      float x=abs(n(vec2(g*5.,r*4.))-.5)*2.,y=abs(n(vec2(g*13.+7.,r*7.))-.5)*2.;
      float z=smoothstep(p,p-.06,r);
      f=z*(pow(1.-x,5.)+.5*pow(1.-y,6.)+.2)*(1.-r*.55)+bump(r-p+.05,.05)*1.3;
      f*=smoothstep(1.,.93,r);
      w=pow(1.-x,8.)*.5;
      o=f*.6;
    } else if(s==12) {
      float x=abs(n(vec2(g*2.6+n(v*4.)*1.4,r*1.6+3.))-.5)*2.,y=abs(n(v*7.+p*3.)-.5)*2.;
      f=pow(1.-x,9.)*1.4+pow(1.-y,12.)*.5+exp(-r*r*14.)*.5;
      f*=smoothstep(1.,.25,r);
      w=pow(1.-x,20.)*.3;
      o=smoothstep(1.,.2,r)*.75;
    } else if(s==13) {
      float t=time*1.4;
      vec2 u=mat2(cos(t),-sin(t),sin(t),cos(t))*v,d=abs(u),z=abs(vec2(u.x+u.y,u.x-u.y))*.7071;
      f=bump(r-.94,.025)+bump(r-.78,.015)+bump(max(d.x,d.y)-.52,.018)+bump(max(z.x,z.y)-.52,.018);
      f+=step(.6,fract(g*3.8197-t))*bump(r-.86,.035)*.9+.14*smoothstep(1.,.2,r);
    } else if(s==14) {
      f=bump(r-.72,.16)+.25*step(r,.72)+exp(-dot(v-vec2(-.3,.3),v-vec2(-.3,.3))*30.);
      f*=smoothstep(1.,.9,r);
      w=exp(-dot(v-vec2(-.3,.3),v-vec2(-.3,.3))*30.);
      o=f*.5;
    } else if(s==16) {
      float x=1.-abs(n(v*5.5)-.5)*2.;
      o=smoothstep(1.,.5,r+(n(v*4.)-.5)*.5)*(.8+.2*n(v*11.));
      f=pow(x,8.)*smoothstep(.95,.2,r);
    } else if(s==17) {
      float x=abs(sin(g*3.5+(n(v*4.)-.5)*3.4))*r;
      o=smoothstep(.13*(1.1-r),.01,x)*smoothstep(1.,.55,r);
      f=o*smoothstep(.8,0.,r);
    } else {
      float x=n(vec2(g*2.+time*3.,r*3.-time*2.));
      o=smoothstep(.62,.45,r);
      f=bump(r-.55-.05*x,.1)*1.2+smoothstep(1.,.5,r)*.3*x*(1.-o);
      w=bump(r-.53,.035)*.5;
    }
    gl_FragColor=vec4(mix(c,vec3(1.),w)*f*q.z,clamp(o*q.w,0.,1.));
  }
`;
