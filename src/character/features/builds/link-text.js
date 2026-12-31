/**
 * Текст внутри ссылки: имя в base64url без потери кириллицы и контрольная сумма, по которой видно обрезанную ссылку.
 */

/* Управляющие знаки и знаки смены направления письма: имя с ними выглядело бы не тем, чем является */
const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

export const toBase64 = text =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text.replace(HIDDEN, ''))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/* Испорченная запись дает пустое имя */
export function fromBase64(code) {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(HIDDEN, '');
  } catch (e) {
    return '';
  }
}

/* FNV-1a, 5 знаков. Защищает от обрыва и опечаток, но не от подделки: содержимое все равно проверяется */
export function checksum(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36).padStart(7, '0').slice(-5);
}
