# Вкладка «Герой»

3D-экран героя: три класса, все характеристики, сеты, вещи с боссов, спутники. Открывается по адресу `#char`.

## Как править

- Порядок разделов: `shell.js`.
- Кнопка пишется как `data-c="действие:значение"`, действие добавляется в `actions.js`.
- После любого изменения вызывается `renderCharacter()` из `render.js`.
- Запись в браузере: `mmo-char-v1`.

<!-- index:start -->

## Папки внутри

- [Данные героя](data/README.md)
- [Раздел «Советы по сборке»](features/advisor/README.md)
- [Вкладка «Что надеть лучше»](features/best-item/README.md)
- [Вкладка «Какое особое свойство лучше»](features/best-special/README.md)
- [Вкладка «Вещи с боссов»](features/boss-items/README.md)
- [Раздел «Мои сборки»](features/builds/README.md)
- [Раздел «Каталог вещей»](features/catalog/README.md)
- [Раздел «Три класса рядом»](features/class-compare/README.md)
- [Вкладки спутников](features/companions/README.md)
- [Раздел «Вся одежда в таблице»](features/gear-table/README.md)
- [Таблица «Как растет вещь»](features/growth/README.md)
- [Первый экран героя](features/hero-screen/README.md)
- [Карточка вещи героя](features/item-card/README.md)
- [Раздел «Настройка вещи»](features/item-props/README.md)
- [Раздел «Что нужно решить»](features/open-questions/README.md)
- [Раздел «Все доп. характеристики»](features/secondary-list/README.md)
- [Вкладка «Сеты»](features/sets/README.md)
- [Вкладка «Что выгоднее усилить»](features/stat-worth/README.md)
- [Панель характеристик](features/stats-panel/README.md)
- [Вкладка «Оружие 50 уровня»](features/weapons/README.md)
- [Расчет героя](rules/README.md)
- [Детали интерфейса героя](ui/README.md)

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [actions.js](actions.js) | Действия кнопок вкладки. Чтобы добавить кнопку: data-c="имя:значение" и строка в actions. | 125 |
| [render.js](render.js) | Перерисовка вкладки: пересчет героя и вызов всех разделов. | 77 |
| [route.js](route.js) | Показ вкладки по адресу #char. | 31 |
| [shell.js](shell.js) | Каркас вкладки: порядок разделов на странице. | 29 |
| [start.js](start.js) | Запуск вкладки «Герой». | 35 |
| [state.js](state.js) | Выбор игрока на вкладке героя: класс, раса, уровень, качество и сборка. qs - качество отдельных слотов, by - сборка каждого класса (k вещи, wp оружие, co спутники, p - свои доп. характеристики: слот -> коды по местам, ar - тип брони: слот -> plate, leather, cloth, sx - особое свойство: слот -> id из specials.js). | 40 |
| [style.css](style.css) | Вкладка «Герой»: показ вкладки и фон разделов | 38 |
| [totals.js](totals.js) | Итоги героя по текущей сборке. Все экраны читают totals, пересчитывает его recalc(). | 12 |
| [view-state.js](view-state.js) | Что сейчас на экране, но не сохраняется: 3D-сцена. | 8 |

## Берет из

[Общее ядро](../core/README.md), [Вещь на экране](../items/README.md)

## Нужна для

[Числа баланса](../balance/README.md), [Подбор вещей](rules/best/README.md), [Сравнение особых свойств боями](rules/best-special/README.md), [Вкладка «Арена»](../duel/README.md)
<!-- index:end -->
