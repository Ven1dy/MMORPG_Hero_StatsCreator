/**
 * Ссылка на сборку в адресе: #build=код. Код запоминается, а адрес заменяется на #char, чтобы открылась вкладка героя.
 * Вызывается первым в src/main.js: остальные части сайта читают location.hash уже после замены.
 */
let pending = null,
  listener = null;

/* Код из адреса или null, если это не ссылка на сборку. Знаки после кода могла добавить программа, где лежала ссылка */
export function codeFromHash(hash) {
  const m = /^#build(?:=|%3D)(.*)$/is.exec(hash);
  return m && (/^[\w.-]*[a-z0-9]/i.exec(m[1])?.[0] ?? '');
}

function catchNow() {
  const code = codeFromHash(location.hash);
  if (code === null) return;
  history.replaceState(history.state, '', '#char');
  if (listener) listener(code);
  else pending = code;
}

/* Слушатель должен стоять раньше остальных слушателей hashchange */
export function catchBuildLink() {
  catchNow();
  addEventListener('hashchange', catchNow);
}

/* Кто показывает сборку. Код, пойманный до этого, приходит сразу */
export function onBuildLink(show) {
  listener = show;
  if (pending !== null) show(pending);
  pending = null;
}
