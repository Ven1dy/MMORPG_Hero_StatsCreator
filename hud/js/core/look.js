/**
 * Вид интерфейса: круглый или квадратный. Выбор берется из адреса (?style=square), затем из сохраненного.
 */
const KEY = 'mmo-hud-style-v1';
const NAMES = ['round', 'square'];

export const pickLook = (search, saved) => [new URLSearchParams(search).get('style'), saved].find(x => NAMES.includes(x)) ?? 'round';

const stored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/* square читает мини-карта: от него зависит, по кругу или по рамке идут дальние метки */
export const look = { square: false };

export function setLook(name) {
  look.square = name === 'square';
  document.documentElement.classList.toggle('is-square', look.square);
}

/* Выбор игрока: сохраняется и попадает в адрес, чтобы ссылкой можно было поделиться */
export function chooseLook(name) {
  setLook(name);
  const url = new URL(location.href);
  url.searchParams.set('style', name);
  history.replaceState(null, '', url);
  try {
    localStorage.setItem(KEY, name);
  } catch {
    /* Хранилище закрыто: вид остается в адресе */
  }
}

export const startLook = () => setLook(pickLook(location.search, stored()));
