/**
 * Сцена three.js: фон, манекены, героиня, частицы и список идущих эффектов. Координаты - пиксели кадра 1920x1080.
 */
import { calm } from '../core/dom.js';
import { LAYERS } from '../data/scene.js';
import { createPool } from './particles.js';
import { layer } from './shapes.js';

/* Адрес считается от страницы: в собранной копии код лежит глубже, чем в исходниках */
const ART = '../img/hud/scene/';
const MAX_PIXELS = 3.2e6;
const ORDER = { plate: 0, magic: 3, dummy: 4, smoke: 5, behind: 6, hero: 7, front: 9 };

const loadAll = (THREE, names, base) => {
  const loader = new THREE.TextureLoader();
  return Promise.all(names.map(async name => {
    const t = await loader.loadAsync(`${base}${name}.webp`);
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    return [name, t];
  }));
};

export async function createStage(THREE, canvas, base = ART) {
  const names = ['plate', ...Object.keys(LAYERS)];
  const textures = Object.fromEntries(await loadAll(THREE, names, base));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  /* Картинки выводятся как есть, без перевода цвета */
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1920, 0, 1080, -1, 1);

  const layers = { plate: layer(THREE, textures.plate, [0, 0, 1920, 1080], ORDER.plate) };
  for (const [name, box] of Object.entries(LAYERS)) layers[name] = layer(THREE, textures[name], box, ORDER[name.split('-')[0]]);
  for (const l of Object.values(layers)) {
    l.glow = [0, 0, 0];
    scene.add(l.mesh);
  }

  const pools = { back: createPool(THREE, 2000, ORDER.behind, true), front: createPool(THREE, 900, ORDER.front, true), smoke: createPool(THREE, 260, ORDER.smoke, false) };
  for (const p of Object.values(pools)) scene.add(p.points);

  const stage = { THREE, layers, pools, calm, time: 0, shake: 0, light: [0, 0, 0] };
  let running = [];

  /* Эффект на life секунд: frame(доля, dt) каждый кадр, фигуры убираются сами. life = Infinity - пока не остановят */
  stage.run = (life, frame, { shapes = [], end } = {}) => {
    for (const s of shapes) scene.add(s.mesh);
    const job = { age: 0, life, frame, shapes, end, over: false };
    running.push(job);
    return { stop: () => (job.over = true) };
  };
  const finish = job => {
    for (const s of job.shapes) {
      scene.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
    }
    job.end?.();
  };

  stage.flash = (color, power) => {
    if (!calm) color.forEach((c, i) => (stage.light[i] = Math.min(0.5, stage.light[i] + c * power)));
  };
  stage.jolt = power => {
    if (!calm) stage.shake = Math.min(9, stage.shake + power);
  };

  stage.resize = scale => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const k = Math.min(scale * dpr, Math.sqrt(MAX_PIXELS / (1920 * 1080)));
    renderer.setSize(Math.round(1920 * k), Math.round(1080 * k), false);
    for (const p of Object.values(pools)) p.ratio.value = k;
  };

  stage.frame = dt => {
    stage.time += dt;
    for (const job of running) {
      job.age += dt;
      if (job.over || job.age >= job.life) job.over = true;
      else job.frame(Number.isFinite(job.life) ? job.age / job.life : job.age, dt);
      for (const s of job.shapes) s.u.time.value = stage.time;
    }
    const done = running.filter(j => j.over);
    running = running.filter(j => !j.over);
    done.forEach(finish);
    for (const p of Object.values(pools)) p.update(dt);
    const fade = Math.exp(-dt * 5.5);
    stage.light = stage.light.map(x => x * fade);
    for (const l of Object.values(layers)) l.u.tint.value.setRGB(...stage.light.map((x, i) => x + l.glow[i]));
    stage.shake *= Math.exp(-dt * 7);
    camera.position.set((Math.random() - 0.5) * stage.shake, (Math.random() - 0.5) * stage.shake, 0);
    renderer.render(scene, camera);
  };
  stage.info = () => ({ running: running.length, points: Object.values(pools).map(p => p.count()) });
  return stage;
}
