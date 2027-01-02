# Детали интерфейса героя

Иконки, камни качества, рисунки вещей, панели и ячейки, общие для разделов вкладки и арены.

## Как править

- Векторные иконки: `src/character/data/icon-paths.js`.
- «Где взять» в карточке, под героем и в каталоге: `where.js` и `where.css`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [bonus-list.css](bonus-list.css) | Список бонусов сета | 39 |
| [bonus-list.js](bonus-list.js) | Список бонусов сета: набранные пороги подсвечены. | 8 |
| [choice-buttons.css](choice-buttons.css) | Кнопки выбора: раса, вид вещи, ряд слотов | 76 |
| [class-cards.css](class-cards.css) | Выбор класса: три портрета | 65 |
| [hero-look.js](hero-look.js) | Как одет герой: облик для снимков и цвет по надетым вещам. | 40 |
| [icon.js](icon.js) | Векторная иконка по имени из data/icon-paths.js и data/icon-paths-more.js. | 10 |
| [item-image.js](item-image.js) | Рисунки вещей: снимки 3D-моделей из img/gear/icon и img/hero. Снимает их tools/art/render.mjs. | 32 |
| [panel.css](panel.css) | Темная панель с золотой каймой и ромбами | 41 |
| [quality-gem.js](quality-gem.js) | Камень качества: чем выше качество, тем больше граней. | 27 |
| [quality-row.css](quality-row.css) | Ряд из одиннадцати камней качества | 37 |
| [slot-cell.js](slot-cell.js) | Надетая вещь ячейкой: такой же вид и та же карточка при наведении, что у слотов вокруг героя. | 20 |
| [tabs.css](tabs.css) | Вкладки внутри раздела | 39 |
| [tabs.js](tabs.js) | Вкладки внутри раздела: ряд кнопок и блоки, из которых виден один. Какая открыта, помнит сама страница. | 20 |
| [where.css](where.css) | «Где взять»: блок в карточке вещи, список под героем и строка в каталоге | 62 |
| [where.js](where.js) | «Где взять»: блок в карточке вещи, строка обо всем шмоте под героем и строка о виде вещей в каталоге. | 49 |

## Берет из

[Вкладка «Герой»](../README.md), [Данные героя](../data/README.md), [Расчет героя](../rules/README.md), [Общее ядро](../../core/README.md), [Вещь на экране](../../items/README.md), [Данные планировщика](../../planner/data/README.md)

## Нужна для

[Вкладка «Герой»](../README.md), [Раздел «Советы по сборке»](../features/advisor/README.md), [Вкладка «Что надеть лучше»](../features/best-item/README.md), [Вкладка «Какое особое свойство лучше»](../features/best-special/README.md), [Вкладка «Вещи с боссов»](../features/boss-items/README.md), [Раздел «Каталог вещей»](../features/catalog/README.md), [Раздел «Три класса рядом»](../features/class-compare/README.md), [Вкладки спутников](../features/companions/README.md), [Раздел «Вся одежда в таблице»](../features/gear-table/README.md), [Таблица «Как растет вещь»](../features/growth/README.md), [Первый экран героя](../features/hero-screen/README.md), [Карточка вещи героя](../features/item-card/README.md), [Раздел «Настройка вещи»](../features/item-props/README.md), [Раздел «Все доп. характеристики»](../features/secondary-list/README.md), [Вкладка «Сеты»](../features/sets/README.md), [Вкладка «Что выгоднее усилить»](../features/stat-worth/README.md), [Панель характеристик](../features/stats-panel/README.md), [Вкладка «Оружие 50 уровня»](../features/weapons/README.md), [Вкладка «Арена»](../../duel/README.md), [Карта баланса](../../duel/features/balance-map/README.md), [Панели бойцов](../../duel/features/fighters/README.md), [Раздел «Проверка баланса»](../../duel/features/tests/README.md), [Сравнение бойцов](../../duel/features/versus/README.md), [Мастерская](../../duel/features/workshop/README.md), [Окно вещи в 3D](../../item3d/README.md), [Детали интерфейса планировщика](../../planner/ui/README.md)
<!-- index:end -->
