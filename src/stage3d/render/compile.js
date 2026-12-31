/**
 * Подготовка шейдеров нового героя без остановки кадров: видеокарта собирает их параллельно, прошлый герой стоит на сцене.
 */

import { T } from '../kit/three.js';

const ACTIVE_UNIFORMS = 0x8b86,
  pause = ms => new Promise(r => setTimeout(r, ms));

/* Копия материала с теми же вставками в шейдер */
function twin(m) {
  const c = m.clone();
  c.onBeforeCompile = m.onBeforeCompile;
  c.customProgramCacheKey = m.customProgramCacheKey;
  c.defines = m.defines;
  return c;
}

/* Сцена только из света и героя o: остальные материалы сборка не трогает */
export function ghost(stage, o) {
  const s = new T.Scene();
  s.fog = stage.scene.fog;
  s.environment = stage.scene.environment;
  stage.scene.traverseVisible(x => x.isLight && s.children.push(x));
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

/* Заполнить списки величин готовых программ. Программа остается в памяти и после удаления материалов:
   видов программ немного, а повторная сборка при возврате к прежней вещи стоит секунды */
function fill(gl, programs) {
  for (const p of programs) {
    if (!hollow.delete(p)) continue;
    p.usedTimes++;
    const u = p.getUniforms(),
      full = new u.constructor(gl, p.program);
    u.seq = full.seq;
    u.map = full.map;
  }
}

/* Подготовить шейдеры группы o. Запуск идет на копиях материалов, потом настоящие материалы получают те же
   готовые программы. Без расширения браузера шейдеры соберет первый кадр.
   scene - сцена, чьим светом освещена группа, target - холст, куда она рисуется */
export async function compileAhead(stage, o, scene = ghost(stage, o), target = stage.post.target) {
  const r = stage.renderer,
    gl = r.getContext(),
    ext = gl.getExtension('KHR_parallel_shader_compile');
  if (!ext) return;
  const own = new Map(),
    twins = new Map(),
    before = new Set(r.info.programs);
  o.traverse(x => {
    if (!x.material) return;
    own.set(x, x.material);
    if (!twins.has(x.material)) twins.set(x.material, twin(x.material));
    x.material = twins.get(x.material);
  });
  try {
    compile(stage, scene, target, true);
  } finally {
    own.forEach((m, x) => (x.material = m));
  }
  r.info.programs.forEach(p => before.has(p) || hollow.add(p));
  /* Часть программ могла начать собирать другая группа, их тоже надо дождаться */
  const waiting = [...twins.values()].flatMap(m => [...(r.properties.get(m).programs?.values() || [])]);
  const ready = () => waiting.every(p => !hollow.has(p) || gl.getProgramParameter(p.program, ext.COMPLETION_STATUS_KHR));
  for (let i = 0; i < 600 && !stage.dead && !ready(); i++) await pause(25);
  if (stage.dead) return;
  fill(gl, waiting);
  compile(stage, scene, target);
  /* Копии удаляются последними, иначе вместе с ними удалятся и программы */
  twins.forEach(m => m.dispose());
}
