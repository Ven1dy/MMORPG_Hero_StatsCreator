# Вкладка «Арена»

Бой один на один, проверка баланса на тысячах боев и мастерская чисел. Открывается по адресу `#duel`.

## Как править

- Порядок разделов: `shell.js`.
- Расчет боя (`engine/`) не знает об экране. Экран (`features/arena/`) только показывает готовый журнал боя.
- Запись в браузере: `mmo-duel-v1`.

<!-- index:start -->

## Папки внутри

- [Расчет боя](engine/README.md)
- [Показ боя](features/arena/README.md)
- [Карта баланса](features/balance-map/README.md)
- [Панели бойцов](features/fighters/README.md)
- [Правила боя словами](features/rulebook/README.md)
- [Раздел «Проверка баланса»](features/tests/README.md)
- [Сравнение бойцов](features/versus/README.md)
- [Мастерская](features/workshop/README.md)

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [data/companions.js](data/companions.js) | Что у бойцов по умолчанию: спутники класса и оружие, которое один на один не помогает. | 12 |
| [route.js](route.js) | Показ вкладки по адресу #duel. По адресу #balance-map страница прокручивается к карте баланса. | 34 |
| [rules/fighter.js](rules/fighter.js) | Из настроек арены в бойца для симулятора. | 38 |
| [rules/props.js](rules/props.js) | Свои доп. характеристики бойца арены: что игрок поменял на вещах героя и сколько это дает бойцу. | 18 |
| [rules/specials.js](rules/specials.js) | Особые свойства бойца арены: какие действуют и менялся ли выбор на вкладке героя. | 21 |
| [rules/versus.js](rules/versus.js) | Сравнение двух бойцов: все характеристики по группам и вещи по слотам. R - расчет героя из calcHero. | 114 |
| [shell.js](shell.js) | Каркас вкладки: порядок разделов. | 17 |
| [start.js](start.js) | Запуск вкладки «Арена». | 55 |
| [state.js](state.js) | Настройки арены, которые хранятся в браузере. | 32 |
| [style.css](style.css) | Вкладка «Арена»: показ вкладки и сетка | 84 |
| [ui/look.js](ui/look.js) | Имя, цвета и облик бойца. | 46 |
| [ui/toggle.css](ui/toggle.css) | Переключатель «да / нет» | 54 |

## Берет из

[Вкладка «Герой»](../character/README.md), [Данные героя](../character/data/README.md), [Расчет героя](../character/rules/README.md), [Детали интерфейса героя](../character/ui/README.md), [Общее ядро](../core/README.md), [Живой 3D-бой](features/arena/live/README.md)

## Нужна для

[Сравнение особых свойств боями](../character/rules/best-special/README.md), [Живой 3D-бой](features/arena/live/README.md)
<!-- index:end -->
