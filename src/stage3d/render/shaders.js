/**
 * Шейдеры свечения и сборки кадра.
 */

/* Фон кадра: зал a и под ним отражение b там, где зал полупрозрачный. Отражение размыто: камень шлифован не до блеска.
   p - точка картинки b, d - яркость самых темных мест зала */
export const COPY_SHADER = `
  uniform sampler2D a,b;
  uniform vec2 p;
  uniform float d;
  void main() {
    vec4 x=texture2D(a,v);
    float k=1.-clamp(x.a,0.,1.),l=max(x.r,max(x.g,x.b));
    /* Тени зала глубже, светлые места прежние: герой отделяется от стены */
    x.rgb*=mix(d,1.,smoothstep(0.,.3,l));
    if(k>.01) x.rgb+=k*.25*(texture2D(b,v+p*vec2(.7,1.3)).rgb+texture2D(b,v+p*vec2(-1.3,.7)).rgb
      +texture2D(b,v+p*vec2(-.7,-1.3)).rgb+texture2D(b,v+p*vec2(1.3,-.7)).rgb);
    gl_FragColor=vec4(x.rgb,1.);
  }
`;

/* Яркие места кадра, в четыре раза меньше */
export const EXTRACT_SHADER = `
  uniform sampler2D a;
  uniform vec2 p;
  void main() {
    vec3 c=vec3(0.);
    for(int i=0;i<4;i++) {
      vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);
      c+=min(texture2D(a,v+o*p).rgb,vec3(12.));
    }
    c*=.25;
    float l=max(c.r,max(c.g,c.b));
    gl_FragColor=vec4(c*smoothstep(.95,2.4,l),1.);
  }
`;

export const BLUR_SHADER = `
  uniform sampler2D a;
  uniform vec2 p;
  void main() {
    vec3 c=texture2D(a,v).rgb*.196;
    c+=(texture2D(a,v+p*1.41).rgb+texture2D(a,v-p*1.41).rgb)*.2969;
    c+=(texture2D(a,v+p*3.29).rgb+texture2D(a,v-p*3.29).rgb)*.0945;
    c+=(texture2D(a,v+p*5.18).rgb+texture2D(a,v-p*5.18).rgb)*.0104;
    gl_FragColor=vec4(c,1.);
  }
`;

/* ac - кинотон ACES, gm - перевод в sRGB */
export const ACES = `
  vec3 ac(vec3 x) {
    return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
  }
  vec3 gm(vec3 c) {
    return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
  }
`;

/* Сборка кадра: картинка, три слоя свечения, виньетка, зерно */
export const FINAL_SHADER = `
  uniform sampler2D a,b,c,d;
  uniform float t,k,mid,wide,span;
  ${ACES}
  void main() {
    vec3 x=texture2D(a,v).rgb;
    x+=(texture2D(b,v).rgb*.5+texture2D(c,v).rgb*.42+texture2D(d,v).rgb*.5)*k;
    /* по бокам лежат панели интерфейса: там темнее и спокойнее */
    float s=wide*smoothstep(.16,.42,abs(v.x-mid)*span);
    x*=1.-.78*s;
    x=mix(x,vec3(dot(x,vec3(.3,.6,.1))),s*.25);
    x*=1.-.42*pow(length((v-vec2(mid,.52))*vec2(.9*span,1.15))*1.25,2.4);
    x=ac(x*.98);
    x=gm(x);
    x+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
    gl_FragColor=vec4(x,1.);
  }
`;

/* Кадр с прозрачным фоном для миниатюр и снимков, gain - яркость */
export const TONE_SHADER = `
  uniform sampler2D a;
  uniform float gain;
  ${ACES}
  void main() {
    vec4 x=texture2D(a,v);
    float g=max(x.a,clamp(max(x.r,max(x.g,x.b)),0.,1.));
    gl_FragColor=vec4(gm(ac(x.rgb*gain/max(g,.001))),clamp(g,0.,1.));
  }
`;
