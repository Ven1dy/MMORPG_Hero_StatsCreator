/**
 * Очередь отправки шейдеров: вопрос видеокарте задается, только когда она выполнила отправленное, в том числе
 * в Firefox, где нет признака готовности программы.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOGETHER, askWhenIdle, markSent, waitTurn } from '../../src/stage3d/render/compile-queue.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Контекст WebGL: метка выполнена, когда ее имя есть в passed. ready - программы, которые собраны */
function fakeGl(parallel) {
  const gl = {
    TIMEOUT_EXPIRED: 1,
    passed: new Set(),
    ready: new Set(),
    flags: new Set(),
    marks: 0,
    isContextLost: () => false,
    getExtension: () => (parallel ? { COMPLETION_STATUS_KHR: 7 } : null),
    getProgramParameter: p => gl.ready.has(p),
    fenceSync: () => ++gl.marks,
    flush() {},
    deleteSync() {},
    clientWaitSync(mark, flags) {
      gl.flags.add(flags);
      return gl.passed.has(mark) ? 2 : gl.TIMEOUT_EXPIRED;
    },
  };
  return gl;
}

/* Выполнено ли обещание через 30 мс */
async function settled(promise) {
  let done = false;
  promise.then(() => (done = true));
  await sleep(30);
  return done;
}

test('без признака готовности вопрос ждет всех отправленных шейдеров', async () => {
  const gl = fakeGl(false);
  let asked = false;
  markSent(gl, ['a']);
  markSent(gl, ['b']);
  const answer = askWhenIdle(gl, () => (asked = true));
  gl.passed.add(1);
  assert.equal(await settled(answer), false);
  assert.equal(asked, false);
  gl.passed.add(2);
  assert.equal(await answer, true);
});

test('готовность опрашивается без флага: с ним Firefox останавливает страницу', async () => {
  const gl = fakeGl(false);
  markSent(gl, ['a']);
  gl.passed.add(1);
  await askWhenIdle(gl, () => 0);
  assert.deepEqual([...gl.flags], [0]);
});

test('с признаком готовности одновременно собирается не больше TOGETHER программ', async () => {
  const gl = fakeGl(true),
    names = Array.from({ length: TOGETHER }, (_, i) => 'p' + i);
  markSent(gl, names);
  gl.passed.add(1);
  const turn = waitTurn(gl);
  assert.equal(await settled(turn), false);
  gl.ready.add('p0');
  await turn;
  names.forEach(p => gl.ready.add(p));
});
