# Указатель файлов

Собирается командой `npm run docs` из первых комментариев файлов. Руками не правится.

## Папки

- [Числа баланса](../src/balance/README.md): `src/balance`
- [Вкладка «Герой»](../src/character/README.md): `src/character`
  - [Данные героя](../src/character/data/README.md): `src/character/data`
    - [Раздел «Вещи с боссов»](../src/character/features/boss-items/README.md): `src/character/features/boss-items`
    - [Раздел «Три класса рядом»](../src/character/features/class-compare/README.md): `src/character/features/class-compare`
    - [Раздел спутников](../src/character/features/companions/README.md): `src/character/features/companions`
    - [Раздел «Пять характеристик»](../src/character/features/five-stats/README.md): `src/character/features/five-stats`
    - [Раздел «Как растет вещь»](../src/character/features/growth/README.md): `src/character/features/growth`
    - [Первый экран героя](../src/character/features/hero-screen/README.md): `src/character/features/hero-screen`
    - [Карточка вещи героя](../src/character/features/item-card/README.md): `src/character/features/item-card`
    - [Раздел «Что нужно решить»](../src/character/features/open-questions/README.md): `src/character/features/open-questions`
    - [Раздел «Восстановление»](../src/character/features/regen/README.md): `src/character/features/regen`
    - [Раздел «Все доп. характеристики»](../src/character/features/secondary-list/README.md): `src/character/features/secondary-list`
    - [Раздел «Сеты»](../src/character/features/sets/README.md): `src/character/features/sets`
    - [Панель характеристик](../src/character/features/stats-panel/README.md): `src/character/features/stats-panel`
    - [Раздел «Оружие 50 уровня»](../src/character/features/weapons/README.md): `src/character/features/weapons`
  - [Расчет героя](../src/character/rules/README.md): `src/character/rules`
  - [Детали интерфейса героя](../src/character/ui/README.md): `src/character/ui`
- [Общее ядро](../src/core/README.md): `src/core`
- [Вкладка «Арена»](../src/duel/README.md): `src/duel`
  - [Расчет боя](../src/duel/engine/README.md): `src/duel/engine`
    - [Показ боя](../src/duel/features/arena/README.md): `src/duel/features/arena`
    - [Карта баланса](../src/duel/features/balance-map/README.md): `src/duel/features/balance-map`
    - [Панели бойцов](../src/duel/features/fighters/README.md): `src/duel/features/fighters`
    - [Правила боя словами](../src/duel/features/rulebook/README.md): `src/duel/features/rulebook`
    - [Проверка на тысячах боев](../src/duel/features/tests/README.md): `src/duel/features/tests`
    - [Мастерская](../src/duel/features/workshop/README.md): `src/duel/features/workshop`
- [Планировщик](../src/planner/README.md): `src/planner`
  - [Данные планировщика](../src/planner/data/README.md): `src/planner/data`
    - [Раздел «Решено»](../src/planner/features/decisions/README.md): `src/planner/features/decisions`
    - [Раздел «Персонаж»](../src/planner/features/gear/README.md): `src/planner/features/gear`
    - [Раздел «Качество»](../src/planner/features/hero/README.md): `src/planner/features/hero`
      - [3D-предмет первого экрана](../src/planner/features/hero/scene3d/README.md): `src/planner/features/hero/scene3d`
    - [Раздел «Профессии»](../src/planner/features/professions/README.md): `src/planner/features/professions`
    - [Раздел «Открытые вопросы»](../src/planner/features/questions/README.md): `src/planner/features/questions`
    - [Раздел «Путь 1-50»](../src/planner/features/road/README.md): `src/planner/features/road`
    - [Раздел «Симулятор лута»](../src/planner/features/simulator/README.md): `src/planner/features/simulator`
    - [Раздел «Источники»](../src/planner/features/sources/README.md): `src/planner/features/sources`
    - [Раздел «Возвышение»](../src/planner/features/upgrade/README.md): `src/planner/features/upgrade`
  - [Правила планировщика](../src/planner/rules/README.md): `src/planner/rules`
  - [Детали интерфейса планировщика](../src/planner/ui/README.md): `src/planner/ui`
- [3D-сцена героя](../src/stage3d/README.md): `src/stage3d`
- [Общие стили](../src/styles/README.md): `src/styles`

## Корень src

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [main.js](../src/main.js) | Точка входа. Порядок запуска важен: арене нужны правила, правилам нужен герой. | 13 |
| [styles.css](../src/styles.css) | Все стили по порядку. Порядок важен: при равной силе правил побеждает нижнее | 88 |

## Числа баланса

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [badge.css](../src/balance/badge.css) | Пометка «герой считается по твоим числам» | 11 |
| [badge.js](../src/balance/badge.js) | Плашка «числа изменены» на вкладке героя. | 15 |
| [fields.js](../src/balance/fields.js) | Список всех чисел игры, которые можно менять, и функция добавления нового. | 36 |
| [groups/base.js](../src/balance/groups/base.js) | Мастерская, вкладка «Общие». | 31 |
| [groups/bosses.js](../src/balance/groups/bosses.js) | Мастерская, вкладка «Вещи с боссов». | 57 |
| [groups/classes.js](../src/balance/groups/classes.js) | Мастерская, вкладка «Классы и расы». | 54 |
| [groups/effect.js](../src/balance/groups/effect.js) | Помощники для чисел внутри эффектов и бонусов. | 35 |
| [groups/secondary.js](../src/balance/groups/secondary.js) | Мастерская, вкладка «Доп. характеристики». | 34 |
| [groups/sets.js](../src/balance/groups/sets.js) | Мастерская, вкладка «Сеты». | 43 |
| [groups/skills.js](../src/balance/groups/skills.js) | Мастерская, вкладка «Умения». | 93 |
| [groups/slots.js](../src/balance/groups/slots.js) | Мастерская, вкладка «Что на вещах». | 49 |
| [groups/weapons.js](../src/balance/groups/weapons.js) | Мастерская, вкладка «Оружие»: скорость и числа фишек. Ключи вида w0v лежат в EFFECTS, src/character/data/game.js. | 66 |
| [overrides.js](../src/balance/overrides.js) | Правки игрока: хранение, применение к данным игры, возврат к исходным. | 71 |
| [register.js](../src/balance/register.js) | Сборка списка полей при запуске. | 30 |
| [share.js](../src/balance/share.js) | Правки текстом: скопировать и вставить обратно. | 27 |
| [start.js](../src/balance/start.js) | Запуск баланса: поля, сохраненные правки, пересчет героя. | 42 |

## Вкладка «Герой»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/character/actions.js) | Действия кнопок вкладки. Чтобы добавить кнопку: data-c="имя:значение" и строка в actions. | 105 |
| [render.js](../src/character/render.js) | Перерисовка вкладки: пересчет героя и вызов всех разделов. | 53 |
| [route.js](../src/character/route.js) | Показ вкладки по адресу #char. | 23 |
| [shell.js](../src/character/shell.js) | Каркас вкладки: порядок разделов на странице. | 31 |
| [start.js](../src/character/start.js) | Запуск вкладки «Герой». | 18 |
| [state.js](../src/character/state.js) | Выбор игрока на вкладке героя: класс, раса, уровень, качество и сборка. qs - качество отдельных слотов, by - сборка каждого класса (k вещи, wp оружие, co спутники). | 38 |
| [style.css](../src/character/style.css) | Вкладка «Герой»: показ вкладки и фон разделов | 38 |
| [totals.js](../src/character/totals.js) | Итоги героя по текущей сборке. Все экраны читают totals, пересчитывает его recalc(). | 12 |
| [view-state.js](../src/character/view-state.js) | Что сейчас на экране, но не сохраняется: выбранная строка характеристик и 3D-сцена. | 9 |

## Данные героя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [boss-items.js](../src/character/data/boss-items.js) | Вещи с боссов и набор из трех частей. Строка: [имя, босс, имморталка, входит ли в тройку]. | 67 |
| [classes.js](../src/character/data/classes.js) | Три класса: очки, цвета, облики и имена вещей. k - ручки баланса из мастерской, 100 значит «без изменений». | 87 |
| [companions.js](../src/character/data/companions.js) | Крылья, питомцы, скакуны и духи. Строка: [имя, иконка или рисунок, усиленная характеристика, особенность, цвет]. | 48 |
| [game.js](../src/character/data/game.js) | Общие числа игры и числа внутри эффектов. Их можно менять в мастерской на вкладке «Арена», список полей лежит в src/balance. | 79 |
| [icon-paths.js](../src/character/data/icon-paths.js) | Контуры иконок game-icons.net, CC BY 3.0. Поле 512x512, имя -> содержимое <svg>. Файл большой, но это только данные: новую иконку добавляют одной строкой. | 133 |
| [item-names.js](../src/character/data/item-names.js) | Слова для имен обычных вещей: «Героический меч», «Древние сапоги». | 36 |
| [quality.js](../src/character/data/quality.js) | Одиннадцать качеств: [имя, цвет]. Номер в списке и есть качество вещи. | 17 |
| [races.js](../src/character/data/races.js) | Расы: [имя, сдвиг стартовых очков, бонус каждому классу]. | 21 |
| [secondary.js](../src/character/data/secondary.js) | Доп. характеристики: бывают только на вещах. Строка: [имя, потолок на 50 уровне и Celestial, иконка, пояснение, прямая прибавка]. | 72 |
| [sets.js](../src/character/data/sets.js) | Сеты, по три на класс. Строка: [имя, «чего», облик, цвет, роль, бонусы]. Бонусы: сколько вещей -> [текст, числа]. | 122 |
| [slot-pools.js](../src/character/data/slot-pools.js) | Какие доп. характеристики живут в каждом слоте и в каком порядке открываются. sp, pn и df раскрываются по классу через CLASS_STATS. | 50 |
| [slots.js](../src/character/data/slots.js) | Слоты героя: [код, имя, вес в очках, тип, рисунок]. Типы: w оружие, o щит, a броня, c плащ и крылья, j бижутерия, x спутники. | 33 |
| [stats.js](../src/character/data/stats.js) | Пять основных характеристик: каждая отвечает только за одно. n - имя, g - «чего» (родительный падеж), i - иконка, c - цвет, one - что дает одно очко. | 48 |
| [weapons.js](../src/character/data/weapons.js) | Оружие 50 уровня, по пять видов на класс, и скорость ударов. Строка: [имя, цвет, фишка, что делает, кому подходит]. Метки {w0v} берутся из EFFECTS. | 122 |

## Раздел «Вещи с боссов»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/boss-items/style.css) | Вещи с боссов | 64 |
| [template.js](../src/character/features/boss-items/template.js) | Разметка раздела «Вещи с боссов». | 12 |
| [view.js](../src/character/features/boss-items/view.js) | Раздел «Вещи с боссов»: семь имморталок и набор из трех. | 27 |

## Раздел «Три класса рядом»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [bars.css](../src/character/features/class-compare/bars.css) | Грубая проверка баланса: полосы | 66 |
| [style.css](../src/character/features/class-compare/style.css) | Три класса рядом: карточки | 100 |
| [template.js](../src/character/features/class-compare/template.js) | Разметка раздела «Три класса рядом». | 16 |
| [view.js](../src/character/features/class-compare/view.js) | Раздел «Три класса рядом» и грубая проверка баланса. | 77 |

## Раздел спутников

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/companions/style.css) | Крылья, питомцы, скакуны и духи | 106 |
| [template.js](../src/character/features/companions/template.js) | Разметка раздела «Крылья, питомцы, скакуны, духи». | 12 |
| [view.js](../src/character/features/companions/view.js) | Раздел спутников: четыре семейства по пять видов. | 34 |

## Раздел «Пять характеристик»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/five-stats/style.css) | Пять характеристик | 104 |
| [template.js](../src/character/features/five-stats/template.js) | Разметка раздела «Пять характеристик». | 12 |
| [view.js](../src/character/features/five-stats/view.js) | Раздел «Пять характеристик»: сколько с уровня, сколько со шмота. | 34 |

## Раздел «Как растет вещь»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/growth/style.css) | Как растет вещь: таблица | 82 |
| [template.js](../src/character/features/growth/template.js) | Разметка раздела «Как растет вещь». | 18 |
| [view.js](../src/character/features/growth/view.js) | Раздел «Как растет вещь»: таблица одного слота по всем качествам. | 54 |

## Первый экран героя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [controls.css](../src/character/features/hero-screen/controls.css) | Первый экран: слоты вокруг героя, уровень и сборки | 119 |
| [slots.js](../src/character/features/hero-screen/slots.js) | Слоты вокруг героя. | 23 |
| [stage.js](../src/character/features/hero-screen/stage.js) | Связь экрана с 3D-сценой: загрузка, облик героя, миниатюры оружия и крыльев. | 87 |
| [style.css](../src/character/features/hero-screen/style.css) | Первый экран: сцена, сетка и имя героя | 140 |
| [template.js](../src/character/features/hero-screen/template.js) | Разметка первого экрана: класс, сцена с героем, слоты, ползунки. | 57 |
| [view.js](../src/character/features/hero-screen/view.js) | Первый экран: выбор класса и расы, уровень, качество, готовые сборки. | 69 |

## Карточка вещи героя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [durability.css](../src/character/features/item-card/durability.css) | Карточка вещи: прочность и собранный сет | 80 |
| [immortal.css](../src/character/features/item-card/immortal.css) | Карточка вещи: особенность имморталки или оружия | 38 |
| [progress.js](../src/character/features/item-card/progress.js) | Нижние блоки карточки: собранный сет, прочность и починка. | 35 |
| [style.css](../src/character/features/item-card/style.css) | Карточка выбранной вещи: шапка и числа | 115 |
| [variants.js](../src/character/features/item-card/variants.js) | Кнопки «какая вещь в слоте»: оружие, сет, босс, вид спутника. | 35 |
| [view.js](../src/character/features/item-card/view.js) | Карточка выбранной вещи слева от героя. | 69 |

## Раздел «Что нужно решить»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [questions.js](../src/character/features/open-questions/questions.js) | Вопросы, которые еще нужно решить: [вопрос, пояснение, мнение]. | 16 |
| [style.css](../src/character/features/open-questions/style.css) | Что нужно решить | 31 |
| [template.js](../src/character/features/open-questions/template.js) | Разметка раздела «Что нужно решить». | 13 |

## Раздел «Восстановление»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/regen/style.css) | Восстановление: график | 53 |
| [template.js](../src/character/features/regen/template.js) | Разметка раздела «Восстановление раз в 10 секунд». | 20 |
| [view.js](../src/character/features/regen/view.js) | Раздел «Восстановление»: график трех классов. | 48 |

## Раздел «Все доп. характеристики»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/secondary-list/style.css) | Все доп. характеристики | 107 |
| [template.js](../src/character/features/secondary-list/template.js) | Разметка раздела «Все доп. характеристики». | 12 |
| [view.js](../src/character/features/secondary-list/view.js) | Раздел «Все доп. характеристики»: потолок и слоты, где они живут. | 37 |

## Раздел «Сеты»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/sets/style.css) | Сеты | 90 |
| [template.js](../src/character/features/sets/template.js) | Разметка раздела «Сеты». | 12 |
| [view.js](../src/character/features/sets/view.js) | Раздел «Сеты»: облик, бонусы и кнопка «Надеть весь сет». | 25 |

## Панель характеристик

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [groups.css](../src/character/features/stats-panel/groups.css) | Доп. характеристики по группам | 89 |
| [info.js](../src/character/features/stats-panel/info.js) | Пояснение к характеристике: что делает и откуда набралась. | 66 |
| [style.css](../src/character/features/stats-panel/style.css) | Панель характеристик справа от героя | 120 |
| [view.js](../src/character/features/stats-panel/view.js) | Панель характеристик справа от героя. | 92 |

## Раздел «Оружие 50 уровня»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/character/features/weapons/style.css) | Оружие 50 уровня | 107 |
| [template.js](../src/character/features/weapons/template.js) | Разметка раздела «Оружие 50 уровня». | 12 |
| [view.js](../src/character/features/weapons/view.js) | Раздел «Оружие 50 уровня»: пять карточек оружия класса. | 26 |

## Расчет героя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [calc.js](../src/character/rules/calc.js) | Расчет героя: сумма вещей, сетов и расы, защита в процентах, урон в секунду. | 90 |
| [durability.js](../src/character/rules/durability.js) | Прочность: запас растет с уровнем и качеством, починка дорожает. | 9 |
| [effect-texts.js](../src/character/rules/effect-texts.js) | Тексты эффектов: подставляет числа из EFFECTS в метки вида {w0v} и обновляет числа в элементах страницы с data-r. | 38 |
| [item.js](../src/character/rules/item.js) | Сборка одной вещи: база, очки, доп. характеристики, имя, сет или имморталка. | 108 |
| [points.js](../src/character/rules/points.js) | Очки характеристик: сколько их на уровне и как они делятся. | 26 |
| [quality.js](../src/character/rules/quality.js) | Что дает качество: множитель силы, число и размер доп. характеристик. | 17 |

## Детали интерфейса героя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [bonus-list.css](../src/character/ui/bonus-list.css) | Список бонусов сета | 39 |
| [bonus-list.js](../src/character/ui/bonus-list.js) | Список бонусов сета: набранные пороги подсвечены. | 8 |
| [choice-buttons.css](../src/character/ui/choice-buttons.css) | Кнопки выбора: раса, вид вещи, слот | 93 |
| [class-cards.css](../src/character/ui/class-cards.css) | Выбор класса: три портрета | 65 |
| [hero-look.js](../src/character/ui/hero-look.js) | Как одет герой: облик, плащ и цвет по надетым вещам. | 37 |
| [icon.js](../src/character/ui/icon.js) | Векторная иконка по имени из data/icon-paths.js. | 7 |
| [item-image.js](../src/character/ui/item-image.js) | Рисунки слотов и вещей. | 19 |
| [panel.css](../src/character/ui/panel.css) | Темная панель с золотой каймой и ромбами | 41 |
| [quality-gem.js](../src/character/ui/quality-gem.js) | Камень качества: чем выше качество, тем больше граней. | 27 |
| [quality-row.css](../src/character/ui/quality-row.css) | Ряд из одиннадцати камней качества | 37 |
| [slot.css](../src/character/ui/slot.css) | Ячейка вещи героя | 77 |

## Общее ядро

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [dom.js](../src/core/dom.js) | Короткий доступ к элементам страницы. | 18 |
| [math.js](../src/core/math.js) | Мелкая математика, общая для всех разделов. | 10 |
| [motion.js](../src/core/motion.js) | Системная настройка «меньше движения». | 6 |
| [runes.js](../src/core/runes.js) | Десять рун, контуры в поле 5 x 10. | 16 |
| [storage.js](../src/core/storage.js) | Память браузера: чтение и запись JSON без падений. | 20 |
| [text.js](../src/core/text.js) | Числа и слова по-русски. | 21 |
| [three.js](../src/core/three.js) | Загрузка Three.js r152 с CDN. | 14 |

## Вкладка «Арена»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [data/companions.js](../src/duel/data/companions.js) | Что у бойцов по умолчанию: спутники класса и оружие, которое один на один не помогает. | 12 |
| [route.js](../src/duel/route.js) | Показ вкладки по адресу #duel. | 29 |
| [rules/fighter.js](../src/duel/rules/fighter.js) | Из настроек арены в бойца для симулятора. | 32 |
| [shell.js](../src/duel/shell.js) | Каркас вкладки: порядок разделов. | 19 |
| [start.js](../src/duel/start.js) | Запуск вкладки «Арена». | 41 |
| [state.js](../src/duel/state.js) | Настройки арены, которые хранятся в браузере. | 29 |
| [style.css](../src/duel/style.css) | Вкладка «Арена»: показ вкладки и сетка | 76 |
| [ui/look.js](../src/duel/ui/look.js) | Имя, цвета и облик бойца. | 48 |
| [ui/toggle.css](../src/duel/ui/toggle.css) | Переключатель «да / нет» | 54 |

## Расчет боя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [ai/archer.js](../src/duel/engine/ai/archer.js) | Как дерется лучник: держит дистанцию, целится, стреляет. | 65 |
| [ai/index.js](../src/duel/engine/ai/index.js) | Выбор действия бойца. | 25 |
| [ai/mage.js](../src/duel/engine/ai/mage.js) | Как дерется маг: волна и телепорт вблизи, метеорит и шары издалека. | 78 |
| [ai/warrior.js](../src/duel/engine/ai/warrior.js) | Как дерется воин: защита, рывок, мощный удар, обычный удар. | 59 |
| [battle-log.js](../src/duel/engine/battle-log.js) | Журнал боя и простые вопросы: кто враг, какая дистанция. | 16 |
| [control.js](../src/duel/engine/control.js) | Контроль: оглушение, заморозка, замедление. | 22 |
| [fight.js](../src/duel/engine/fight.js) | Бой целиком и тысячи боев подряд. Здесь нет экрана, только расчет. | 70 |
| [fighter.js](../src/duel/engine/fighter.js) | Боец для симулятора: из расчета героя берется только то, что нужно в бою. | 70 |
| [health.js](../src/duel/engine/health.js) | Здоровье: лечение и потеря. | 43 |
| [on-hit.js](../src/duel/engine/on-hit.js) | Эффекты после попадания. | 38 |
| [random.js](../src/duel/engine/random.js) | Случайные числа боя. | 12 |
| [resources.js](../src/duel/engine/resources.js) | Мана, перезарядка, скорость атаки и бег. | 50 |
| [skills.js](../src/duel/engine/skills.js) | Черновые умения классов. Строка начинается с имени, дальше числа: что значит каждое, написано рядом. Меняются в мастерской. | 29 |
| [step.js](../src/duel/engine/step.js) | Один шаг боя для обоих бойцов. | 84 |
| [strike.js](../src/duel/engine/strike.js) | Один удар: попадание, парирование, крит, защита, блок. | 74 |

## Показ боя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [arena-state.js](../src/duel/features/arena/arena-state.js) | Состояние показа боя. | 29 |
| [camera.js](../src/duel/features/arena/camera.js) | Камера арены. | 34 |
| [canvas.js](../src/duel/features/arena/canvas.js) | Холст арены: перо, размер, перевод метров в пиксели. | 36 |
| [draw-effects.js](../src/duel/features/arena/draw-effects.js) | Вспышки: попадание, ледяная волна, рывок. | 57 |
| [draw-frame.js](../src/duel/features/arena/draw-frame.js) | Один кадр боя: порядок слоев. | 83 |
| [draw-hero.js](../src/duel/features/arena/draw-hero.js) | Герой на арене: тело, взмах крыльев, наклон при ударе. | 46 |
| [draw-numbers.js](../src/duel/features/arena/draw-numbers.js) | Всплывающие числа. | 27 |
| [draw-room.js](../src/duel/features/arena/draw-room.js) | Зал арены. | 42 |
| [draw-shots.js](../src/duel/features/arena/draw-shots.js) | Дуга меча и все, что летит. | 92 |
| [draw-status.js](../src/duel/features/arena/draw-status.js) | Знаки на герое: тень, лед, оглушение, щит, чтение умения. | 92 |
| [draw-still.js](../src/duel/features/arena/draw-still.js) | Арена до боя. | 38 |
| [fight-events.js](../src/duel/features/arena/fight-events.js) | Журнал боя -> числа и вспышки на экране. | 53 |
| [hud.css](../src/duel/features/arena/hud.css) | Полосы здоровья и маны над ареной | 139 |
| [hud.js](../src/duel/features/arena/hud.js) | Полоски здоровья, маны и время боя. | 39 |
| [photo-stage.js](../src/duel/features/arena/photo-stage.js) | Снимки героев и зала из скрытой 3D-сцены. | 89 |
| [playback.js](../src/duel/features/arena/playback.js) | Показ боя: старт, пауза, итог. | 120 |
| [style.css](../src/duel/features/arena/style.css) | Арена: холст, надписи и кнопки боя | 136 |
| [template.js](../src/duel/features/arena/template.js) | Разметка арены: бойцы по бокам, холст и кнопки боя. | 39 |

## Карта баланса

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [run.js](../src/duel/features/balance-map/run.js) | Расчет карты: каждый класс против каждого на шести ступенях игры. | 84 |
| [style.css](../src/duel/features/balance-map/style.css) | Карта баланса | 86 |
| [template.js](../src/duel/features/balance-map/template.js) | Разметка раздела «Карта баланса». | 17 |
| [view.js](../src/duel/features/balance-map/view.js) | Таблица карты баланса и вывод под ней. | 70 |

## Панели бойцов

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [events.js](../src/duel/features/fighters/events.js) | Настройка бойцов: кнопки data-d="боец:поле:значение" и ползунки уровня. | 84 |
| [panel-parts.js](../src/duel/features/fighters/panel-parts.js) | Части панели бойца: класс, раса, вещи, оружие, характеристики. | 94 |
| [style.css](../src/duel/features/fighters/style.css) | Панели бойцов | 105 |
| [view.js](../src/duel/features/fighters/view.js) | Панели двух бойцов по бокам арены и общие настройки под ней. | 57 |

## Правила боя словами

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [template.js](../src/duel/features/rulebook/template.js) | Разметка раздела «По каким правилам дерутся». | 11 |
| [view.js](../src/duel/features/rulebook/view.js) | Правила боя словами. | 36 |

## Проверка на тысячах боев

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [events.js](../src/duel/features/tests/events.js) | Кнопки тестов и журнала. | 28 |
| [log.css](../src/duel/features/tests/log.css) | Журнал проверок | 64 |
| [log.js](../src/duel/features/tests/log.js) | Журнал тестов: последние 12 запусков, к каждому можно вернуться. | 54 |
| [run.js](../src/duel/features/tests/run.js) | Запуск тысячи боев. Считается пачками, чтобы страница не замирала. | 85 |
| [schedule.js](../src/duel/features/tests/schedule.js) | Тесты запускаются не сразу, а когда человек перестал менять настройки. | 16 |
| [style.css](../src/duel/features/tests/style.css) | Проверка на тысячах боев: доли побед и урона | 119 |
| [template.js](../src/duel/features/tests/template.js) | Разметка раздела «Тысяча боев подряд». | 15 |
| [view.js](../src/duel/features/tests/view.js) | Итог тысячи боев: кто сильнее и из чего сложился последний бой. | 84 |

## Мастерская

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [edit.js](../src/duel/features/workshop/edit.js) | Правка чисел: что пересчитать после изменения. | 56 |
| [events-fields.js](../src/duel/features/workshop/events-fields.js) | События строк с числами: кнопки минус и плюс, удержание, ввод, возврат. | 55 |
| [events-share.js](../src/duel/features/workshop/events-share.js) | Скопировать числа текстом и вставить обратно. | 50 |
| [events.js](../src/duel/features/workshop/events.js) | События мастерской: вкладки, поиск, запуск тестов, сброс. | 76 |
| [field-row.css](../src/duel/features/workshop/field-row.css) | Мастерская: строка с числом | 136 |
| [field-row.js](../src/duel/features/workshop/field-row.js) | Строка мастерской: имя, число, кнопки. | 44 |
| [result-bar.css](../src/duel/features/workshop/result-bar.css) | Мастерская: липкая полоса с итогом | 95 |
| [style.css](../src/duel/features/workshop/style.css) | Мастерская: поиск, вкладки и карточки | 122 |
| [tabs.js](../src/duel/features/workshop/tabs.js) | Вкладки мастерской и пояснения к ним. Поля вкладок лежат в src/balance/groups. | 23 |
| [template.js](../src/duel/features/workshop/template.js) | Разметка мастерской. | 34 |
| [view.js](../src/duel/features/workshop/view.js) | Мастерская: поиск, вкладки, карточки с числами. | 49 |

## Планировщик

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [events.js](../src/planner/events.js) | Общий обработчик кнопок. Кнопка записывается как data-имя="значение", а само действие лежит в actions.js своего раздела. | 62 |
| [log.js](../src/planner/log.js) | Журнал симулятора: последние шесть строк. | 10 |
| [render.js](../src/planner/render.js) | Перерисовка всех разделов. | 31 |
| [shell.js](../src/planner/shell.js) | Каркас: порядок разделов. | 28 |
| [start.js](../src/planner/start.js) | Запуск планировщика. | 98 |
| [starter-items.js](../src/planner/starter-items.js) | Вещи для первого запуска и примеры для новых слотов. | 58 |
| [state.js](../src/planner/state.js) | Состояние планировщика и его сохранение в браузере. | 67 |

## Данные планировщика

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [branches.js](../src/planner/data/branches.js) | Ветки ремесел: имена, иконки, бонусы рангов. | 45 |
| [craft-costs.js](../src/planner/data/craft-costs.js) | Цены и условия по редкостям. Номер в списке - качество от 0 до 10. | 18 |
| [decisions.js](../src/planner/data/decisions.js) | Что уже решено: [иконка, заголовок, пояснение]. | 68 |
| [hero-layers.js](../src/planner/data/hero-layers.js) | Места слоев героя и точки хвата оружия. Файл пишет tools/art/layout.mjs, руками не править. | 48 |
| [item-names.js](../src/planner/data/item-names.js) | Слова для имен вещей: «Героический меч павшего короля». | 43 |
| [items.js](../src/planner/data/items.js) | Виды вещей. Новые добавляются только в конец: сохранения помнят номер вида. | 134 |
| [names.js](../src/planner/data/names.js) | Варианты названий ресурса и самого улучшения. | 18 |
| [professions.js](../src/planner/data/professions.js) | Профессии и цена капа в очках. | 20 |
| [props.js](../src/planner/data/props.js) | Свойства вещей и сколько их бывает. | 48 |
| [quality.js](../src/planner/data/quality.js) | Одиннадцать качеств: имя, русское слово, цвет, пояснение. | 17 |
| [questions.js](../src/planner/data/questions.js) | Открытые вопросы. live - ответ сразу меняет правила на странице, d - ответ по умолчанию. id менять нельзя: по нему ответы лежат в сохранении, а правила спрашивают answer(id). | 92 |
| [resources.js](../src/planner/data/resources.js) | Ресурсы: [код, имя, иконка]. | 13 |
| [slot-info.js](../src/planner/data/slot-info.js) | Справка о слотах: сколько вещей уже есть в Classic Idle и как слот устроен. | 48 |
| [slots.js](../src/planner/data/slots.js) | Слоты героя: порядок, имена, рисунки пустых мест. | 86 |
| [sources.js](../src/planner/data/sources.js) | Шесть источников вещей и уровни сюжетных наград. s - коротко, i - иконка, go - надпись на кнопке, lv - какие уровни, t - пояснение. | 63 |
| [tools-and-materials.js](../src/planner/data/tools-and-materials.js) | Инструменты профессий и материалы вещей из Classic Idle. | 28 |

## Раздел «Решено»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [style.css](../src/planner/features/decisions/style.css) | Решено: знамена на стене | 84 |
| [template.js](../src/planner/features/decisions/template.js) | Разметка раздела «Что уже решено». | 11 |
| [view.js](../src/planner/features/decisions/view.js) | Раздел «Что уже решено». Сами решения лежат в data/decisions.js. | 20 |

## Раздел «Персонаж»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/gear/actions.js) | Кнопки раздела «Персонаж и слоты». | 30 |
| [doll.css](../src/planner/features/gear/doll.css) | Персонаж: слоты вокруг фигуры | 140 |
| [slot-info.js](../src/planner/features/gear/slot-info.js) | Справка о выбранном слоте. | 58 |
| [style.css](../src/planner/features/gear/style.css) | Персонаж: фон раздела и пояснение к слоту | 77 |
| [template.js](../src/planner/features/gear/template.js) | Разметка раздела «Персонаж и слоты». | 47 |
| [tools.css](../src/planner/features/gear/tools.css) | Персонаж: инструменты и материалы | 88 |
| [view.js](../src/planner/features/gear/view.js) | Раздел «Персонаж и слоты»: 57 слотов вокруг героя. | 67 |

## Раздел «Качество»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/hero/actions.js) | Кнопки первого экрана. | 14 |
| [art-items.js](../src/planner/features/hero/art-items.js) | Меч, щит и амулет в SVG. Детали добавляются с качеством q. | 115 |
| [art.js](../src/planner/features/hero/art.js) | Рисованный предмет: виден, пока 3D не загрузилось или недоступно. | 69 |
| [backdrop.js](../src/planner/features/hero/backdrop.js) | Рисованный фон первого экрана. | 39 |
| [item-scene.js](../src/planner/features/hero/item-scene.js) | Загрузка 3D-сцены первого экрана. Сама сцена лежит в scene3d/. | 27 |
| [ladder.css](../src/planner/features/hero/ladder.css) | Лестница качеств: гнезда в каменной плите | 65 |
| [style.css](../src/planner/features/hero/style.css) | Первый экран: фон, предмет и имя качества | 154 |
| [template.js](../src/planner/features/hero/template.js) | Разметка первого экрана. | 32 |
| [view.js](../src/planner/features/hero/view.js) | Первый экран: предмет выбранного качества и лестница камней. | 42 |

## 3D-предмет первого экрана

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [backdrop/shader.js](../src/planner/features/hero/scene3d/backdrop/shader.js) | Шейдеры фона. | 140 |
| [backdrop/view.js](../src/planner/features/hero/scene3d/backdrop/view.js) | Фон: небо, луна, горы, туман, замок. | 34 |
| [create.js](../src/planner/features/hero/scene3d/create.js) | 3D-сцена первого экрана: запуск. | 60 |
| [dust/shader.js](../src/planner/features/hero/scene3d/dust/shader.js) | Шейдеры искр. | 40 |
| [dust/view.js](../src/planner/features/hero/scene3d/dust/view.js) | Искры вокруг предмета. | 32 |
| [environment.js](../src/planner/features/hero/scene3d/environment.js) | Окружение: что отражается в металле. | 34 |
| [frame.js](../src/planner/features/hero/scene3d/frame.js) | Кадр: размер, движение, отрисовка. | 102 |
| [input.js](../src/planner/features/hero/scene3d/input.js) | Мышь, перетаскивание, размер окна. | 33 |
| [items/amulet.js](../src/planner/features/hero/scene3d/items/amulet.js) | Амулет. | 127 |
| [items/shield-shape.js](../src/planner/features/hero/scene3d/items/shield-shape.js) | Форма щита: контур и выпуклая поверхность. | 74 |
| [items/shield.js](../src/planner/features/hero/scene3d/items/shield.js) | Щит. | 136 |
| [items/sword.js](../src/planner/features/hero/scene3d/items/sword.js) | Меч. | 127 |
| [kit/blade.js](../src/planner/features/hero/scene3d/kit/blade.js) | Форма клинка. | 63 |
| [kit/geometry.js](../src/planner/features/hero/scene3d/kit/geometry.js) | Построение форм: контуры, выдавливание, граненый камень. | 70 |
| [kit/helpers.js](../src/planner/features/hero/scene3d/kit/helpers.js) | Мелочи three.js: вектор, цвет, очистка памяти. | 20 |
| [kit/mesh.js](../src/planner/features/hero/scene3d/kit/mesh.js) | Детали предмета и свечение. | 46 |
| [kit/rune-textures.js](../src/planner/features/hero/scene3d/kit/rune-textures.js) | Руны: столбик и круг. | 68 |
| [kit/textures.js](../src/planner/features/hero/scene3d/kit/textures.js) | Текстуры рисуются на холсте при запуске. | 61 |
| [materials.js](../src/planner/features/hero/scene3d/materials.js) | Материалы предмета по качествам. | 54 |
| [show-item.js](../src/planner/features/hero/scene3d/show-item.js) | Показ предмета: материалы, свет, круги и осколки вокруг. | 95 |
| [view.js](../src/planner/features/hero/scene3d/view.js) | Все поля сцены. Объект view передается первым параметром в функции сцены. | 62 |

## Раздел «Профессии»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/professions/actions.js) | Кнопки раздела «Колесо профессий». | 55 |
| [branches.css](../src/planner/features/professions/branches.css) | Профессии: ветки ремесла | 92 |
| [branches.js](../src/planner/features/professions/branches.js) | Ветки ремесла в карточке: ранги, бонусы, открытые редкости. | 59 |
| [card.css](../src/planner/features/professions/card.css) | Профессии: карточка выбранной профессии | 47 |
| [card.js](../src/planner/features/professions/card.js) | Карточка профессии: уровень, кап, возврат очков. | 52 |
| [craft.css](../src/planner/features/professions/craft.css) | Профессии: класс вещи, редкость крафта и умения | 99 |
| [glyphs.js](../src/planner/features/professions/glyphs.js) | Иконки профессий буквами шрифта. | 19 |
| [odds.css](../src/planner/features/professions/odds.css) | Профессии: полосы шансов | 61 |
| [presets.js](../src/planner/features/professions/presets.js) | Готовые наборы профессий. | 29 |
| [style.css](../src/planner/features/professions/style.css) | Профессии: колесо, бюджет очков и список на телефоне | 125 |
| [template.js](../src/planner/features/professions/template.js) | Разметка раздела «Колесо профессий». | 29 |
| [view.js](../src/planner/features/professions/view.js) | Раздел «Колесо профессий»: очки, бюджет, кнопки. | 57 |
| [wheel-disk.js](../src/planner/features/professions/wheel-disk.js) | Неподвижный диск колеса: металл, руны, кольца. | 43 |
| [wheel.js](../src/planner/features/professions/wheel.js) | Колесо: лучи, ступени капа, середина. | 88 |

## Раздел «Открытые вопросы»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/questions/actions.js) | Выбор ответа. | 11 |
| [book.css](../src/planner/features/questions/book.css) | Открытые вопросы: переплет и страницы книги | 48 |
| [events.js](../src/planner/features/questions/events.js) | Копирование ответов. | 17 |
| [style.css](../src/planner/features/questions/style.css) | Открытые вопросы: вопрос, ответы и итог | 118 |
| [template.js](../src/planner/features/questions/template.js) | Разметка раздела «Что еще нужно решить». | 20 |
| [view.js](../src/planner/features/questions/view.js) | Раздел «Открытые вопросы». Сами вопросы лежат в data/questions.js. | 20 |

## Раздел «Путь 1-50»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [events.js](../src/planner/features/road/events.js) | Ползунок уровня и нажатие на карту. | 29 |
| [map/background.js](../src/planner/features/road/map/background.js) | Неподвижный слой карты: земля и вода. | 75 |
| [map/mountain.js](../src/planner/features/road/map/mountain.js) | Рисунок горы: снежная, вулкан, скала. | 31 |
| [map/route.js](../src/planner/features/road/map/route.js) | Подвижный слой карты: дорога, точки дропа, флаги, метка героя. | 70 |
| [map/scenery.js](../src/planner/features/road/map/scenery.js) | Расстановка деревьев, гор и домов вдоль дороги. | 76 |
| [map/sprites.js](../src/planner/features/road/map/sprites.js) | Рисунки для карты: деревья, дом, пирамида, замок. | 29 |
| [map/view.js](../src/planner/features/road/map/view.js) | Карта уровней: сборка слоев. | 38 |
| [power.css](../src/planner/features/road/power.css) | Путь 1-50: полосы силы вещей | 80 |
| [style.css](../src/planner/features/road/style.css) | Путь 1-50: лист пергамента и карта | 80 |
| [template.js](../src/planner/features/road/template.js) | Разметка раздела «Путь от 1 до 50 уровня». | 25 |
| [view.js](../src/planner/features/road/view.js) | Раздел «Путь 1-50»: карта, ползунок и сила вещей по источникам. | 75 |

## Раздел «Симулятор лута»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/simulator/actions.js) | Кнопки симулятора. | 54 |
| [bag.css](../src/planner/features/simulator/bag.css) | Сумка, журнал и кнопки «продать все» | 57 |
| [bag.js](../src/planner/features/simulator/bag.js) | Сумка, ресурсы и надетые вещи. | 45 |
| [chances.js](../src/planner/features/simulator/chances.js) | Цена крафта или шансы дропа. | 51 |
| [events.js](../src/planner/features/simulator/events.js) | Ползунки симулятора, «Надеть лучшее» и «Начать заново». | 44 |
| [item-card.css](../src/planner/features/simulator/item-card.css) | Карточка выбранной вещи | 69 |
| [item-card.js](../src/planner/features/simulator/item-card.js) | Карточка выбранной вещи. | 44 |
| [loot.js](../src/planner/features/simulator/loot.js) | Добыча: что дает каждый источник и серия попыток. | 114 |
| [options.js](../src/planner/features/simulator/options.js) | Настройки добычи: крафт, уровень героя, пояснение к эндгейму. | 65 |
| [sell-salvage.js](../src/planner/features/simulator/sell-salvage.js) | Разбор и продажа вещей из сумки. | 24 |
| [style.css](../src/planner/features/simulator/style.css) | Симулятор: источники и настройки | 107 |
| [template.js](../src/planner/features/simulator/template.js) | Разметка раздела «Симулятор лута». | 56 |
| [view.js](../src/planner/features/simulator/view.js) | Раздел «Симулятор лута»: порядок отрисовки. | 53 |
| [worn.css](../src/planner/features/simulator/worn.css) | Симулятор: надетые вещи и сила героя | 55 |

## Раздел «Источники»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/sources/actions.js) | Кнопки раздела «Источники». | 15 |
| [cells.css](../src/planner/features/sources/cells.css) | Источники: ячейки качества в строке | 55 |
| [details.css](../src/planner/features/sources/details.css) | Источники: пояснение к выбранному источнику | 31 |
| [style.css](../src/planner/features/sources/style.css) | Источники: строки таблицы «откуда какое качество» | 96 |
| [template.js](../src/planner/features/sources/template.js) | Разметка раздела «Где какое качество падает». | 14 |
| [view.js](../src/planner/features/sources/view.js) | Раздел «Источники»: таблица качеств. | 35 |

## Раздел «Возвышение»

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](../src/planner/features/upgrade/actions.js) | Кнопки мастера: выбор, оплата, выдача для пробы. | 70 |
| [comparison.css](../src/planner/features/upgrade/comparison.css) | Возвышение: было, стало и что изменилось | 82 |
| [comparison.js](../src/planner/features/upgrade/comparison.js) | Какой станет вещь после улучшения. | 43 |
| [master-svg.js](../src/planner/features/upgrade/master-svg.js) | Рисунок мастера у алтаря. | 72 |
| [master.css](../src/planner/features/upgrade/master.css) | Возвышение: мастер, вещь в руках и реплика | 59 |
| [price.js](../src/planner/features/upgrade/price.js) | Цена улучшения. | 35 |
| [style.css](../src/planner/features/upgrade/style.css) | Возвышение: выбор вещи, лестница и цена | 100 |
| [template.js](../src/planner/features/upgrade/template.js) | Разметка раздела «Мастер возвышения». | 32 |
| [view.js](../src/planner/features/upgrade/view.js) | Раздел «Мастер возвышения»: выбор вещи и цели. | 73 |

## Правила планировщика

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [branches.js](../src/planner/rules/branches.js) | Ранги веток ремесла: опыт, лимит, бонус. | 64 |
| [craft.js](../src/planner/rules/craft.js) | Крафт: какие редкости открыты и сколько стоят. | 39 |
| [drop.js](../src/planner/rules/drop.js) | Дроп: шансы качеств и случайный выбор. | 26 |
| [equip.js](../src/planner/rules/equip.js) | Куда наденется вещь, что при этом снимется, что надето. | 53 |
| [make-item.js](../src/planner/rules/make-item.js) | Новая вещь: вид, имя, разброс силы, свойства. | 41 |
| [names.js](../src/planner/rules/names.js) | Выбранные названия ресурса и улучшения. | 21 |
| [power.js](../src/planner/rules/power.js) | Сила вещи: уровень, качество, источник. | 33 |
| [professions.js](../src/planner/rules/professions.js) | Очки профессий и кап. | 23 |
| [props.js](../src/planner/rules/props.js) | Какие свойства у вещи и насколько они велики. | 14 |
| [trade.js](../src/planner/rules/trade.js) | Разбор на ресурсы и продажа торговцу. | 31 |
| [upgrade.js](../src/planner/rules/upgrade.js) | Улучшение у мастера: шаг качества и цена. | 54 |

## Детали интерфейса планировщика

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [color.js](../src/planner/ui/color.js) | Смешивание цветов. | 18 |
| [hero-figure/hall.css](../src/planner/ui/hero-figure/hall.css) | Зал за спиной героя: свет цвета лучшей вещи, искры | 128 |
| [hero-figure/held.js](../src/planner/ui/hero-figure/held.js) | Оружие и щит в руках героя: поворот, размер, место на холсте 768x1152. | 51 |
| [hero-figure/style.css](../src/planner/ui/hero-figure/style.css) | Фигура героя в надетых вещах: зал, слои, спутники | 68 |
| [hero-figure/view.js](../src/planner/ui/hero-figure/view.js) | Герой в надетой экипировке: слои брони, оружие в руках и зал за спиной. | 45 |
| [icon.js](../src/planner/ui/icon.js) | Иконка вида вещи и ячейка с рамкой по качеству. | 18 |
| [materials/apply.js](../src/planner/ui/materials/apply.js) | Фоны разделов. Рисуются в браузере, картинок для них нет. | 16 |
| [materials/noise.js](../src/planner/ui/materials/noise.js) | Шум для фонов: одинаковый при каждом запуске. | 38 |
| [materials/tiles.js](../src/planner/ui/materials/tiles.js) | Плитки фонов: кладка, плита, доски, пергамент, ткань. | 92 |
| [pick.css](../src/planner/ui/pick.css) | Ряд маленьких кнопок с иконками | 22 |
| [quality-gem.js](../src/planner/ui/quality-gem.js) | Камень качества. | 34 |
| [resources.css](../src/planner/ui/resources.css) | Счетчики материалов и золота | 44 |
| [slot.css](../src/planner/ui/slot.css) | Ячейка вещи: рамка по качеству, блик и вспышка новой вещи | 147 |

## 3D-сцена героя

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [create.js](../src/stage3d/create.js) | Сцена персонажа: запуск. Сцен две: на странице персонажа и для снимков арены. | 77 |
| [hall/air.js](../src/stage3d/hall/air.js) | Туман у пола и искры в воздухе. | 42 |
| [hall/banners.js](../src/stage3d/hall/banners.js) | Знамена. | 101 |
| [hall/braziers.js](../src/stage3d/hall/braziers.js) | Жаровни. | 64 |
| [hall/columns.js](../src/stage3d/hall/columns.js) | Колонны и арки. | 100 |
| [hall/environment.js](../src/stage3d/hall/environment.js) | Окружение: что отражается в металле. | 33 |
| [hall/floor.js](../src/stage3d/hall/floor.js) | Помост, рунный круг, пол. | 74 |
| [hall/index.js](../src/stage3d/hall/index.js) | Зал: порядок сборки. | 23 |
| [hall/lights.js](../src/stage3d/hall/lights.js) | Свет. | 26 |
| [hall/materials.js](../src/stage3d/hall/materials.js) | Камень и отделка зала. | 15 |
| [hall/rays.js](../src/stage3d/hall/rays.js) | Лучи света. | 51 |
| [hall/tinted.js](../src/stage3d/hall/tinted.js) | Окраска в цвет класса. | 10 |
| [hall/window-textures.js](../src/stage3d/hall/window-textures.js) | Рисунки стекол. | 93 |
| [hall/windows.js](../src/stage3d/hall/windows.js) | Витраж и узкие окна. | 55 |
| [hero/cloak.js](../src/stage3d/hero/cloak.js) | Плащ. | 34 |
| [hero/companions.js](../src/stage3d/hero/companions.js) | Питомец, скакун, дух. | 80 |
| [hero/figure.js](../src/stage3d/hero/figure.js) | Герой: тело, кисть поверх оружия, проявление. | 57 |
| [hero/fist-points.js](../src/stage3d/hero/fist-points.js) | Где у обликов кисти рук: туда вставляется оружие. | 50 |
| [hero/hold-weapon.js](../src/stage3d/hero/hold-weapon.js) | Оружие и щит в руках. | 36 |
| [hero/load-look.js](../src/stage3d/hero/load-look.js) | Загрузка картинок облика из папки c. | 35 |
| [hero/planes.js](../src/stage3d/hero/planes.js) | Общие пластины: из них выдавливаются герой и спутники. | 9 |
| [hero/relief-shader.js](../src/stage3d/hero/relief-shader.js) | Вставки в шейдер рельефа. | 36 |
| [hero/relief.js](../src/stage3d/hero/relief.js) | Материал-рельеф: картинка с глубиной. | 44 |
| [kit/blade.js](../src/stage3d/kit/blade.js) | Форма клинка. | 55 |
| [kit/canvas-texture.js](../src/stage3d/kit/canvas-texture.js) | Текстуры, нарисованные на холсте. | 49 |
| [kit/dispose.js](../src/stage3d/kit/dispose.js) | Очистка памяти и слои. | 25 |
| [kit/feather.js](../src/stage3d/kit/feather.js) | Перо и листок. | 53 |
| [kit/flame.js](../src/stage3d/kit/flame.js) | Пламя. | 47 |
| [kit/glow.js](../src/stage3d/kit/glow.js) | Мягкое свечение. | 25 |
| [kit/materials.js](../src/stage3d/kit/materials.js) | Материалы: металл, свечение, кристалл. | 38 |
| [kit/math.js](../src/stage3d/kit/math.js) | Короткие помощники: вектор, цвет, случайное число. | 13 |
| [kit/motes.js](../src/stage3d/kit/motes.js) | Частицы: искры, снег, пыльца. | 72 |
| [kit/rune-textures.js](../src/stage3d/kit/rune-textures.js) | Руны: столбик и круг. | 67 |
| [kit/shapes.js](../src/stage3d/kit/shapes.js) | Простые формы: контур, выдавливание, линия, тело вращения. | 56 |
| [kit/shard.js](../src/stage3d/kit/shard.js) | Осколок кристалла. | 29 |
| [kit/textures.js](../src/stage3d/kit/textures.js) | Общие текстуры: рисуются один раз при загрузке. | 97 |
| [kit/three.js](../src/stage3d/kit/three.js) | Библиотека three.js r152. Файлы сцены подключаются после ее загрузки. | 5 |
| [kit/tube.js](../src/stage3d/kit/tube.js) | Трубка с переменным радиусом. | 37 |
| [paint.js](../src/stage3d/paint.js) | Цвет класса и яркость по качеству. | 27 |
| [photo/arena.js](../src/stage3d/photo/arena.js) | Снимки для арены: герой без фона и пустой зал. | 119 |
| [photo/film.js](../src/stage3d/photo/film.js) | Съемка сцены на обычный холст. | 55 |
| [photo/thumbs.js](../src/stage3d/photo/thumbs.js) | Миниатюры оружия и крыльев. | 97 |
| [render/bloom.js](../src/stage3d/render/bloom.js) | Свечение и сборка кадра. | 39 |
| [render/burst.js](../src/stage3d/render/burst.js) | Вспышка при смене. | 69 |
| [render/frame.js](../src/stage3d/render/frame.js) | Кадр: движение и слои. | 80 |
| [render/input.js](../src/stage3d/render/input.js) | Мышь и перетаскивание. | 49 |
| [render/loop.js](../src/stage3d/render/loop.js) | Цикл анимации: работает, только пока сцена видна. | 38 |
| [render/post.js](../src/stage3d/render/post.js) | Холсты и материалы для обработки кадра. | 60 |
| [render/shaders.js](../src/stage3d/render/shaders.js) | Шейдеры свечения и сборки кадра. | 73 |
| [render/size.js](../src/stage3d/render/size.js) | Размер холста и место героя. | 44 |
| [show-look.js](../src/stage3d/show-look.js) | Показать набор: сравнить с прошлым и перестроить только изменившееся. | 106 |
| [stage.js](../src/stage3d/stage.js) | Все поля сцены. Объект stage передается первым параметром в функции сцены. | 68 |
| [weapons/bows/falcon-gaze.js](../src/stage3d/weapons/bows/falcon-gaze.js) | Лук «Взор сокола». g - куда строить, c - цвет. | 51 |
| [weapons/bows/forest-whisper.js](../src/stage3d/weapons/bows/forest-whisper.js) | Лук «Шепот леса». g - куда строить, c - цвет. | 68 |
| [weapons/bows/moon-shadow.js](../src/stage3d/weapons/bows/moon-shadow.js) | Лук «Лунная тень». g - куда строить, c - цвет. | 60 |
| [weapons/bows/parts.js](../src/stage3d/weapons/bows/parts.js) | Плечи лука, тетива, стрела. | 51 |
| [weapons/bows/solar-string.js](../src/stage3d/weapons/bows/solar-string.js) | Лук «Солнечная тетива». g - куда строить, c - цвет. | 48 |
| [weapons/bows/storm-petrel.js](../src/stage3d/weapons/bows/storm-petrel.js) | Лук «Буревестник». g - куда строить, c - цвет. | 54 |
| [weapons/index.js](../src/stage3d/weapons/index.js) | Оружие: выбор постройки и аура. Новое оружие: файл в swords, bows или staves и строка в BUILDERS. | 67 |
| [weapons/shield.js](../src/stage3d/weapons/shield.js) | Щит воина. | 118 |
| [weapons/staves/dawn-staff.js](../src/stage3d/weapons/staves/dawn-staff.js) | Посох «Посох рассвета». g - куда строить, c - цвет. | 52 |
| [weapons/staves/eye-of-storm.js](../src/stage3d/weapons/staves/eye-of-storm.js) | Посох «Око бури». g - куда строить, c - цвет. | 86 |
| [weapons/staves/first-flame.js](../src/stage3d/weapons/staves/first-flame.js) | Посох «Первое пламя». g - куда строить, c - цвет. | 58 |
| [weapons/staves/heart-of-winter.js](../src/stage3d/weapons/staves/heart-of-winter.js) | Посох «Сердце зимы». g - куда строить, c - цвет. | 41 |
| [weapons/staves/shaft.js](../src/stage3d/weapons/staves/shaft.js) | Древко посоха и покачивания. | 43 |
| [weapons/staves/voice-of-void.js](../src/stage3d/weapons/staves/voice-of-void.js) | Посох «Глас Бездны». g - куда строить, c - цвет. | 46 |
| [weapons/swords/crimson-harvest.js](../src/stage3d/weapons/swords/crimson-harvest.js) | Меч «Багровая жатва». g - куда строить, c - цвет. | 70 |
| [weapons/swords/hilt.js](../src/stage3d/weapons/swords/hilt.js) | Рукоять меча и руны на клинке. | 46 |
| [weapons/swords/ice-echo.js](../src/stage3d/weapons/swords/ice-echo.js) | Меч «Ледяное эхо». g - куда строить, c - цвет. | 55 |
| [weapons/swords/kings-executioner.js](../src/stage3d/weapons/swords/kings-executioner.js) | Меч «Палач королей». g - куда строить, c - цвет. | 59 |
| [weapons/swords/lion-oath.js](../src/stage3d/weapons/swords/lion-oath.js) | Меч «Клятва Льва». g - куда строить, c - цвет. | 60 |
| [weapons/swords/thunderer.js](../src/stage3d/weapons/swords/thunderer.js) | Меч «Громовержец». g - куда строить, c - цвет. | 83 |
| [wings/arm.js](../src/stage3d/wings/arm.js) | Линия руки крыла. | 16 |
| [wings/crystal.js](../src/stage3d/wings/crystal.js) | Кристальные крылья. | 56 |
| [wings/dragon-membrane.js](../src/stage3d/wings/dragon-membrane.js) | Перепонка драконьего крыла и ее жилы. | 83 |
| [wings/dragon.js](../src/stage3d/wings/dragon.js) | Драконьи крылья: пальцы, перепонка, когти. | 86 |
| [wings/feather-parts.js](../src/stage3d/wings/feather-parts.js) | Ряд перьев и их материалы. | 91 |
| [wings/feather.js](../src/stage3d/wings/feather.js) | Перьевые крылья: ночные, светлые, огненные. | 67 |
| [wings/index.js](../src/stage3d/wings/index.js) | Крылья: пара, цвет ауры, взмахи. | 39 |

## Общие стили

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [band.css](../src/styles/band.css) | Раздел страницы: отступы, свет и золотая кромка сверху | 35 |
| [buttons.css](../src/styles/buttons.css) | Кнопки: литые пластины | 72 |
| [footer.css](../src/styles/footer.css) | Подвал с указанием авторов | 14 |
| [frame.css](../src/styles/frame.css) | Каменная панель в золотой раме | 42 |
| [icons.css](../src/styles/icons.css) | Иконки: размер и рельеф | 47 |
| [motion.css](../src/styles/motion.css) | Отключение анимации по настройке системы | 10 |
| [nav.css](../src/styles/nav.css) | Меню сверху | 61 |
| [range.css](../src/styles/range.css) | Ползунок | 47 |
| [reset.css](../src/styles/reset.css) | Основа страницы | 59 |
| [scrollbar.css](../src/styles/scrollbar.css) | Полоса прокрутки | 32 |
| [tokens.css](../src/styles/tokens.css) | Цвета и общие переменные | 17 |
| [typography.css](../src/styles/typography.css) | Заголовки и подписи | 55 |
