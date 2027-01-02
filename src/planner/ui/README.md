# Детали интерфейса планировщика

Кусочки, которые нужны нескольким разделам: камень качества, иконка вещи, ячейка, фигура героя, фоны.

## Как править

- Фоны разделов рисуются в браузере, картинок для них нет: `materials/`.
- Герой планировщика - 3D-модель воина из `src/stage3d`, ее показывает раздел «Персонаж и лут». Какая вещь чем показана: `hero-figure/look.js`. Поворот и размер оружия в руке: `FORGED` и `LEANING` в `src/stage3d/hero/hold-weapon.js`.
- Слоты вокруг героя в разделе «Персонаж и лут»: `doll.js`. Какой слот где стоит: `src/core/slot-places.js`.
- Ячейка вещи: `lootCell()` в `item-cell.js`. Размер и рамка общие для всего сайта: `src/items`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [color.js](color.js) | Смешивание цветов. | 18 |
| [doll.css](doll.css) | Герой со слотами вокруг: семь слева, четыре справа и пять снизу. | 38 |
| [doll.js](doll.js) | Герой со слотами вокруг. | 21 |
| [hero-figure/look.js](hero-figure/look.js) | Что надето в планировщике, набором для 3D-сцены. | 31 |
| [hero-figure/style.css](hero-figure/style.css) | 3D-герой в надетых вещах: рамка, холст, снимок на время загрузки | 55 |
| [hero-figure/view.js](hero-figure/view.js) | 3D-герой в надетых вещах. Сцена загружается, когда блок с героем подходит к экрану. | 54 |
| [icon.js](icon.js) | Иконка вида вещи. | 12 |
| [item-cell.js](item-cell.js) | Вещь планировщика ячейкой. Вид общий с вкладкой «Герой»: src/items/cell.js. | 32 |
| [materials/apply.js](materials/apply.js) | Фоны разделов. Рисуются в браузере, картинок для них нет. | 38 |
| [materials/noise.js](materials/noise.js) | Шум для фонов: одинаковый при каждом запуске. | 41 |
| [materials/tiles.js](materials/tiles.js) | Плитки фонов: кладка и плита. Рисуются и в отдельном потоке, и на странице. | 59 |
| [materials/worker.js](materials/worker.js) | Рисование фонов в отдельном потоке: страница в это время не останавливается. | 7 |
| [pick.css](pick.css) | Ряд маленьких кнопок с иконками | 22 |
| [quality-gem.js](quality-gem.js) | Камень качества. | 34 |
| [resources.css](resources.css) | Счетчики материалов и золота: все семь в одну строку | 60 |
| [treatment-chips.js](treatment-chips.js) | Кнопки выбора заточки или подкладки для крафта: общие для добычи и раздела профессий. | 20 |

## Берет из

[Детали интерфейса героя](../../character/ui/README.md), [Общее ядро](../../core/README.md), [Вещь на экране](../../items/README.md), [Планировщик](../README.md), [Данные планировщика](../data/README.md), [Правила планировщика](../rules/README.md), [3D-сцена героя](../../stage3d/README.md)

## Нужна для

[Планировщик](../README.md), [Предмет выбранного качества](../features/hero/README.md), [Раздел «Профессии»](../features/professions/README.md), [Раздел «Персонаж и лут»](../features/simulator/README.md), [Раздел «Источники»](../features/sources/README.md), [Мастер возвышения](../features/upgrade/README.md)
<!-- index:end -->
