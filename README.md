<div align="center">

<a href="https://ven1dy.github.io/MMORPG_Hero_StatsCreator/"><img src=".github/media/banner.webp" width="100%" alt="MMORPG Hero Stats Creator: 3D-меч меняется от качества Common до Celestial"></a>

### Планировщик экипировки, 3D-герой и арена для MMORPG

[![Открыть сайт](https://img.shields.io/badge/Открыть_сайт-c9a35a?style=for-the-badge)](https://ven1dy.github.io/MMORPG_Hero_StatsCreator/)
[![Герой](https://img.shields.io/badge/Герой-8a3d2b?style=for-the-badge)](https://ven1dy.github.io/MMORPG_Hero_StatsCreator/#char)
[![Арена](https://img.shields.io/badge/Арена-2b5f8a?style=for-the-badge)](https://ven1dy.github.io/MMORPG_Hero_StatsCreator/#duel)

[![Pages](https://github.com/Ven1dy/MMORPG_Hero_StatsCreator/actions/workflows/pages.yml/badge.svg)](https://github.com/Ven1dy/MMORPG_Hero_StatsCreator/actions/workflows/pages.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-без_фреймворков-f0d43a)
![Three.js](https://img.shields.io/badge/Three.js-r152-35dcc4)
![npm-зависимости](https://img.shields.io/badge/npm--зависимости-0-72cf5f)

**3 класса · 11 качеств · 9 сетов · 15 видов оружия · 4 мировых босса · 4 арены**

</div>

Все анимации на этой странице сняты с работающего сайта. Герои, оружие, звери, боссы и залы построены кодом на Three.js: файлов с 3D-моделями в репозитории нет.

## Арена

<img src=".github/media/arena.webp" width="100%" alt="Бой лучника и мага в ледяном зале">

Бой один на один в 3D. Расчет выполняется целиком до показа и записывает журнал: удары, криты, блоки, уклонения, контроль. Сцена проигрывает этот журнал, поэтому цифры на экране совпадают с расчетом.

<table>
  <tr>
    <td width="33%"><img src=".github/media/arena-hall.webp" width="100%" alt="Воин против мага в зале чемпионов"></td>
    <td width="33%"><img src=".github/media/arena-forge.webp" width="100%" alt="Два воина в кузнице"></td>
    <td width="33%"><img src=".github/media/arena-glade.webp" width="100%" alt="Лучник против воина на лесной поляне"></td>
  </tr>
  <tr>
    <td align="center"><b>Зал чемпионов</b></td>
    <td align="center"><b>Кузница</b></td>
    <td align="center"><b>Лесная поляна</b></td>
  </tr>
</table>

- **Проверка баланса.** Вкладка «Эта пара»: тысячи боев подряд, доля побед, средняя длина боя, источники урона. Вкладка «Все классы»: каждый класс против каждого на шести ступенях игры. 15 из 18 пар в пределах 45-55% побед, [замеры здесь](docs/BALANCE-PLAN.md).
- **Мастерская.** Числа игры правятся прямо на странице, бои сразу считаются по новым значениям.

## Мировые боссы

<table>
  <tr>
    <td width="50%"><img src=".github/media/boss-dragon.webp" width="100%" alt="Дракон"></td>
    <td width="50%"><img src=".github/media/boss-hydra.webp" width="100%" alt="Гидра"></td>
  </tr>
  <tr>
    <td align="center"><b>Дракон</b></td>
    <td align="center"><b>Гидра</b></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/media/boss-volcano.webp" width="100%" alt="Сердце Вулкана"></td>
    <td width="50%"><img src=".github/media/boss-whale.webp" width="100%" alt="Небесный Кит"></td>
  </tr>
  <tr>
    <td align="center"><b>Сердце Вулкана</b></td>
    <td align="center"><b>Небесный Кит</b></td>
  </tr>
</table>

Модель вращается мышью и приближается колесом. Рядом список вещей, которые падают с босса каждому классу.

## Герой

<img src=".github/media/hero.webp" width="100%" alt="Воин, лучник и маг в полном снаряжении поворачиваются на помосте">

Воин, лучник и маг в 21 слоте экипировки. Броня, оружие, крылья и спутники меняют модель на сцене, характеристики пересчитываются после каждой замены.

- **Подбор вещей.** Лучшая замена и лучший полный набор под цель: урон, выживание или вместе, против игрока, монстра или босса.
- **Сборки.** Сохраняются в браузере, передаются ссылкой, сравниваются между собой.
- **Спутники.** По пять видов крыльев, питомцев, скакунов и духов.

<div align="center">
<img src="img/gear/icon/wings0-7.webp" width="9%" alt="Вороновы крылья"><img src="img/gear/icon/wings1-7.webp" width="9%" alt="Драконьи крылья"><img src="img/gear/icon/wings2-7.webp" width="9%" alt="Серафимовы крылья"><img src="img/gear/icon/wings3-7.webp" width="9%" alt="Кристальные крылья"><img src="img/gear/icon/wings4-7.webp" width="9%" alt="Крылья Феникса"><img src="img/gear/icon/horse-head-7.webp" width="9%" alt="Боевой конь"><img src="img/gear/icon/griffin-symbol-7.webp" width="9%" alt="Грифон"><img src="img/gear/icon/unicorn-7.webp" width="9%" alt="Единорог"><img src="img/gear/icon/stag-head-7.webp" width="9%" alt="Лесной олень"><img src="img/gear/icon/pegasus-7.webp" width="9%" alt="Пегас">
</div>

## Мастерские

<img src=".github/media/workshop.webp" width="100%" alt="Кузница на пяти званиях, бронная и стол ювелира">

Три ремесла: оружейник, бронник, ювелир. У каждого своя 3D-мастерская, обстановка меняется на каждом из пяти званий. Уровень поднимает шедевр, ранги веток берутся заданиями, 50 очков делятся на все три ремесла.

## Одиннадцать качеств

<div align="center">
<img src="img/gear/icon/sword-0.webp" width="9%" alt="Меч, Broken" title="Broken"><img src="img/gear/icon/sword-1.webp" width="9%" alt="Меч, Common" title="Common"><img src="img/gear/icon/sword-2.webp" width="9%" alt="Меч, Uncommon" title="Uncommon"><img src="img/gear/icon/sword-3.webp" width="9%" alt="Меч, Magic" title="Magic"><img src="img/gear/icon/sword-4.webp" width="9%" alt="Меч, Rare" title="Rare"><img src="img/gear/icon/sword-5.webp" width="9%" alt="Меч, Epic" title="Epic"><img src="img/gear/icon/sword-6.webp" width="9%" alt="Меч, Legendary" title="Legendary"><img src="img/gear/icon/sword-7.webp" width="9%" alt="Меч, Mythic" title="Mythic"><img src="img/gear/icon/sword-8.webp" width="9%" alt="Меч, Ancient" title="Ancient"><img src="img/gear/icon/sword-9.webp" width="9%" alt="Меч, Divine" title="Divine"><img src="img/gear/icon/sword-10.webp" width="9%" alt="Меч, Celestial" title="Celestial"><br>
<img src="img/gear/icon/helmet-0.webp" width="9%" alt="Шлем, Broken" title="Broken"><img src="img/gear/icon/helmet-1.webp" width="9%" alt="Шлем, Common" title="Common"><img src="img/gear/icon/helmet-2.webp" width="9%" alt="Шлем, Uncommon" title="Uncommon"><img src="img/gear/icon/helmet-3.webp" width="9%" alt="Шлем, Magic" title="Magic"><img src="img/gear/icon/helmet-4.webp" width="9%" alt="Шлем, Rare" title="Rare"><img src="img/gear/icon/helmet-5.webp" width="9%" alt="Шлем, Epic" title="Epic"><img src="img/gear/icon/helmet-6.webp" width="9%" alt="Шлем, Legendary" title="Legendary"><img src="img/gear/icon/helmet-7.webp" width="9%" alt="Шлем, Mythic" title="Mythic"><img src="img/gear/icon/helmet-8.webp" width="9%" alt="Шлем, Ancient" title="Ancient"><img src="img/gear/icon/helmet-9.webp" width="9%" alt="Шлем, Divine" title="Divine"><img src="img/gear/icon/helmet-10.webp" width="9%" alt="Шлем, Celestial" title="Celestial"><br>
<img src="img/gear/icon/necklace-0.webp" width="9%" alt="Амулет, Broken" title="Broken"><img src="img/gear/icon/necklace-1.webp" width="9%" alt="Амулет, Common" title="Common"><img src="img/gear/icon/necklace-2.webp" width="9%" alt="Амулет, Uncommon" title="Uncommon"><img src="img/gear/icon/necklace-3.webp" width="9%" alt="Амулет, Magic" title="Magic"><img src="img/gear/icon/necklace-4.webp" width="9%" alt="Амулет, Rare" title="Rare"><img src="img/gear/icon/necklace-5.webp" width="9%" alt="Амулет, Epic" title="Epic"><img src="img/gear/icon/necklace-6.webp" width="9%" alt="Амулет, Legendary" title="Legendary"><img src="img/gear/icon/necklace-7.webp" width="9%" alt="Амулет, Mythic" title="Mythic"><img src="img/gear/icon/necklace-8.webp" width="9%" alt="Амулет, Ancient" title="Ancient"><img src="img/gear/icon/necklace-9.webp" width="9%" alt="Амулет, Divine" title="Divine"><img src="img/gear/icon/necklace-10.webp" width="9%" alt="Амулет, Celestial" title="Celestial">
</div>

От Broken до Celestial. Планировщик показывает, откуда падает каждое качество, сколько силы дает вещь на уровнях 1-50, во что обходится крафт и улучшение у мастера. Раздел «Персонаж и лут» выдает вещи из шести источников по тем же шансам.

## Игровой экран

Отдельная страница: [ven1dy.github.io/MMORPG_Hero_StatsCreator/hud/](https://ven1dy.github.io/MMORPG_Hero_StatsCreator/hud/). Интерфейс игры поверх сцены на Three.js: 19 умений с кастом и откатом, цепочка из 4 главных и 6 дополнительных заданий, полоса опыта, чат, карта с масштабом в десяти вариантах. Два вида: [круглый](https://ven1dy.github.io/MMORPG_Hero_StatsCreator/hud/?style=round) и [квадратный](https://ven1dy.github.io/MMORPG_Hero_StatsCreator/hud/?style=square). Код и описание - в [hud](hud/README.md).

## Запуск у себя

Нужен [Node.js](https://nodejs.org) 20 или новее. Устанавливать пакеты и собирать проект не нужно.

```sh
git clone https://github.com/Ven1dy/MMORPG_Hero_StatsCreator.git
cd MMORPG_Hero_StatsCreator
npm start
```

Страница откроется на http://localhost:5173. В Windows можно дважды щелкнуть `start.cmd`. Простым открытием `index.html` страница не заработает: модулям JavaScript нужен адрес `http`.

## Где что лежит

| Папка | Что внутри |
| --- | --- |
| [src/items](src/items/README.md) | Вещь на экране: ячейка и карточка при наведении, общие для всех вкладок |
| [src/planner](src/planner/README.md) | Планировщик, каждый раздел в своей папке |
| [src/character](src/character/README.md) | Вкладка «Герой» |
| [src/duel](src/duel/README.md) | Вкладка «Арена» и расчет боя |
| [src/stage3d](src/stage3d/README.md) | 3D: зал, герой, оружие, крылья, спутники |
| [src/balance](src/balance/README.md) | Числа, которые правятся в мастерской |
| [src/core](src/core/README.md), [src/styles](src/styles/README.md) | Общий код и общие стили |
| [hud](hud/README.md) | Игровой экран, отдельная страница `/hud/` |
| `img` | Снимки 3D-моделей: вещи, оружие, герои; рамка |
| `tools` | Сервер, проверка, указатели, публикация |

В каждой папке есть `README.md`: зачем она, что в ней чаще правят и список файлов.

## Документация

- [Как поправить или добавить](docs/HOW-TO.md): рецепты на частые правки
- [Как устроено](docs/ARCHITECTURE.md): части, связи, правила
- [Карта папок](docs/INDEX.md): что в какой папке, список файлов в ее README
- [Словарь](docs/GLOSSARY.md): игровые термины и как они называются в коде
- [Публикация](docs/DEPLOY.md): как сайт попадает на GitHub Pages
- [Особые свойства вещей](docs/SPECIALS.md): таблица по слотам и замер силы каждого свойства
- [План: баланс классов](docs/BALANCE-PLAN.md): что сделано, что осталось, замеры и порядок работы
- [Принятые решения](docs/DECISIONS.md): правила игры, о которых уже договорились

## Команды

| Команда | Что делает |
| --- | --- |
| `npm start` | Открывает проект на http://localhost:5173 |
| `npm run check` | Ищет ошибки в импортах, стилях, картинках, слишком длинные файлы и устаревшие указатели, затем запускает автотесты |
| `npm test` | Проверяет расчеты героя, вещей, боя и планировщика: [как устроены тесты](tests/README.md) |
| `npm run test:update` | Записывает новые контрольные числа после намеренной правки баланса |
| `npm run docs` | Обновляет карту папок и списки файлов в README |
| `npm run pack` | Собирает копию сайта для публикации в `dist` |
| `npm run preview` | Показывает эту копию на http://localhost:5180 |
