# Детали интерфейса героя

Иконки, камни качества, рисунки вещей, панели и ячейки, общие для разделов вкладки и арены.

## Как править

- Векторные иконки: `src/character/data/icon-paths.js`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [bonus-list.css](bonus-list.css) | Список бонусов сета | 39 |
| [bonus-list.js](bonus-list.js) | Список бонусов сета: набранные пороги подсвечены. | 8 |
| [choice-buttons.css](choice-buttons.css) | Кнопки выбора: раса, вид вещи, слот | 93 |
| [class-cards.css](class-cards.css) | Выбор класса: три портрета | 65 |
| [hero-look.js](hero-look.js) | Как одет герой: облик для снимков и цвет по надетым вещам. | 40 |
| [icon.js](icon.js) | Векторная иконка по имени из data/icon-paths.js. | 7 |
| [item-image.js](item-image.js) | Рисунки вещей: снимки 3D-моделей из img/gear/icon и img/hero. Снимает их tools/art/render.mjs. | 30 |
| [panel.css](panel.css) | Темная панель с золотой каймой и ромбами | 41 |
| [quality-gem.js](quality-gem.js) | Камень качества: чем выше качество, тем больше граней. | 27 |
| [quality-row.css](quality-row.css) | Ряд из одиннадцати камней качества | 37 |
| [slot.css](slot.css) | Ячейка вещи героя | 77 |
| [tabs.css](tabs.css) | Вкладки внутри раздела | 39 |
| [tabs.js](tabs.js) | Вкладки внутри раздела: ряд кнопок и блоки, из которых виден один. Какая открыта, помнит сама страница. | 20 |
| [tip-place.js](tip-place.js) | Место подсказки в окне: сбоку от элемента или над ним, всегда целиком в видимой области. | 49 |
| [tip-show.js](tip-show.js) | Подсказки: реестр видов, показ, скрытие и обновление после перерисовки экрана. | 89 |
| [tip.css](tip.css) | Подсказки при наведении: карточка вещи и пояснение к характеристике | 24 |
| [tip.js](tip.js) | Подсказки при наведении. Элемент помечается data-tip="вид:код", вид регистрируется в tipViews. Два слоя: карточка вещи (в нее можно зайти мышью, щелчок закрепляет) и пояснение к характеристике поверх нее. | 116 |

## Берет из

[Вкладка «Герой»](../README.md), [Данные героя](../data/README.md), [Общее ядро](../../core/README.md)

## Нужна для

[Вкладка «Герой»](../README.md), [Раздел «Советы по сборке»](../features/advisor/README.md), [Вкладка «Что надеть лучше»](../features/best-item/README.md), [Вкладка «Какое особое свойство лучше»](../features/best-special/README.md), [Вкладка «Вещи с боссов»](../features/boss-items/README.md), [Раздел «Каталог вещей»](../features/catalog/README.md), [Раздел «Три класса рядом»](../features/class-compare/README.md), [Вкладки спутников](../features/companions/README.md), [Раздел «Вся одежда в таблице»](../features/gear-table/README.md), [Таблица «Как растет вещь»](../features/growth/README.md), [Первый экран героя](../features/hero-screen/README.md), [Карточка вещи героя](../features/item-card/README.md), [Раздел «Настройка вещи»](../features/item-props/README.md), [Раздел «Все доп. характеристики»](../features/secondary-list/README.md), [Вкладка «Сеты»](../features/sets/README.md), [Вкладка «Что выгоднее усилить»](../features/stat-worth/README.md), [Панель характеристик](../features/stats-panel/README.md), [Вкладка «Оружие 50 уровня»](../features/weapons/README.md), [Вкладка «Арена»](../../duel/README.md), [Панели бойцов](../../duel/features/fighters/README.md), [Мастерская](../../duel/features/workshop/README.md), [Окно вещи в 3D](../../item3d/README.md), [Раздел «Профессии»](../../planner/features/professions/README.md), [Раздел «Источники»](../../planner/features/sources/README.md)
<!-- index:end -->
