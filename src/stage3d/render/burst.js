/**
 * Вспышка при смене.
 */
import { TAU, random } from '../kit/math.js';
import { T } from '../kit/three.js';

export const BURST_VERTEX = `
  attribute vec4 s;
  uniform float b,k,px;
  varying float a;
  void main() {
    float e=1.-exp(-b*2.4);
    float an=s.x*6.283+e*2.2;
    float r=.35+e*(1.+1.9*s.y)*k;
    vec3 p=vec3(cos(an)*r,s.z*4.3*mix(.25,1.,e)+b*.5*s.w,sin(an)*r*.8+.3);
    a=exp(-b*1.7)*1.8*k*step(b,4.);
    vec4 m=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*m;
    gl_PointSize=px*(.035+.07*s.w*s.w)/-m.z;
  }
`;

export const BURST_FRAGMENT = `
  uniform vec3 c;
  varying float a;
  void main() {
    float d=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.4,0.,d)*.8)*(exp(-d*d*5.)+exp(-d*d*40.))*a*smoothstep(1.,.7,d),1.);
  }
`;

/* Вспышка при смене: искры вихрем и кольцо по полу. bu.b - секунд от начала, bu.k - сила */
export function addBurst(stage) {
  const BN = 260,
    p = new Float32Array(BN * 3),
    s = new Float32Array(BN * 4);
  for (let i = 0; i < BN; i++) {
    const a = random(TAU);
    p.set([Math.cos(a), Math.sin(a), random(1, -0.4)], i * 3);
    s.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('s', new T.BufferAttribute(s, 4));
  const m = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: stage.burst,
      vertexShader: BURST_VERTEX,
      fragmentShader: BURST_FRAGMENT,
    }),
  );
  m.frustumCulled = false;
  m.layers.set(2);
  stage.scene.add(m);
  stage.flash.rotation.x = -Math.PI / 2;
  stage.flash.position.y = 0.03;
  stage.flash.layers.set(2);
  stage.scene.add(stage.flash);
}

/* Запустить вспышку силы k */
export const startBurst = (stage, k) => {
  stage.burst.b.value = 0;
  stage.burst.k.value = k;
};
