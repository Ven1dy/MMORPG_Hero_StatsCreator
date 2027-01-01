# Общее ядро

Мелочи, которыми пользуются все части сайта: доступ к элементам, числа по-русски, запись в браузер, загрузка Three.js. Ядро ни от кого не зависит.

## Как править

- Сюда попадает только то, что нужно хотя бы двум частям сайта.
- Раздел, который не нужен до открытия вкладки, запускай через `onFirstShow()` из `tabs.js`.
- Версия Three.js записана в `three.js` и повторена в предзагрузке в `index.html`: меняй в двух местах. Код рассчитан на r152: в версиях после r160 сборки `three.min.js` нет.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [cover.js](cover.js) | Окно поверх страницы: пока оно открыто, 3D-сцены под ним стоят и не занимают видеокарту. | 18 |
| [dom.js](dom.js) | Короткий доступ к элементам страницы. | 18 |
| [gpu-probe.js](gpu-probe.js) | Проверка из фонового потока, свободна ли видеокарта. Пока она занята, ответа ждет поток, а страница работает. | 39 |
| [graphics-picker.js](graphics-picker.js) | Список "Графика" рядом с 3D-сценами: разметка и общий обработчик. Все списки на странице показывают один выбор. | 19 |
| [graphics.js](graphics.js) | Качество графики: выбор игрока для всех 3D-сцен, запись в браузер и оповещение сцен. | 48 |
| [math.js](math.js) | Мелкая математика, общая для всех разделов. | 10 |
| [motion.js](motion.js) | Системная настройка «меньше движения». | 6 |
| [runes.js](runes.js) | Десять рун, контуры в поле 5 x 10. | 16 |
| [slot-places.js](slot-places.js) | Места слотов вокруг героя: одни и те же на вкладке «Герой» и в планировщике. Тем же порядком идут кнопки и строки слотов. | 16 |
| [storage.js](storage.js) | Память браузера: чтение и запись JSON без падений. | 20 |
| [tabs.js](tabs.js) | Какая вкладка открыта и запуск раздела при первом ее показе. | 23 |
| [text.js](text.js) | Числа и слова по-русски. | 21 |
| [three.js](three.js) | Загрузка Three.js r152 с CDN. | 15 |
| [webgl.js](webgl.js) | Подготовка холста для 3D до загрузки сцены. | 76 |

## Нужна для

[Числа баланса](../balance/README.md), [Вкладка «Герой»](../character/README.md), [Раздел «Что надеть лучше»](../character/features/best-item/README.md), [Раздел «Какое особое свойство лучше»](../character/features/best-special/README.md), [Раздел «Вещи с боссов»](../character/features/boss-items/README.md), [Раздел «Мои сборки»](../character/features/builds/README.md), [Раздел «Три класса рядом»](../character/features/class-compare/README.md), [Раздел спутников](../character/features/companions/README.md), [Раздел «Пять характеристик»](../character/features/five-stats/README.md), [Раздел «Вся одежда в таблице»](../character/features/gear-table/README.md), [Раздел «Как растет вещь»](../character/features/growth/README.md), [Первый экран героя](../character/features/hero-screen/README.md), [Карточка вещи героя](../character/features/item-card/README.md), [Раздел «Настройка вещи»](../character/features/item-props/README.md), [Раздел «Восстановление»](../character/features/regen/README.md), [Раздел «Все доп. характеристики»](../character/features/secondary-list/README.md), [Раздел «Сеты»](../character/features/sets/README.md), [Раздел «Что выгоднее усилить»](../character/features/stat-worth/README.md), [Панель характеристик](../character/features/stats-panel/README.md), [Раздел «Оружие 50 уровня»](../character/features/weapons/README.md), [Расчет героя](../character/rules/README.md), [Детали интерфейса героя](../character/ui/README.md), [Вкладка «Арена»](../duel/README.md), [Расчет боя](../duel/engine/README.md), [Показ боя](../duel/features/arena/README.md), [Живой 3D-бой](../duel/features/arena/live/README.md), [Карта баланса](../duel/features/balance-map/README.md), [Панели бойцов](../duel/features/fighters/README.md), [Правила боя словами](../duel/features/rulebook/README.md), [Проверка на тысячах боев](../duel/features/tests/README.md), [Мастерская](../duel/features/workshop/README.md), [Окно вещи в 3D](../item3d/README.md), [Планировщик](../planner/README.md), [Раздел «Персонаж»](../planner/features/gear/README.md), [Раздел «Качество»](../planner/features/hero/README.md), [3D-предмет первого экрана](../planner/features/hero/scene3d/README.md), [Раздел «Профессии»](../planner/features/professions/README.md), [Раздел «Путь 1-50»](../planner/features/road/README.md), [Раздел «Симулятор лута»](../planner/features/simulator/README.md), [Раздел «Источники»](../planner/features/sources/README.md), [Раздел «Возвышение»](../planner/features/upgrade/README.md), [Правила планировщика](../planner/rules/README.md), [Детали интерфейса планировщика](../planner/ui/README.md), [3D-сцена героя](../stage3d/README.md), [Живая арена](../stage3d/arena/README.md), [Мировые боссы](../stage3d/bosses/README.md), [3D-модель героя](../stage3d/model/README.md), [Просмотр 3D-модели](../stage3d/viewer/README.md), [3D-мастерские ремесел](../stage3d/workshop/README.md)
<!-- index:end -->
