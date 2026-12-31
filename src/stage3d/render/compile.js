/**
 * Подготовка шейдеров без остановки кадров: видеокарта собирает их параллельно, на экране стоит то, что уже готово.
 */

import { T } from '../kit/three.js';
import { breather, pause } from './breather.js';
import { markSent, waitTurn } from './compile-queue.js';

const ACTIVE_UNIFORMS = 0x8b86;

/* Копия материала с теми же вставками в шейдер. Величины у копии общие: холсты в них three не копирует */
function twin(m) {
  const u = m.uniforms;
  if (u) m.uniforms = {};
  const c = m.clone();
  if (u) m.uniforms = c.uniforms = u;
  c.onBeforeCompile = m.onBeforeCompile;
  c.customProgramCacheKey = m.customProgramCacheKey;
  c.defines = m.defines;
  return c;
}

/* Сцена только из света и тумана сцены from */
function lightsOf(from) {
  const s = new T.Scene();
  s.fog = from.fog;
  s.environment = from.environment;
  from.traverseVisible(x => x.isLight && s.children.push(x));
  return s;
}

/* Сцена только из света и героя o: остальные материалы сборка не трогает */
export function ghost(stage, o) {
  const s = lightsOf(stage.scene);
  s.children.push(o);
  return s;
}

/* Собрать шейдеры сцены scene. ahead - только запустить сборку: three сразу спрашивает список величин шейдера и этим
   ждет его готовности, поэтому на время запуска список отвечает пустым */
function compile(stage, scene, target, ahead) {
  const r = stage.renderer,
    gl = r.getContext(),
    check = r.debug.checkShaderErrors,
    old = r.getRenderTarget(),
    mask = stage.camera.layers.mask,
    ask = gl.getProgramParameter;
  stage.camera.layers.enableAll();
  r.debug.checkShaderErrors = false;
  if (ahead) gl.getProgramParameter = (p, k) => (k === ACTIVE_UNIFORMS ? 0 : ask.call(gl, p, k));
  r.setRenderTarget(target);
  try {
    r.compile(scene, stage.camera);
  } finally {
    r.setRenderTarget(old);
    r.debug.checkShaderErrors = check;
    delete gl.getProgramParameter;
    stage.camera.layers.mask = mask;
  }
}

/* Программы, собранные с пустым списком величин: до заполнения списка рисовать ими нельзя */
const hollow = new WeakSet();

/* Заполнить список величин готовой программы. Программа остается в памяти и после удаления материалов:
   видов программ немного, а повторная сборка при возврате к прежней вещи стоит секунды */
function fill(gl, p) {
  if (!hollow.delete(p)) return;
  p.usedTimes++;
  const u = p.getUniforms(),
    full = new u.constructor(gl, p.program);
  u.seq = full.seq;
  u.map = full.map;
}

/* У одного материала свой шейдер для копий, для деталей со скелетом и для цвета вершин с прозрачностью */
const variant = x =>
  (x.isInstancedMesh ? (x.instanceColor ? 'c' : 'i') : '') +
  (x.isSkinnedMesh ? 's' : '') +
  (x.geometry?.attributes.color?.itemSize === 4 ? 'a' : '');

/* Запустить сборку для каждого материала группы o отдельно. Работа идет на копиях материалов. Возвращает эти копии */
async function start(stage, gl, o, scene, target, rest) {
  const { renderer: r } = stage,
    twins = new Map(),
    seen = new Set(),
    list = [],
    base = lightsOf(scene),
    slot = base.children.length;
  o.traverse(x => {
    const m = x.material,
      key = m && m.uuid + variant(x);
    if (m && !seen.has(key)) (seen.add(key), list.push([x, m]));
  });
  for (const [x, m] of list) {
    await waitTurn(gl);
    if (stage.dead) break;
    if (!twins.has(m)) twins.set(m, twin(m));
    /* Тот же объект, но с копией материала и без вложенных деталей */
    base.children[slot] = Object.create(x, { material: { value: twins.get(m) }, children: { value: [] } });
    const before = new Set(r.info.programs);
    compile(stage, base, target, true);
    const fresh = r.info.programs.filter(p => !before.has(p));
    fresh.forEach(p => hollow.add(p));
    if (fresh.length) markSent(gl);
    await rest();
  }
  return [...twins.values()];
}

/* Дождаться программ list и заполнить их списки величин. Часть программ могла начать собирать другая группа */
async function finish(stage, gl, done, list, rest) {
  const left = new Set(list.filter(p => hollow.has(p)));
  for (let i = 0; i < 600 && left.size && !stage.dead; i++) {
    for (const p of left) {
      if (hollow.has(p) && !gl.getProgramParameter(p.program, done)) continue;
      left.delete(p);
      fill(gl, p);
      await rest();
      if (stage.dead) return;
    }
    if (left.size) await pause(25);
  }
  if (!stage.dead) left.forEach(p => fill(gl, p));
}

/* Подготовить шейдеры группы o. Настоящие материалы получают программы, собранные для копий. Без расширения браузера
   шейдеры соберет первый кадр. scene - сцена, чьим светом освещена группа, target - холст, куда она рисуется */
export async function compileAhead(stage, o, scene = ghost(stage, o), target = stage.post.target) {
  const r = stage.renderer,
    gl = r.getContext(),
    ext = gl.getExtension('KHR_parallel_shader_compile'),
    rest = breather();
  if (!ext) return;
  const twins = await start(stage, gl, o, scene, target, rest),
    programs = twins.flatMap(m => [...(r.properties.get(m).programs?.values() || [])]);
  await finish(stage, gl, ext.COMPLETION_STATUS_KHR, programs, rest);
  if (stage.dead) return;
  compile(stage, scene, target);
  /* Копии удаляются последними, иначе вместе с ними удалятся и программы */
  twins.forEach(m => m.dispose());
}

/* Заранее передать видеокарте картинки группы o: иначе это сделает первый кадр с ней */
export async function uploadTextures(stage, o) {
  const { renderer: r } = stage,
    found = new Set(),
    rest = breather();
  o.traverse(x => {
    const m = x.material;
    if (!m) return;
    const own = Object.values(r.properties.get(m).uniforms || {}).map(u => u?.value);
    for (const t of [...Object.values(m), ...own]) if (t?.isTexture && t.image && !t.isRenderTargetTexture) found.add(t);
  });
  for (const t of found) {
    if (stage.dead) return;
    r.initTexture(t);
    await rest();
  }
}
