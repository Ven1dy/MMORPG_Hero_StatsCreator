/**
 * Фон просмотра: темная стена с мягким светом за моделью.
 */
import { color } from '../kit/math.js';
import { screenMaterial } from '../render/post.js';

/* c - цвет качества, mid - высота помоста в кадре: ниже нее пол */
export const makeBackdrop = () =>
  screenMaterial(
    `
  uniform vec3 c;
  uniform float aspect,mid;
  void main() {
    vec2 p=vec2((v.x-.5)*max(aspect,.8),v.y);
    float d=length((p-vec2(0.,mid+.38))*vec2(1.,.82));
    vec3 x=mix(vec3(.03,.036,.042),vec3(.004,.005,.007),smoothstep(0.,.78,d));
    x+=c*.026*exp(-d*d*9.);
    float f=length((p-vec2(0.,mid))*vec2(1.,3.4));
    x+=(c*.35+vec3(.3))*.03*exp(-f*f*7.);
    gl_FragColor=vec4(x,1.);
  }
`,
    { c: { value: color('#fff') }, aspect: { value: 1 }, mid: { value: 0.12 } },
  );
