# Числа баланса

Список чисел, которые можно менять в мастерской, и правки игрока поверх исходных данных.

## Как править

- Новое число: `addField(...)` в `groups/`. `id` должен быть новым и дальше не меняться.
- Пределы в бою, типы брони и лимит одинаковых характеристик: `groups/base.js` и `groups/classes.js`.
- Исходное значение берется из данных при запуске, поэтому данные правь в `src/character/data/`, а не здесь.
- Запись в браузере: `mmo-rules-v1`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [badge.css](badge.css) | Пометка «герой считается по твоим числам» | 11 |
| [badge.js](badge.js) | Плашка «числа изменены» на вкладке героя. | 15 |
| [fields.js](fields.js) | Список всех чисел игры, которые можно менять, и функция добавления нового. | 36 |
| [groups/base.js](groups/base.js) | Мастерская, вкладка «Общие». | 48 |
| [groups/bosses.js](groups/bosses.js) | Мастерская, вкладка «Вещи с боссов». | 58 |
| [groups/classes.js](groups/classes.js) | Мастерская, вкладка «Классы и расы». | 69 |
| [groups/effect.js](groups/effect.js) | Помощники для чисел внутри эффектов и бонусов. | 35 |
| [groups/secondary.js](groups/secondary.js) | Мастерская, вкладка «Доп. характеристики». | 27 |
| [groups/sets.js](groups/sets.js) | Мастерская, вкладка «Сеты». | 47 |
| [groups/skills.js](groups/skills.js) | Мастерская, вкладка «Умения». | 93 |
| [groups/slots.js](groups/slots.js) | Мастерская, вкладка «Что на вещах». | 51 |
| [groups/specials.js](groups/specials.js) | Мастерская, вкладка «Особые свойства»: числа на Mythic и Celestial и постоянные числа из текста. | 68 |
| [groups/weapons.js](groups/weapons.js) | Мастерская, вкладка «Оружие»: скорость и числа фишек. Ключи вида w0v лежат в EFFECTS, src/character/data/game.js. | 66 |
| [overrides.js](overrides.js) | Правки игрока: хранение, применение к данным игры, возврат к исходным. | 71 |
| [register.js](register.js) | Сборка списка полей при запуске. | 32 |
| [share.js](share.js) | Правки текстом: скопировать и вставить обратно. | 27 |
| [start.js](start.js) | Запуск баланса: поля, сохраненные правки, пересчет героя. | 42 |

## Берет из

[Вкладка «Герой»](../character/README.md), [Данные героя](../character/data/README.md), [Расчет героя](../character/rules/README.md), [Общее ядро](../core/README.md), [Расчет боя](../duel/engine/README.md)

## Нужна для

[Вкладка «Какое особое свойство лучше»](../character/features/best-special/README.md), [Раздел «Проверка баланса»](../duel/features/tests/README.md), [Мастерская](../duel/features/workshop/README.md)
<!-- index:end -->
