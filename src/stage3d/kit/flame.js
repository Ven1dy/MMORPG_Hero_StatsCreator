/**
 * Пламя.
 */
import { color, random } from './math.js';
import { T } from './three.js';

/* Язык пламени, всегда повернут к камере */
export const flameMaterial = (shared, c) =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: { t: shared.t, c: { value: color(c) }, s: { value: random(50) } },
    vertexShader: `
  varying vec2 v;
  void main() {
    v=uv;
    vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);
    vec2 k=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
    m.xy+=position.xy*k*sign(modelMatrix[1].y);
    gl_Position=projectionMatrix*m;
  }
`,
    fragmentShader: `
  varying vec2 v;
  uniform float t,s;
  uniform vec3 c;
  float h(vec2 p) {
    return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);
  }
  float n(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
  }
  void main() {
    vec2 p=vec2(v.x-.5,v.y);
    float q=n(vec2(p.x*5.+s,p.y*3.5-t*2.3))*.6+n(vec2(p.x*11.-s,p.y*7.-t*3.9))*.4;
    p.x+=(q-.5)*.34*p.y;
    float w=.30*pow(1.-p.y,.75)*smoothstep(0.,.16,p.y+.05);
    float a=smoothstep(w,w*.15,abs(p.x))*smoothstep(1.,.45,p.y+q*.35);
    vec3 k=mix(c*.8,mix(c,vec3(1.,.93,.7),.75)*2.2,a*a);
    gl_FragColor=vec4(k*a*1.05,a);
  }
`,
  });
