# Рисунки вещей и портреты

Иконки вещей `img/gear/icon`, карточки оружия и портреты героев `img/hero`, мастерские `img/workshop`, мировые боссы `img/bosses` - снимки 3D-моделей из `src/stage3d`. Рисованных картинок нет: меняется модель, потом рисунок снимается заново. Сайту эти скрипты не нужны.

Нужны Node 22 или новее, Chrome и запущенный `npm start`.

| Команда | Что создает |
| --- | --- |
| `node tools/art/render.mjs` | все иконки в 11 качествах, карточки и портреты |
| `node tools/art/render.mjs sword,helmet 3,7` | только эти виды и качества |
| `node tools/art/render.mjs cards` | карточки именного оружия и крыльев `img/hero/weapon-*`, `wings-*` |
| `node tools/art/render.mjs workshops` | мастерские трех ремесел на пяти званиях `img/workshop/0-0.webp` и другие |
| `node tools/art/render.mjs bosses` | мировые боссы раздела "Источники": `img/bosses/hydra.webp` и другие |
| `node tools/art/render.mjs portraits` | герои в полный рост `img/hero/w1.webp` и другие |
| `node tools/art/render.mjs faces` | уменьшенные копии портретов для кнопок класса `img/hero/w3-face.webp`. Запускай после `portraits` |

Посмотреть вид, не меняя файлы: `SHEET=лист.png node tools/art/render.mjs sword,axe 1,4,7`. Одна вещь со всех сторон: `SHEET=лист.png YAW=0,90,180,270 CELL=300 node tools/art/render.mjs sword 7`.

## Имена рисунков

- Доспех воина: `helmet`, `body` и другие. У лучника с приставкой `a-`, у мага с `m-`.
- Оружие класса: `w-weapon`, `a-weapon`, `m-weapon`. Крылья: `wings0` - `wings4` по номеру вида, `wings` - крылья планировщика.
- Питомцы, скакуны и духи: имя из `src/character/data/companions.js`, духи `spirit-0` - `spirit-4`.

## Где что править

- Модели вещей: `src/stage3d/forge`, материалы качеств - `TIERS` в `tiers.js`, список видов - `index.js`. Звери: `src/stage3d/beasts`. Доспех: `src/stage3d/model`.
- Наклон вещи на рисунке: `forge/forge.js`. Части доспеха: `SUIT_PIECES` в `src/item3d/kinds.js`, их поворот на рисунке: `POSES` в `forge/suit.js`.
- Кадр и свет снимка: `forge/shoot.js`. Набор вещей на портретах: `forge/portraits.js`.
- Мастерские: сцена в `src/stage3d/workshop`, размер снимка в `forge/workshops.js`.
- Мировые боссы: модели в `src/stage3d/bosses`, размер снимка в `forge/bosses.js`.
