# Детали интерфейса планировщика

Кусочки, которые нужны нескольким разделам: камень качества, иконка вещи, ячейка, фигура героя, фоны.

## Как править

- Фоны разделов рисуются в браузере, картинок для них нет: `materials/`.
- Поворот и размер оружия в руке героя: `hero-figure/held.js`. Места слоев брони: `src/planner/data/hero-layers.js`, файл создает `tools/art/layout.mjs`.
- Рамка ячейки зависит от `data-q`, атрибуты собирает `cellLook()` в `icon.js`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [color.js](color.js) | Смешивание цветов. | 18 |
| [hero-figure/hall.css](hero-figure/hall.css) | Зал за спиной героя: свет цвета лучшей вещи, искры | 128 |
| [hero-figure/held.js](hero-figure/held.js) | Оружие и щит в руках героя: поворот, размер, место на холсте 768x1152. | 51 |
| [hero-figure/style.css](hero-figure/style.css) | Фигура героя в надетых вещах: зал, слои, спутники | 68 |
| [hero-figure/view.js](hero-figure/view.js) | Герой в надетой экипировке: слои брони, оружие в руках и зал за спиной. | 45 |
| [icon.js](icon.js) | Иконка вида вещи и ячейка с рамкой по качеству. | 18 |
| [materials/apply.js](materials/apply.js) | Фоны разделов. Рисуются в браузере, картинок для них нет. | 16 |
| [materials/noise.js](materials/noise.js) | Шум для фонов: одинаковый при каждом запуске. | 38 |
| [materials/tiles.js](materials/tiles.js) | Плитки фонов: кладка, плита, доски, пергамент, ткань. | 92 |
| [pick.css](pick.css) | Ряд маленьких кнопок с иконками | 22 |
| [quality-gem.js](quality-gem.js) | Камень качества. | 34 |
| [resources.css](resources.css) | Счетчики материалов и золота | 44 |
| [slot.css](slot.css) | Ячейка вещи: рамка по качеству, блик и вспышка новой вещи | 147 |

## Берет из

[Планировщик](../README.md), [Данные планировщика](../data/README.md)

## Нужна для

[Планировщик](../README.md), [Раздел «Персонаж»](../features/gear/README.md), [Раздел «Качество»](../features/hero/README.md), [Раздел «Профессии»](../features/professions/README.md), [Раздел «Симулятор лута»](../features/simulator/README.md), [Раздел «Источники»](../features/sources/README.md), [Раздел «Возвышение»](../features/upgrade/README.md)
<!-- index:end -->
