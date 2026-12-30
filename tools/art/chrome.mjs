/**
 * Chrome без окна для съемки: open(адрес) возвращает run(код) и close().
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EXE = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = ms => new Promise(r => setTimeout(r, ms));

export async function open(url) {
  const dir = mkdtempSync(join(tmpdir(), 'forge-'));
  const chrome = spawn(EXE, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  const file = join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(file); i++) await wait(100);
  await wait(100);
  const port = readFileSync(file, 'utf8').split('\n')[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => (socket.onopen = r));
  const pending = new Map();
  let id = 0;
  socket.onmessage = e => {
    const d = JSON.parse(e.data);
    if (d.id) pending.get(d.id)?.(d.result ?? d);
    else if (d.method === 'Runtime.exceptionThrown') console.error(d.params.exceptionDetails.exception?.description);
  };
  const send = (method, params = {}) => new Promise(r => (pending.set(++id, r), socket.send(JSON.stringify({ id, method, params }))));
  const run = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url });
  return {
    run,
    async ready(test) {
      for (let i = 0; i < 200; i++, await wait(100)) if (await run(test).catch(() => false)) return;
      throw new Error('Страница не загрузилась: ' + url);
    },
    async close() {
      const gone = new Promise(r => chrome.once('exit', r));
      send('Browser.close');
      await Promise.race([gone, wait(5000).then(() => chrome.kill())]);
      // служебные процессы Chrome отпускают папку профиля не сразу
      for (let i = 0; i < 20; i++, await wait(250))
        try {
          return rmSync(dir, { recursive: true, force: true });
        } catch {}
      console.warn('Не удалось удалить временную папку ' + dir);
    },
  };
}
