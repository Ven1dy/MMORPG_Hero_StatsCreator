# Детали интерфейса планировщика

Кусочки, которые нужны нескольким разделам: камень качества, иконка вещи, ячейка, фигура героя, фоны.

## Как править

- Фоны разделов рисуются в браузере, картинок для них нет: `materials/`.
- Герой планировщика - 3D-модель воина из `src/stage3d`, сцена одна на «Симулятор» и «Персонаж». Какая вещь чем показана: `hero-figure/look.js`. Поворот и размер оружия в руке: `FORGED` в `src/stage3d/hero/hold-weapon.js`.
- Рамка ячейки зависит от `data-q`, атрибуты собирает `cellLook()` в `icon.js`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [color.js](color.js) | Смешивание цветов. | 18 |
| [hero-figure/look.js](hero-figure/look.js) | Что надето в планировщике, набором для 3D-сцены. | 37 |
| [hero-figure/style.css](hero-figure/style.css) | 3D-герой в надетых вещах: рамка, холст, снимок на время загрузки | 55 |
| [hero-figure/view.js](hero-figure/view.js) | 3D-герой в надетых вещах. Сцена одна на два раздела: ее холст стоит в том блоке, который виден лучше. | 86 |
| [icon.js](icon.js) | Иконка вида вещи и ячейка с рамкой по качеству. | 18 |
| [materials/apply.js](materials/apply.js) | Фоны разделов. Рисуются в браузере, картинок для них нет. | 31 |
| [materials/noise.js](materials/noise.js) | Шум для фонов: одинаковый при каждом запуске. | 41 |
| [materials/tiles.js](materials/tiles.js) | Плитки фонов: кладка, плита, доски, пергамент, ткань. | 92 |
| [pick.css](pick.css) | Ряд маленьких кнопок с иконками | 22 |
| [quality-gem.js](quality-gem.js) | Камень качества. | 34 |
| [resources.css](resources.css) | Счетчики материалов и золота | 44 |
| [slot.css](slot.css) | Ячейка вещи: рамка по качеству, блик и вспышка новой вещи | 148 |

## Берет из

[Общее ядро](../../core/README.md), [Планировщик](../README.md), [Данные планировщика](../data/README.md), [3D-сцена героя](../../stage3d/README.md)

## Нужна для

[Планировщик](../README.md), [Раздел «Персонаж»](../features/gear/README.md), [Раздел «Качество»](../features/hero/README.md), [Раздел «Профессии»](../features/professions/README.md), [Раздел «Симулятор лута»](../features/simulator/README.md), [Раздел «Источники»](../features/sources/README.md), [Раздел «Возвышение»](../features/upgrade/README.md)
<!-- index:end -->
