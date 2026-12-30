/**
 * Шейдеры искр.
 */

export const DUST_VERTEX = `
  attribute vec4 s;
  uniform float uT,uK,uB,uP;
  varying float a;
  varying float w;
  void main() {
    vec3 p;
    w=s.x;
    if(s.w<.4) {
      float e=1.-exp(-uB*2.6);
      vec3 d=normalize(vec3(s.x-.5,s.y-.5,s.z-.35));
      p=d*e*(2.+4.5*s.z)+vec3(0.,-uB*uB*.35,0.);
      a=exp(-uB*1.9)*1.6;
    }
    else {
      float t=fract(position.y+uT*(.025+.05*s.y));
      float r=1.+7.*pow(position.x,1.4);
      float g=s.x*6.283+uT*.12*(s.z-.5);
      p=vec3(cos(g)*r+sin(uT*.6+s.z*20.)*.25,t*9.-4.6,sin(g)*r*.6-.5);
      a=sin(t*3.1416)*step(s.w,.45+.6*uK)*(.35+.65*sin(uT*2.5+s.x*60.)*.5+.3);
    }
    vec4 m=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*m;
    gl_PointSize=uP*(.05+.1*s.z*s.z)/-m.z;
  }
`;

export const DUST_FRAGMENT = `
  uniform vec3 uC;
  varying float a,w;
  void main() {
    float d=length(gl_PointCoord-.5)*2.;
    float k=exp(-d*d*5.)+.9*exp(-d*d*50.);
    gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.25,0.,d)*.8)*k*a*smoothstep(1.,.7,d),1.);
  }
`;
