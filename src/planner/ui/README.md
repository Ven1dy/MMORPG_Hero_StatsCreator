# Детали интерфейса планировщика

Кусочки, которые нужны нескольким разделам: камень качества, иконка вещи, ячейка, фигура героя, фоны.

## Как править

- Фоны разделов рисуются в браузере, картинок для них нет: `materials/`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [color.js](color.js) | Смешивание цветов. | 18 |
| [hero-figure/style.css](hero-figure/style.css) | Фигура героя в надетых вещах | 61 |
| [hero-figure/view.js](hero-figure/view.js) | Герой в надетой экипировке из слоев Classic Idle. | 58 |
| [icon.js](icon.js) | Иконка вида вещи: рисунок, шрифт или свой svg. | 13 |
| [materials/apply.js](materials/apply.js) | Фоны разделов. Рисуются в браузере, картинок для них нет. | 16 |
| [materials/noise.js](materials/noise.js) | Шум для фонов: одинаковый при каждом запуске. | 38 |
| [materials/tiles.js](materials/tiles.js) | Плитки фонов: кладка, плита, доски, пергамент, ткань. | 92 |
| [pick.css](pick.css) | Ряд маленьких кнопок с иконками | 22 |
| [quality-gem.js](quality-gem.js) | Камень качества. | 34 |
| [resources.css](resources.css) | Счетчики материалов и золота | 44 |
| [slot.css](slot.css) | Ячейка вещи: рамка по качеству, блик и вспышка новой вещи | 112 |

## Берет из

[Планировщик](../README.md), [Данные планировщика](../data/README.md)

## Нужна для

[Планировщик](../README.md), [Раздел «Персонаж»](../features/gear/README.md), [Раздел «Качество»](../features/hero/README.md), [Раздел «Профессии»](../features/professions/README.md), [Раздел «Симулятор лута»](../features/simulator/README.md), [Раздел «Источники»](../features/sources/README.md), [Раздел «Возвышение»](../features/upgrade/README.md)
<!-- index:end -->
