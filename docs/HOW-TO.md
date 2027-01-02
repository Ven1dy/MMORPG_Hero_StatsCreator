# Как поправить или добавить

После правки обнови страницу. Если добавил или переименовал файл, запусти `npm run docs`. Перед коммитом запусти `npm run check`: он же запускает автотесты.

Поменял число или формулу, и тест сообщает «Изменились контрольные числа»: в сообщении видно, что было и что стало. Если так и задумано, запусти `npm run test:update`, просмотри изменения в `tests/snapshots` и включи их в тот же коммит. Если этого числа ты не трогал, правка задела лишнее. Подробнее: [tests/README.md](../tests/README.md).

## Тексты и числа

| Что | Где |
| --- | --- |
| Названия и цвета качеств | [src/planner/data/quality.js](../src/planner/data/quality.js) |
| Источники вещей и их описания | [src/planner/data/sources.js](../src/planner/data/sources.js) |
| Шансы дропа | [src/planner/rules/drop.js](../src/planner/rules/drop.js) |
| Цена крафта | [src/planner/rules/craft.js](../src/planner/rules/craft.js) |
| Слоты и справка о них | [slots.js](../src/planner/data/slots.js), [slot-info.js](../src/planner/data/slot-info.js) |
| Профессии и ветки | [professions.js](../src/planner/data/professions.js), [branches.js](../src/planner/data/branches.js) |
| Принятые решения (на странице их нет) | [docs/DECISIONS.md](DECISIONS.md) |
| Общие числа героя и сила эффектов | [src/character/data/game.js](../src/character/data/game.js) |
| Классы и расы | папка [src/character/data](../src/character/data/README.md) |
| Умения в бою | [src/duel/engine/skills.js](../src/duel/engine/skills.js) |

## Цвета и шрифты

Общие цвета и шрифты лежат в [src/styles/tokens.css](../src/styles/tokens.css). Стили одного раздела - в `style.css` его папки.

## Новый раздел планировщика

1. Создай папку `src/planner/features/имя` с файлами `template.js` и `view.js`. Часть экрана «Прогрессия» вставляется в `src/planner/features/progress/template.js`.
2. Добавь шаблон в список в `src/planner/shell.js`: место в списке и есть место на странице.
3. Вызови отрисовку в `renderAll()` в `src/planner/render.js`.
4. Если есть кнопки, создай `actions.js` и добавь его в `ACTIONS` в `src/planner/events.js`.
5. Если есть стили, создай `style.css` и подключи его в `src/styles.css`.
6. Ссылка в меню правится в `index.html`.
7. Создай `README.md` по образцу соседнего раздела, с метками `index:start` и `index:end`, и запусти `npm run docs`.

На вкладках «Герой» и «Арена» порядок тот же, у них свои `shell.js`.

## Число в мастерской

Добавь строку в подходящий файл `src/balance/groups`:

```js
addField('код', 'вкладка', 'карточка', 'Подпись', ОБЪЕКТ, 'ПОЛЕ', { u: '%', st: 1, mn: 0, mx: 100 });
```

Код должен быть новым, он хранится в браузере. Поле появится в мастерской само.

## Характеристика на вещах

Новая характеристика сначала живет как число: ее видно и можно ставить на вещи, но бой ее не считает.

1. Добавь строку в `PLANNED` в [secondary-planned.js](../src/character/data/secondary-planned.js), там же впиши код в список слотов.
2. Впиши код в конец `MORE_STAT_CODES` в [link-code.js](../src/character/features/builds/link-code.js), иначе она потеряется в ссылке на сборку.
3. Впиши код в подгруппу в [stat-groups.js](../src/character/data/stat-groups.js). Это одно дерево для панели героя, выбора на вещи, таблиц, сравнения бойцов и мастерской. Если у воина, лучника и мага она своя, место ей в `KIND_PARTS`, иначе в `COMMON`. Рисунок: имя из `icon-paths.js` или `icon-paths-more.js`.

Чтобы она заработала, научи бой в `src/duel/engine` и оценку в `src/character/rules/worth-fight.js`, опиши действие в `rules/explain/effects.js` (пары «число и процент» - в `effects-pairs.js`) и перенеси строку из `PLANNED` в конец `SECONDARY`. Слоты и класс перенеси в `slot-choices.js`. В дереве групп и в `MORE_STAT_CODES` код остается на месте.

## Оружие героя

Текст и 3D-вид меняются отдельно:

- текст: строка класса в `src/character/data/weapons.js`, числа эффекта в `EFFECTS` в `src/character/data/game.js`;
- вид: файл в `src/stage3d/weapons/swords`, `bows` или `staves` и место в `BUILDERS` в `src/stage3d/weapons/index.js`.

Номер строки в тексте и номер в `BUILDERS` должны совпадать.

## Крылья

Слота крыльев у героя нет, модели остались в запасе. Описание лежит в `src/character/data/companions.js`. Вид задают `WING_BUILDERS` и `WING_COLORS` в `src/stage3d/wings/index.js`, номера тоже совпадают.

## Поведение в бою

Каждый класс решает, что делать, в своем файле `src/duel/engine/ai`. После правки запусти на вкладке «Арена» проверку на тысячах боев и карту баланса, потом поправь текст правил в `src/duel/features/rulebook`.

## Место боя

1. Создай описание в `src/stage3d/arena/themes` по образцу `ice.js`: свет, туман, пол, детали, частицы.
2. Добавь его в `THEMES` из `themes/index.js`: список под боем построится сам. Поле `id` хранится в сохранениях.

Поля описания: [themes/README.md](../src/stage3d/arena/themes/README.md).

## Картинка

Картинки вещей и героев - снимки 3D-моделей. Поправь модель в `src/stage3d` и сними рисунок заново: [tools/art/README.md](../tools/art/README.md).

## Если что-то сломалось

- Белая страница или пустой раздел: открой консоль браузера (F12), там имя файла и строка. `npm run check` найдет опечатку в импорте.
- Стиль не применился: проверь, что файл подключен в `src/styles.css` и что правило ниже не сильнее.
- Странные числа на вкладках героя и арены: возможно, в мастерской остались правки. Верни там исходные значения.

## Рисунок вещи в планировщике

Рисунки лежат в `img/gear/icon/{имя}-{качество}.webp`. Имя рисунка вида вещи задает `ART` в [items.js](../src/planner/data/items.js). 3D-вид на герое строит `src/stage3d/forge`, для брони - `src/stage3d/model`. Как создать рисунки заново: [tools/art/README.md](../tools/art/README.md).

## Кнопка "Посмотреть в 3D"

Какая модель стоит за вещью: [match.js](../src/item3d/match.js). Виды вещей с моделью и их поворот в окне: [kinds.js](../src/item3d/kinds.js). Соответствие проверяет `npm test -- tests/item3d`.
