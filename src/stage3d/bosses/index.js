/**
 * Мировые боссы: постройка модели и описание для общей сцены просмотра stage3d/viewer.
 */
import { clock } from './hide.js';
import { dragon } from './dragon.js';
import { drawPattern } from './hide-pattern.js';
import { hydra } from './hydra.js';
import { volcano } from './volcano.js';
import { whale } from './whale.js';

const STEPS = { hydra, volcano, whale, dragon };

/* Начальный кадр и цвет подсветки. Поля view описаны в viewer/index.js. У кита просвет равен высоте облаков под ним */
const LOOKS = {
  hydra: { color: '#6fd08a', view: { yaw: -0.42, pitch: 0.17, height: 4.5 } },
  volcano: { color: '#ff8a3a', view: { yaw: -0.5, pitch: 0.13, height: 5.6 } },
  whale: { color: '#6cc4ff', view: { yaw: 0.9, pitch: 0.12, lift: 0.34, height: 3.7 } },
  dragon: { color: '#ff7a45', view: { yaw: -0.52, pitch: 0.14, height: 5.5 } },
};

/* Сообщение самому себе: у setTimeout при частых паузах каждая длится не меньше 4 мс */
const nextFrame = () =>
  new Promise(done => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => (port1.close(), done());
    port2.postMessage(0);
  });

/* Страница рисует кадр, когда без паузы прошло столько мс. rest() стоит в постройке чаще, чем нужны паузы */
const SLICE = 11;
function pacer(rest) {
  let start = performance.now();
  return async () => {
    if (performance.now() - start < SLICE) return;
    await rest();
    start = performance.now();
  };
}

/* Построить босса: возвращает THREE.Group, ступни на y = 0, морда к +z. userData.tick - движения по времени в секундах.
   rest() - пауза, чтобы страница успела нарисовать кадр */
export async function growBoss(name, rest = nextFrame) {
  const pause = pacer(rest);
  await drawPattern(pause);
  const g = await STEPS[name](pause);
  g.userData.tick = [t => (clock.value = t * 1.15), ...(g.userData.tick ?? [])];
  return g;
}

/* Описание босса для createViewer().set(). Если за время постройки выбран другой босс, она прекращается на ближайшей паузе */
export const bossSource = name => ({
  key: 'boss-' + name,
  ...LOOKS[name],
  build: ({ gone }) =>
    growBoss(name, async () => {
      await nextFrame();
      if (gone()) throw new Error('Постройка отменена: выбран другой босс');
    }),
});
