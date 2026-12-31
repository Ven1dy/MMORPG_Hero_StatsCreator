/**
 * Рисование фонов в отдельном потоке: страница в это время не останавливается.
 */
import { TILES } from './tiles.js';

/* Сообщение - имя плитки, ответ - { name, blob } */
onmessage = async ({ data: name }) => postMessage({ name, blob: await TILES[name]() });
