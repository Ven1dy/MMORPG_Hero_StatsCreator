# 3D-сцена героя

Зал, герой, оружие, крылья и спутники на Three.js. Сцен две: на вкладке героя и скрытая, которая делает снимки для арены.

## Как править

- Все поля сцены лежат в объекте `stage`, он передается первым параметром.
- Файлы этой папки подключай только через `createStage` после `loadThree()`: им нужен готовый `window.THREE`.
- Новое оружие: файл в `weapons/swords`, `bows` или `staves` и строка в `weapons/index.js`.
- Новые крылья: файл в `wings/` и строка в `wings/index.js`.
- Свет, колонны, окна: `hall/`. Свечение и размер кадра: `render/`.

<!-- index:start -->

## Папки внутри

- [3D-модель героя](model/README.md)

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [create.js](create.js) | Сцена персонажа: запуск. Сцен две: на странице персонажа и для снимков арены. | 81 |
| [hall/air.js](hall/air.js) | Туман у пола и искры в воздухе. | 42 |
| [hall/banners.js](hall/banners.js) | Знамена. | 101 |
| [hall/braziers.js](hall/braziers.js) | Жаровни. | 64 |
| [hall/columns.js](hall/columns.js) | Колонны и арки. | 100 |
| [hall/environment.js](hall/environment.js) | Окружение: что отражается в металле. | 33 |
| [hall/floor.js](hall/floor.js) | Помост, рунный круг, пол. | 74 |
| [hall/index.js](hall/index.js) | Зал: порядок сборки. | 23 |
| [hall/lights.js](hall/lights.js) | Свет. | 26 |
| [hall/materials.js](hall/materials.js) | Камень и отделка зала. | 15 |
| [hall/rays.js](hall/rays.js) | Лучи света. | 51 |
| [hall/tinted.js](hall/tinted.js) | Окраска в цвет класса. | 10 |
| [hall/window-textures.js](hall/window-textures.js) | Рисунки стекол. | 93 |
| [hall/windows.js](hall/windows.js) | Витраж и узкие окна. | 55 |
| [hero/cloak.js](hero/cloak.js) | Плащ. | 34 |
| [hero/companions.js](hero/companions.js) | Питомец, скакун, дух. | 80 |
| [hero/figure.js](hero/figure.js) | Герой на сцене: картинка с глубиной или 3D-модель, проявление и смена. | 122 |
| [hero/fist-points.js](hero/fist-points.js) | Где у обликов кисти рук: туда вставляется оружие. | 50 |
| [hero/hold-weapon.js](hero/hold-weapon.js) | Оружие и щит в руках. | 81 |
| [hero/load-look.js](hero/load-look.js) | Загрузка картинок облика из папки c. | 35 |
| [hero/planes.js](hero/planes.js) | Общие пластины: из них выдавливаются герой и спутники. | 9 |
| [hero/relief-shader.js](hero/relief-shader.js) | Вставки в шейдер рельефа. | 36 |
| [hero/relief.js](hero/relief.js) | Материал-рельеф: картинка с глубиной. | 44 |
| [kit/blade.js](kit/blade.js) | Форма клинка. | 55 |
| [kit/canvas-texture.js](kit/canvas-texture.js) | Текстуры, нарисованные на холсте. | 49 |
| [kit/dispose.js](kit/dispose.js) | Очистка памяти и слои. | 25 |
| [kit/feather.js](kit/feather.js) | Перо и листок. | 53 |
| [kit/flame.js](kit/flame.js) | Пламя. | 47 |
| [kit/glow.js](kit/glow.js) | Мягкое свечение. | 25 |
| [kit/materials.js](kit/materials.js) | Материалы: металл, свечение, кристалл. | 38 |
| [kit/math.js](kit/math.js) | Короткие помощники: вектор, цвет, случайное число. | 13 |
| [kit/motes.js](kit/motes.js) | Частицы: искры, снег, пыльца. | 72 |
| [kit/rune-textures.js](kit/rune-textures.js) | Руны: столбик и круг. | 67 |
| [kit/shapes.js](kit/shapes.js) | Простые формы: контур, выдавливание, линия, тело вращения. | 56 |
| [kit/shard.js](kit/shard.js) | Осколок кристалла. | 29 |
| [kit/textures.js](kit/textures.js) | Общие текстуры: рисуются один раз при загрузке. | 97 |
| [kit/three.js](kit/three.js) | Библиотека three.js r152. Файлы сцены подключаются после ее загрузки. | 5 |
| [kit/tube.js](kit/tube.js) | Трубка с переменным радиусом. | 37 |
| [paint.js](paint.js) | Цвет класса и яркость по качеству. | 30 |
| [photo/arena.js](photo/arena.js) | Снимки для арены: герой без фона и пустой зал. | 119 |
| [photo/film.js](photo/film.js) | Съемка сцены на обычный холст. | 55 |
| [photo/thumbs.js](photo/thumbs.js) | Миниатюры оружия и крыльев. | 101 |
| [render/bloom.js](render/bloom.js) | Свечение и сборка кадра. | 39 |
| [render/burst.js](render/burst.js) | Вспышка при смене. | 69 |
| [render/compile.js](render/compile.js) | Подготовка шейдеров нового героя без остановки кадров: видеокарта собирает их параллельно, прошлый герой стоит на сцене. | 100 |
| [render/frame.js](render/frame.js) | Кадр: движение и слои. | 90 |
| [render/input.js](render/input.js) | Мышь и перетаскивание. | 60 |
| [render/loop.js](render/loop.js) | Цикл анимации: работает, только пока сцена видна. | 38 |
| [render/open.js](render/open.js) | Первый показ сцены: шейдеры зала, вещей и героя собираются одной пачкой, до этого кадры не рисуются. | 18 |
| [render/post.js](render/post.js) | Холсты и материалы для обработки кадра. | 60 |
| [render/shaders.js](render/shaders.js) | Шейдеры свечения и сборки кадра. | 73 |
| [render/shadow.js](render/shadow.js) | Тень героя на нем самом: ключевой свет, одна карта теней на кадр. Включается только для модели. | 51 |
| [render/size.js](render/size.js) | Размер холста и место героя. | 47 |
| [show-look.js](show-look.js) | Показать набор: сравнить с прошлым и перестроить только изменившееся. | 141 |
| [stage.js](stage.js) | Все поля сцены. Объект stage передается первым параметром в функции сцены. | 82 |
| [weapons/bows/falcon-gaze.js](weapons/bows/falcon-gaze.js) | Лук «Взор сокола». g - куда строить, c - цвет. | 51 |
| [weapons/bows/forest-whisper.js](weapons/bows/forest-whisper.js) | Лук «Шепот леса». g - куда строить, c - цвет. | 68 |
| [weapons/bows/moon-shadow.js](weapons/bows/moon-shadow.js) | Лук «Лунная тень». g - куда строить, c - цвет. | 60 |
| [weapons/bows/parts.js](weapons/bows/parts.js) | Плечи лука, тетива, стрела. | 51 |
| [weapons/bows/solar-string.js](weapons/bows/solar-string.js) | Лук «Солнечная тетива». g - куда строить, c - цвет. | 48 |
| [weapons/bows/storm-petrel.js](weapons/bows/storm-petrel.js) | Лук «Буревестник». g - куда строить, c - цвет. | 54 |
| [weapons/index.js](weapons/index.js) | Оружие: выбор постройки и аура. Новое оружие: файл в swords, bows или staves и строка в BUILDERS. | 67 |
| [weapons/shield.js](weapons/shield.js) | Щит воина. | 118 |
| [weapons/staves/dawn-staff.js](weapons/staves/dawn-staff.js) | Посох «Посох рассвета». g - куда строить, c - цвет. | 52 |
| [weapons/staves/eye-of-storm.js](weapons/staves/eye-of-storm.js) | Посох «Око бури». g - куда строить, c - цвет. | 86 |
| [weapons/staves/first-flame.js](weapons/staves/first-flame.js) | Посох «Первое пламя». g - куда строить, c - цвет. | 58 |
| [weapons/staves/heart-of-winter.js](weapons/staves/heart-of-winter.js) | Посох «Сердце зимы». g - куда строить, c - цвет. | 41 |
| [weapons/staves/shaft.js](weapons/staves/shaft.js) | Древко посоха и покачивания. | 43 |
| [weapons/staves/voice-of-void.js](weapons/staves/voice-of-void.js) | Посох «Глас Бездны». g - куда строить, c - цвет. | 46 |
| [weapons/swords/crimson-harvest.js](weapons/swords/crimson-harvest.js) | Меч «Багровая жатва». g - куда строить, c - цвет. | 70 |
| [weapons/swords/hilt.js](weapons/swords/hilt.js) | Рукоять меча и руны на клинке. | 46 |
| [weapons/swords/ice-echo.js](weapons/swords/ice-echo.js) | Меч «Ледяное эхо». g - куда строить, c - цвет. | 55 |
| [weapons/swords/kings-executioner.js](weapons/swords/kings-executioner.js) | Меч «Палач королей». g - куда строить, c - цвет. | 59 |
| [weapons/swords/lion-oath.js](weapons/swords/lion-oath.js) | Меч «Клятва Льва». g - куда строить, c - цвет. | 60 |
| [weapons/swords/thunderer.js](weapons/swords/thunderer.js) | Меч «Громовержец». g - куда строить, c - цвет. | 83 |
| [wings/arm.js](wings/arm.js) | Линия руки крыла. | 16 |
| [wings/crystal.js](wings/crystal.js) | Кристальные крылья. | 56 |
| [wings/dragon-membrane.js](wings/dragon-membrane.js) | Перепонка драконьего крыла и ее жилы. | 83 |
| [wings/dragon.js](wings/dragon.js) | Драконьи крылья: пальцы, перепонка, когти. | 86 |
| [wings/feather-parts.js](wings/feather-parts.js) | Ряд перьев и их материалы. | 91 |
| [wings/feather.js](wings/feather.js) | Перьевые крылья: ночные, светлые, огненные. | 67 |
| [wings/index.js](wings/index.js) | Крылья: пара, цвет ауры, взмахи. | 39 |

## Берет из

[Общее ядро](../core/README.md)

## Нужна для

[Первый экран героя](../character/features/hero-screen/README.md), [Показ боя](../duel/features/arena/README.md), [3D-предмет первого экрана](../planner/features/hero/scene3d/README.md)
<!-- index:end -->
