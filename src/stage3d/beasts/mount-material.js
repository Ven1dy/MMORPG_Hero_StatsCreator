/**
 * Материал скакуна: ворс, цвет и металл из вершин. Дыхание, наклон шеи, хвост и крылья двигает видеокарта.
 */
import { canvasTexture } from '../kit/canvas-texture.js';
import { random } from '../kit/math.js';
import { T } from '../kit/three.js';

/* Ворс: короткие волоски вдоль оси v. Рисунок повторяется без шва */
const drawCoat = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#d2d2d2';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const x = random(w),
      y = random(h),
      l = random(62, 18),
      s = random(5, -5),
      v = random() > 0.5 ? random(255, 225) : random(190, 120);
    g.strokeStyle = `rgba(${v},${v},${v},${random(0.5, 0.15)})`;
    g.lineWidth = random(2.6, 0.8);
    for (const dx of [0, w, -w])
      for (const dy of [0, h, -h]) {
        /* копии нужны только волоскам у края */
        if (x + dx < -8 || x + dx > w + 8 || y + dy > h || y + dy + l < 0) continue;
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.quadraticCurveTo(x + dx + s, y + dy + l * 0.5, x + dx + s * 0.4, y + dy + l);
        g.stroke();
      }
  }
});

/* Рисуется один раз, с первым скакуном */
let shared;
function coatTexture() {
  if (shared) return shared;
  shared = drawCoat();
  shared.wrapS = shared.wrapT = T.RepeatWrapping;
  shared.anisotropy = 4;
  return shared;
}

const HEAD = `
  attribute vec4 part;
  varying vec4 vPart;
  uniform float uTime;
  uniform vec4 uNeck, uWing;
  uniform vec3 uChest;
  vec2 turn2(vec2 p, float a) { float c=cos(a), s=sin(a); return vec2(p.x*c-p.y*s, p.x*s+p.y*c); }
`;

/* Шея кивает и поворачивается вокруг основания, вес растет к голове. Вес part.w: больше нуля - волос, меньше - крыло */
const MOVE = `
  vPart=part;
  {
    vec3 q=transformed;
    float n=smoothstep(0.,1.,dot(q.yz-uNeck.xy,normalize(vec2(.8,.6)))*uNeck.z);
    q.yz=uNeck.xy+turn2(q.yz-uNeck.xy, n*uNeck.w*(sin(uTime*.7)+.4*sin(uTime*1.7)));
    q.xz=vec2(0.,uNeck.y)+turn2(q.xz-vec2(0.,uNeck.y), n*uNeck.w*1.6*sin(uTime*.43+1.));
    float b=exp(-pow((q.z-uChest.y)/uChest.z,2.))*sin(uTime*1.5)*uChest.x;
    q.xy+=vec2(q.x,(q.y-1.2)*.3)*b*step(1.05,q.y);
    float hair=max(part.w,0.);
    q.x+=hair*(sin(uTime*1.3-q.y*1.7)*.09+sin(uTime*2.9-q.y*3.4)*.02);
    q.z+=hair*sin(uTime*1.1-q.y*1.9+1.)*.045;
    float wing=max(-part.w,0.);
    if(wing>0.) {
      float s=q.x<0.?-1.:1.;
      vec2 h=vec2(s*uWing.x,uWing.y);
      q.xy=h+turn2(q.xy-h, s*uWing.z*wing*sin(uTime*1.5-wing*.7));
    }
    transformed=q;
  }
`;

/* o: neck [y, z, длина, размах], wing [x, y, размах], chest [размах, z, ширина] */
function mountMaterial({ neck = [1.9, 0.6, 1.2, 0.03], wing = [0.3, 2, 0.05], chest = [0.012, 0.2, 0.7] } = {}) {
  const time = { value: 0 },
    coat = coatTexture(),
    m = new T.MeshStandardMaterial({ map: coat, bumpMap: coat, bumpScale: 0.005, vertexColors: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {
      uTime: time,
      uNeck: { value: new T.Vector4(neck[0], neck[1], 1 / neck[2], neck[3]) },
      uWing: { value: new T.Vector4(...wing, 0) },
      uChest: { value: new T.Vector3(...chest) },
    });
    s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + MOVE);
    s.fragmentShader =
      'varying vec4 vPart;\n' +
      s.fragmentShader
        /* у гладких деталей uv = PLAIN: ворса нет */
        .replace('#include <map_fragment>', 'if(vMapUv.x>-50.) diffuseColor*=texture2D(map,vMapUv);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vPart.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vPart.y;')
        .replace(
          '#include <emissivemap_fragment>',
          /* свечение рун и мягкая кромка ворса на просвет */
          `totalEmissiveRadiance+=vColor.rgb*vPart.z;
           float rim=1.-abs(dot(normalize(vViewPosition),normal));
           diffuseColor.rgb*=1.+(1.-vPart.y)*rim*rim*.45;`,
        );
  };
  m.customProgramCacheKey = () => 'mount';
  m.userData.time = time;
  return m;
}

/* Собрать зверя: одна сетка в группе g и движение по времени */
export function finish(g, bag, o) {
  const m = mountMaterial(o);
  g.add(new T.Mesh(bag.build(), m));
  g.userData.tick = [t => (m.userData.time.value = t)];
}
