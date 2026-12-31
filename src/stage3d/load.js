/**
 * Загрузка модулей сцены героя: единственный файл папки, который можно импортировать сразу.
 */

let loading = null;

/* Возвращает обещание { createStage }. Three.js загружает kit/three.js, поэтому модули и библиотека идут параллельно */
export const loadStage = () => (loading ??= import('./create.js'));
