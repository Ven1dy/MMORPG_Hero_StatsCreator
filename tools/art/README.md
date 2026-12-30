# Рисунки вещей и слои героя

Скрипты, которые создают `img/gear`: иконки вещей для 11 качеств, слои брони на герое, фон фигуры. Сайту они не нужны, запускаются только при смене рисунков.

Нужны Python 3 с `numpy`, `scipy`, `Pillow`, Node 22 или новее, Chrome и запущенный `npm start`.

| Команда | Что создает |
| --- | --- |
| `python tools/art/armor.py [качества]` | слои и иконки брони из обликов `img/character`, места слоев в `layers.json` |
| `node tools/art/render.mjs [виды] [качества]` | оружие и щиты из 3D-моделей `forge/`, точки хвата в `grips.json` |
| `node tools/art/render.mjs wings 7` | крылья дракона для Mythic, запускать до `painted.py` |
| `python tools/art/painted.py [имена] [качества]` | украшения, особые предметы, спутники, плащи, крылья: раскраска серых рисунков `img/planner` |
| `node tools/art/hall.mjs` | фон фигуры `img/gear/hall.webp` из 3D-зала |
| `node tools/art/layout.mjs` | переносит `layers.json` и `grips.json` в `src/planner/data/hero-layers.js` |

Качества и имена перечисляются через запятую, у `armor.py` качества через пробел. Без аргументов создается все. Проверить вид, не меняя файлы: `SHEET=лист.png node tools/art/render.mjs sword,axe 1,4,7`.

## Где что править

- Рисованные вещи: цвета металла и камня - `METAL` и `QUALITY` в `palette.py`, места камней - `GEMS` в `gems.py`, раскраска по видам - `trinkets.py`, плащи и крылья - `garments.py`. `painted.py` только запускает раскраску и сохраняет файлы.
- Материалы оружия: `TIERS` в `forge/tiers.js`. Формы: `forge/blades.js`, `forge/ranged.js`, `forge/magic.js`, `forge/guns.js`, `forge/shields.js`. Именное оружие высоких качеств: `forge/named.js`.
- Облик брони для качества: `LOOKS` в `looks.py`. Нарезка на слои: `armor.py`. Границы слотов: `SLOTS` в `poses.py`.
- Поворот и размер оружия в руке: `POSE` в `src/planner/ui/hero-figure/held.js`.
