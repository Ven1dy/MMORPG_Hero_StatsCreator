/**
 * Вкладки внутри раздела: ряд кнопок и блоки, из которых виден один. Какая открыта, помнит сама страница.
 */

/* list: [[код, подпись, разметка блока]], первой открыта первая. id - имя раздела */
export const tabsHtml = (id, label, list) => `<div class="htabs" id="${id}-tabs" role="group" aria-label="${label}">
        ${list.map(([k, n], i) => `<button type="button" data-c="tab:${id}:${k}" aria-pressed="${!i}" aria-controls="${id}-${k}">${n}</button>`).join('')}
      </div>
      ${list.map(([k, , html], i) => `<div class="hpane" id="${id}-${k}"${i ? ' hidden' : ''}>${html}</div>`).join('')}`;

export const tabActions = {
  /* открыть вкладку. Герой не меняется, поэтому экран не перерисовывается */ tab(id, key) {
    for (const b of document.querySelectorAll(`#${id}-tabs button`)) {
      const [, , k] = b.dataset.c.split(':');
      b.setAttribute('aria-pressed', k === key);
      document.getElementById(`${id}-${k}`).hidden = k !== key;
    }
    return false;
  },
};
