/**
 * Украшения арен: туман, лучи, пламя, знамена, жаровни, витраж. Имя украшения - поле decor в описании арены.
 */
import { colonnade } from './colonnade.js';
import { scenery } from './scenery.js';
import { addBraziers } from '../../hall/braziers.js';
import { trimMaterial } from '../../hall/materials.js';
import { addRays, rayTexture } from '../../hall/rays.js';
import { lancetTexture } from '../../hall/window-textures.js';
import { addWindows } from '../../hall/windows.js';
import { flameMaterial } from '../../kit/flame.js';
import { canvasTexture } from '../../kit/canvas-texture.js';
import { TAU, color } from '../../kit/math.js';
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';

/* Одна форма на местах list: [x, y, z, размер по x, по y, наклон] */
function copies(room, g, m, list) {
  const x = new T.InstancedMesh(g, m, list.length),
    o = new T.Object3D();
  list.forEach(([a, b, c, w = 1, h = 1, tilt = 0], i) => {
    o.position.set(a, b, c);
    o.rotation.z = tilt;
    o.scale.set(w, h, 1);
    o.updateMatrix();
    x.setMatrixAt(i, o.matrix);
  });
  x.frustumCulled = false;
  room.hall.add(x);
  return x;
}

/* Полосы тумана над полом. Нижний край прозрачный: линии с полом не видно */
function mist(room, { color: c, op }) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: room.uniforms.t, c: { value: color(c) }, k: { value: op * 7 } },
    vertexShader: `
  varying vec2 v;
  varying vec3 p;
  void main() {
    v=uv;
    p=(instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`,
    fragmentShader: `
  varying vec2 v;
  varying vec3 p;
  uniform float t,k;
  uniform vec3 c;
  void main() {
    float x=p.x*.55+p.z*1.7;
    float a=.55+.25*sin(x+t*.16)+.2*sin(x*2.3-t*.23+v.y*3.)+.12*sin(x*4.9+t*.31-v.y*5.);
    float h=v.y+.16*sin(x*1.3-t*.12)*v.y;
    gl_FragColor=vec4(c,max(0.,a)*k*smoothstep(0.,.5,v.y)*pow(max(0.,1.-h),1.6)*1.7);
  }
`,
  });
  copies(room, new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), m, [[0, 0, -4.4, 76, 1.5], [0, 0, -8.2, 84, 2.6], [0, 0, -12.6, 90, 3.6]]);
}

/* Лучи сверху через прорехи свода или крон */
function shafts(room, { color: c, k, at, top, z }) {
  const m = new T.MeshBasicMaterial({
    map: rayTexture(),
    color: color(c),
    transparent: true,
    opacity: k,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    fog: false,
  });
  copies(room, new T.PlaneGeometry(1, 1).translate(0, -0.5, 0), m, at.map((x, i) => [x - 2.4, top + 1, z + (i % 3) * 1.3, 1.5 + (i % 3) * 0.9, top + 1.5, 0.26 + (i % 2) * 0.05]));
  room.ticks.add(t => (m.opacity = k * (0.85 + 0.15 * Math.sin(t * 0.5))));
}

function flames(room, { color: c, at, size: [w, h] }) {
  for (const p of at) addMesh(new T.PlaneGeometry(1, 1), flameMaterial(room.uniforms, c), room.hall, p).scale.set(w, h, 1);
}

const flagTexture = (cloth, crest) =>
  canvasTexture(
    256,
    640,
    (g, w, h) => {
      const q = g.createLinearGradient(0, 0, w, 0);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      g.lineTo(w, h - 90);
      g.lineTo(w / 2, h);
      g.lineTo(0, h - 90);
      g.clip();
      g.fillStyle = cloth;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, i % 2 ? 'rgba(0,0,0,.42)' : 'rgba(255,255,255,.08)');
      g.strokeStyle = g.fillStyle = crest;
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(16, 0);
      g.lineTo(16, h - 104);
      g.lineTo(w / 2, h - 24);
      g.lineTo(w - 16, h - 104);
      g.lineTo(w - 16, 0);
      g.stroke();
      g.translate(128, 270);
      for (let i = 0; i < 8; i++) {
        g.rotate(TAU / 8);
        g.beginPath();
        g.moveTo(-13, 0);
        g.lineTo(0, i % 2 ? -60 : -88);
        g.lineTo(13, 0);
        g.fill();
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    },
    true,
  );

/* Знамена: качаются в шейдере, нижний край сильнее верхнего */
function flags(room, { cloth, crest, at }) {
  const m = scenery(room, { color: '#fff', sway: [0.05, 0, -1] }, { map: flagTexture(cloth, crest), alphaTest: 0.5 });
  copies(room, new T.PlaneGeometry(1.4, 3.7, 6, 14).translate(0, -1.85, 0), m, at.map(([x, y, z]) => [x, y + 1.85, z]));
  copies(room, new T.CylinderGeometry(0.05, 0.05, 1.7, 10).rotateZ(Math.PI / 2), trimMaterial, at.map(([x, y, z]) => [x, y + 1.88, z]));
}

/* Построить часть зала в своей группе со сдвигом */
function wing(room, add, x, y, z) {
  const g = new T.Group();
  g.position.set(x, y, z);
  room.hall.add(g);
  add(Object.create(room, { hall: { value: g } }));
}

export const addDecor = {
  colonnade,
  mist,
  shafts,
  flames,
  flags,
  braziers: (room, { at }) => at.forEach(x => wing(room, addBraziers, x, 0.5, -2.1)),
  rose: room => wing(room, r => (addWindows(r), addRays(r)), 0, 0.5, 0),
  sideWindows(room) {
    const m = new T.MeshBasicMaterial({ map: lancetTexture(), fog: false, blending: T.AdditiveBlending, transparent: true });
    room.tints.push(c => m.color.copy(c).lerp(color('#fff'), 0.1).multiplyScalar(0.35));
    copies(room, new T.PlaneGeometry(1.5, 6.4), m, [15, 18, 22, 25].flatMap(x => [[x, 4.9, -17.3], [-x, 4.9, -17.3]]));
  },
};
