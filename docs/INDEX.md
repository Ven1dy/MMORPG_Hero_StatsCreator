# Карта папок

Собирается командой `npm run docs` из README папок. Руками не правится. Список файлов с пояснениями лежит в README нужной папки.

- [Числа баланса](../src/balance/README.md) `src/balance`: Список чисел, которые можно менять в мастерской, и правки игрока поверх исходных данных.
- [Вкладка «Герой»](../src/character/README.md) `src/character`: 3D-экран героя: три класса, все характеристики, сеты, вещи с боссов, спутники.
  - [Данные героя](../src/character/data/README.md) `src/character/data`: Классы, расы, оружие, сеты, вещи с боссов, спутники и общие числа игры.
  - [Раздел «Что надеть лучше»](../src/character/features/best-item/README.md) `src/character/features/best-item`: Лучшая отдельная замена и лучший полный набор под цель: урон, выживание или вместе, против игрока, монстра и босса.
  - [Раздел «Какое особое свойство лучше»](../src/character/features/best-special/README.md) `src/character/features/best-special`: Бои героя с каждым особым свойством и без него: сколько побед дает каждое и какое поставить.
  - [Раздел «Вещи с боссов»](../src/character/features/boss-items/README.md) `src/character/features/boss-items`: Семь имморталок класса и набор из трех частей.
  - [Раздел «Мои сборки»](../src/character/features/builds/README.md) `src/character/features/builds`: Сохраненные сборки героя: надеть, заменить, скопировать, передать ссылкой или текстом и сравнить две между собой.
  - [Раздел «Три класса рядом»](../src/character/features/class-compare/README.md) `src/character/features/class-compare`: Характеристики трех классов в одинаковом шмоте и грубая проверка баланса.
  - [Раздел спутников](../src/character/features/companions/README.md) `src/character/features/companions`: Крылья, питомцы, скакуны и духи.
  - [Раздел «Пять характеристик»](../src/character/features/five-stats/README.md) `src/character/features/five-stats`: Сколько очков дает уровень и сколько шмот.
  - [Раздел «Вся одежда в таблице»](../src/character/features/gear-table/README.md) `src/character/features/gear-table`: Все вещи героя строками, характеристики столбцами.
  - [Раздел «Как растет вещь»](../src/character/features/growth/README.md) `src/character/features/growth`: Таблица одного слота по всем одиннадцати качествам.
  - [Первый экран героя](../src/character/features/hero-screen/README.md) `src/character/features/hero-screen`: Две колонки: слева 3D-герой, слоты вокруг него и панель `.hctl` под ним: уровень, качество всего шмота, готовые сборки.
  - [Карточка вещи героя](../src/character/features/item-card/README.md) `src/character/features/item-card`: Всплывает рядом со слотом при наведении или фокусе.
  - [Раздел «Настройка вещи»](../src/character/features/item-props/README.md) `src/character/features/item-props`: Выбор слота, качества, вида вещи, типа брони, доп. характеристик и особого свойства.
  - [Раздел «Что нужно решить»](../src/character/features/open-questions/README.md) `src/character/features/open-questions`: Вопросы по герою с пояснением и мнением.
  - [Раздел «Восстановление»](../src/character/features/regen/README.md) `src/character/features/regen`: График восстановления здоровья и маны раз в 10 секунд.
  - [Раздел «Все доп. характеристики»](../src/character/features/secondary-list/README.md) `src/character/features/secondary-list`: Потолок каждой характеристики и слоты, где она бывает.
  - [Раздел «Сеты»](../src/character/features/sets/README.md) `src/character/features/sets`: Три сета класса: облик, бонусы и кнопка «Надеть весь сет».
  - [Раздел «Что выгоднее усилить»](../src/character/features/stat-worth/README.md) `src/character/features/stat-worth`: Прирост урона и выживания от одной строки каждой характеристики против игрока, монстра и босса.
  - [Панель характеристик](../src/character/features/stats-panel/README.md) `src/character/features/stats-panel`: Все характеристики игры у любого класса: пять основных чисел, здоровье, мана и группы.
  - [Раздел «Оружие 50 уровня»](../src/character/features/weapons/README.md) `src/character/features/weapons`: Пять видов оружия выбранного класса.
  - [Расчет героя](../src/character/rules/README.md) `src/character/rules`: Очки, сила вещи, сумма характеристик, защита, урон.
    - [Сравнение особых свойств боями](../src/character/rules/best-special/README.md) `src/character/rules/best-special`: Какое особое свойство дает герою больше побед в его вещах.
    - [Подбор вещей](../src/character/rules/best/README.md) `src/character/rules/best`: Лучшая отдельная замена и лучший полный набор под цель: урон, выживание или вместе.
  - [Детали интерфейса героя](../src/character/ui/README.md) `src/character/ui`: Иконки, камни качества, рисунки вещей, панели и ячейки, общие для разделов вкладки и арены.
- [Общее ядро](../src/core/README.md) `src/core`: Мелочи, которыми пользуются все части сайта: доступ к элементам, числа по-русски, запись в браузер, загрузка Three.js.
- [Вкладка «Арена»](../src/duel/README.md) `src/duel`: Бой один на один, тесты на тысячах боев, карта баланса и мастерская чисел.
  - [Расчет боя](../src/duel/engine/README.md) `src/duel/engine`: Бой двух героев шаг за шагом.
  - [Показ боя](../src/duel/features/arena/README.md) `src/duel/features/arena`: Холст с залом и героями, полоски здоровья, вспышки, числа, кнопки боя.
    - [Живой 3D-бой](../src/duel/features/arena/live/README.md) `src/duel/features/arena/live`: Журнал боя превращается в позы, места бойцов и положение камеры для сцены из `src/stage3d/arena`.
  - [Карта баланса](../src/duel/features/balance-map/README.md) `src/duel/features/balance-map`: Каждый класс против каждого на шести ступенях игры.
  - [Панели бойцов](../src/duel/features/fighters/README.md) `src/duel/features/fighters`: Выбор класса, расы, вещей и оружия двух бойцов.
  - [Правила боя словами](../src/duel/features/rulebook/README.md) `src/duel/features/rulebook`: Пояснение, как считается бой.
  - [Проверка на тысячах боев](../src/duel/features/tests/README.md) `src/duel/features/tests`: Доля побед, средняя длина боя, из чего сложился урон, журнал последних запусков.
  - [Мастерская](../src/duel/features/workshop/README.md) `src/duel/features/workshop`: Правка всех чисел игры с поиском, вкладками и возвратом к исходным.
- [Окно вещи в 3D](../src/item3d/README.md) `src/item3d`: Кнопка "Посмотреть в 3D" и окно с моделью вещи: вращение, масштаб, лента из одиннадцати качеств.
- [Планировщик](../src/planner/README.md) `src/planner`: Основная страница из девяти разделов: качество, источники, путь, симулятор, персонаж, возвышение, профессии, решения и вопросы.
  - [Данные планировщика](../src/planner/data/README.md) `src/planner/data`: Числа, имена и тексты без логики.
  - [Раздел «Решено»](../src/planner/features/decisions/README.md) `src/planner/features/decisions`: Знамена с принятыми решениями.
  - [Раздел «Персонаж»](../src/planner/features/gear/README.md) `src/planner/features/gear`: 46 слотов вокруг героя и справка о слоте.
  - [Раздел «Качество»](../src/planner/features/hero/README.md) `src/planner/features/hero`: Первый экран: предмет выбранного качества и лестница из одиннадцати камней.
    - [3D-предмет первого экрана](../src/planner/features/hero/scene3d/README.md) `src/planner/features/hero/scene3d`: Меч, щит или амулет на Three.js.
  - [Раздел «Профессии»](../src/planner/features/professions/README.md) `src/planner/features/professions`: Три ремесла: мастерские, 3D-комнаты званий, путь 1-50, дерево из трех веток с развилками, задания рангов, шедевры, мастерская и бюджет очков.
  - [Раздел «Открытые вопросы»](../src/planner/features/questions/README.md) `src/planner/features/questions`: Вопросы с вариантами ответа и итог для копирования.
  - [Раздел «Путь 1-50»](../src/planner/features/road/README.md) `src/planner/features/road`: Карта уровней на пергаменте, ползунок уровня и полосы силы вещей.
  - [Раздел «Симулятор лута»](../src/planner/features/simulator/README.md) `src/planner/features/simulator`: Добыча вещей из шести источников, сумка, карточка вещи, разбор и продажа.
  - [Раздел «Источники»](../src/planner/features/sources/README.md) `src/planner/features/sources`: Таблица: какое качество откуда падает, пояснение к выбранному источнику и мировые боссы: 3D-модель и вещи каждого.
  - [Раздел «Возвышение»](../src/planner/features/upgrade/README.md) `src/planner/features/upgrade`: Мастер улучшает любую вещь до Celestial: выбор вещи, цена, сравнение «было и стало».
  - [Правила планировщика](../src/planner/rules/README.md) `src/planner/rules`: Расчеты без экрана: сила вещи, шансы дропа, цена крафта и улучшения, очки, задания и шедевры ремесел, обработка вещей.
  - [Детали интерфейса планировщика](../src/planner/ui/README.md) `src/planner/ui`: Кусочки, которые нужны нескольким разделам: камень качества, иконка вещи, ячейка, фигура героя, фоны.
- [3D-сцена героя](../src/stage3d/README.md) `src/stage3d`: Зал, герой, оружие, крылья и спутники на Three.js.
  - [Живая арена](../src/stage3d/arena/README.md) `src/stage3d/arena`: 3D-сцена боя на вкладке «Арена»: зал, два героя в своих вещах, камера, свет и эффекты.
    - [Эффекты 3D-боя](../src/stage3d/arena/fx/README.md) `src/stage3d/arena/fx`: След клинка, снаряды, вспышки попаданий, щиты и состояния бойцов на живой арене.
    - [Места боя](../src/stage3d/arena/themes/README.md) `src/stage3d/arena/themes`: Описания четырех арен и общий код, который строит по описанию стену, детали, украшения, частицы и пол.
  - [Мировые боссы](../src/stage3d/bosses/README.md) `src/stage3d/bosses`: Четыре 3D-модели: Гидра, Сердце Вулкана, Небесный Кит, Дракон.
  - [3D-модель героя](../src/stage3d/model/README.md) `src/stage3d/model`: Герой из кода: тело, доспехи трех классов, плащ, материалы и текстуры.
  - [Движение героя](../src/stage3d/motion/README.md) `src/stage3d/motion`: Скелет и позы трех классов для живого боя.
  - [Просмотр 3D-модели](../src/stage3d/viewer/README.md) `src/stage3d/viewer`: Одна модель на круглом помосте: вращение мышью и пальцем, масштаб, медленный оборот.
  - [3D-мастерские ремесел](../src/stage3d/workshop/README.md) `src/stage3d/workshop`: Кузница, бронная и стол ювелира.
- [Общие стили](../src/styles/README.md) `src/styles`: Цвета, шрифты, кнопки, рамки, меню.
- [Автотесты](../tests/README.md) `tests`: Проверяют расчеты без браузера: героя, вещи, бой, планировщик и мастерскую.

## Файлы в корне src

| Файл | Что внутри |
| --- | --- |
| [main.js](../src/main.js) | Точка входа. Порядок запуска важен: арене нужны правила, правилам нужен герой. |
| [styles.css](../src/styles.css) | Все стили по порядку. Порядок важен: при равной силе правил побеждает нижнее |
