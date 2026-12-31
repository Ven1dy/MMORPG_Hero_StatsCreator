# 3D-сцена героя

Зал, герой, оружие, крылья и спутники на Three.js. Сцен четыре: на вкладке героя, в планировщике, мастерские ремесел и скрытая, которая делает снимки для арены.

## Как править

- Все поля сцены лежат в объекте `stage`, он передается первым параметром.
- Сцену подключай через `loadStage()` из `load.js`. `window.THREE` загружает `kit/three.js`, его ждут все модули папки.
- Новое оружие: файл в `weapons/swords`, `bows` или `staves` и строка в `weapons/index.js`.
- Вещи планировщика, щиты, украшения и духи: `forge/`, список в `forge/index.js`. Питомцы и скакуны: `beasts/`. После правки сними иконки заново: [tools/art](../../tools/art/README.md).
- Место питомца и скакуна: `PLACES` в `hero/companions.js`. Наклон оружия в руке: `hero/hold-weapon.js`.
- Зверь - генератор: `yield` между частями. Функция из `BEASTS` с аргументами `g, k` строит его сразу, `growBeast(имя, g, k, rest)` - с паузами.
- Мастерские ремесел: `workshop/`, своя легкая сцена без зала и героя.
- Просмотр одной модели на помосте: `viewer/`. Им пользуются окно вещи и боссы.
- Новые крылья: файл в `wings/` и строка в `wings/index.js`.
- Свет, колонны, окна: `hall/`. Свечение и размер кадра: `render/`.
- Размеры помоста: `hall/podium.js`, от них зависят тени, отражение и камень.
- Первый показ: `render/open.js` открывает сцену, когда готовы зал, герой, оружие и щит. Крылья, питомец, скакун и дух (`LATE` в `stage.js`) строятся после этого в `hero/late.js`.
- Новый вид материала доспеха (другая сторона, картинка, `alphaTest`) добавь в `hero/samples.js`: его шейдер соберется, пока строится модель. Без этого сцена откроется позже.
- Снимок `#cimg` стоит на месте героя: его размер в `character/features/hero-screen/controls.css` связан с камерой сцены.

## Как рисуется кадр

1. `render/turns.js` решает, что обновить в этом кадре. Герой рисуется каждый кадр, зал - только после сдвига камеры, отражение - через кадр, карты теней - по очереди.
2. Слои камеры перечислены в `render/layers.js`. Неподвижная деталь зала лежит в `STILL`, прозрачная и движущаяся - в `LIVE`: ее туда переносит `hall/index.js`.
3. `render/backdrop.js` хранит картинку зала и отражение, шейдер `COPY_SHADER` складывает их, поверх рисуются герой, огонь, лучи и слой пола.
4. Холст со сглаживанием собирается один раз за кадр. Несколько проходов подряд в такой холст запускай через `drawSteps()` из `render/steps.js`: после каждого лишнего прохода three копирует холст целиком.

Тени:

- На герое и спутниках: карта ключевого света, `render/shadow.js`. Отбрасывают ее детали с `castShadows()`.
- На полу и помосте: силуэты из `render/silhouette.js`, их накладывает `hall/floor-light.js` поверх рунного круга. Силуэт от света витража есть при `effects` 1 и 2, от жаровен - только при 2.
- Затемнение под ногами, копытами и лапами: карта касаний там же, работает при любой графике.
- Деталь отбрасывает тень на пол, если `markCasters()` добавил ей слой `CASTER`: прозрачные и светящиеся детали пропускаются.

Смена качества графики не меняет число ламп и текст шейдеров, поэтому применяется без сборки. Новый эффект для части ступеней включай величиной или `visible`, а не новой лампой.

<!-- index:start -->

## Папки внутри

- [Живая арена](arena/README.md)
- [Мировые боссы](bosses/README.md)
- [3D-модель героя](model/README.md)
- [Движение героя](motion/README.md)
- [Просмотр 3D-модели](viewer/README.md)
- [3D-мастерские ремесел](workshop/README.md)

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [beasts/bear.js](beasts/bear.js) | Медведь: бурый, стоит на четырех лапах. Ошейник с камнем, с высоких ступеней латы на плечах и шипы на горбу. | 35 |
| [beasts/fox.js](beasts/fox.js) | Лис: сидит, обернув лапы хвостом. Ошейник с камнем, с высоких ступеней наплечники и гребень. | 36 |
| [beasts/griffin.js](beasts/griffin.js) | Грифон: голова, грудь, крылья и передние лапы орла, тело и хвост льва. | 93 |
| [beasts/hawk.js](beasts/hawk.js) | Ястреб: сидит на камне, приоткрыв крылья. Ошейник с камнем, с высоких ступеней нагрудник, венец и щитки крыльев. | 58 |
| [beasts/horse.js](beasts/horse.js) | Боевой конь: гнедая шерсть, черные ноги, грива и хвост. | 50 |
| [beasts/index.js](beasts/index.js) | Звери: питомцы и скакуны. Ключ - имя из данных спутников. | 43 |
| [beasts/mount-antlers.js](beasts/mount-antlers.js) | Рога оленя: ствол дугой, отростки вперед и корона наверху. | 38 |
| [beasts/mount-armor.js](beasts/mount-armor.js) | Украшения скакуна по ступеням качества: налобник, нагрудник, латы крупа, камни, руны и шипы. | 75 |
| [beasts/mount-bag.js](beasts/mount-bag.js) | Накопитель деталей скакуна: все части складываются в одну сетку с одним материалом. Цвет, шероховатость, металл и свечение лежат в вершинах, поэтому зверь рисуется за один вызов. | 146 |
| [beasts/mount-dress.js](beasts/mount-dress.js) | Полный набор снаряжения лошади по качеству: общее для коня, единорога и пегаса. | 19 |
| [beasts/mount-field.js](beasts/mount-field.js) | Быстрая функция расстояния для крупных зверей: формы хранятся числами, далекие отбрасываются по охватывающему шару. Замена blend() из model/sculpt-forms.js, результат понимает sculpt(). | 136 |
| [beasts/mount-forms.js](beasts/mount-forms.js) | Заготовки для лепки скакунов: нога с суставами, место на голове, посадка деталей на поверхность. | 70 |
| [beasts/mount-griffin-body.js](beasts/mount-griffin-body.js) | Тело грифона: львиный корпус с задними лапами, орлиная грудь, шея и голова с клювом. | 92 |
| [beasts/mount-hoof.js](beasts/mount-hoof.js) | Копыта: цельное у коня, раздвоенное у оленя. | 40 |
| [beasts/mount-horn.js](beasts/mount-horn.js) | Витой рог единорога. | 35 |
| [beasts/mount-horse-body.js](beasts/mount-horse-body.js) | Тело лошади: общее для коня, единорога и пегаса. Поза: шея дугой, передняя нога поднята. | 79 |
| [beasts/mount-horse-head.js](beasts/mount-horse-head.js) | Голова лошади: череп, челюсть, ноздри, глаза и уши. Местные координаты: начало у затылка, z вдоль носа, y ко лбу. | 62 |
| [beasts/mount-mane.js](beasts/mount-mane.js) | Грива, челка, хвост и щетки над копытами: пряди-геометрия. | 107 |
| [beasts/mount-material.js](beasts/mount-material.js) | Материал скакуна: ворс, цвет и металл из вершин. Дыхание, наклон шеи, хвост и крылья двигает видеокарта. | 112 |
| [beasts/mount-plumage.js](beasts/mount-plumage.js) | Перья на теле: ряды чешуей внахлест по шее и груди грифона. | 40 |
| [beasts/mount-ruff.js](beasts/mount-ruff.js) | Косматый воротник: пряди вокруг шеи оленя. | 25 |
| [beasts/mount-shell.js](beasts/mount-shell.js) | Накладки по телу: ткань, пластины и ремни ложатся на зверя лучами снаружи и не проваливаются внутрь. | 75 |
| [beasts/mount-skin.js](beasts/mount-skin.js) | Шкура скакуна: сетка по функции расстояния кусками разной подробности и раскраска вершин. Куски берут одну и ту же поверхность и перекрываются, поэтому стыков не видно. Готовая шкура запоминается. Между кусками - yield: постройку можно растянуть на несколько кадров. | 65 |
| [beasts/mount-stag-body.js](beasts/mount-stag-body.js) | Тело лесного оленя: стройные ноги, высокая шея, узкая морда. | 64 |
| [beasts/mount-stud.js](beasts/mount-stud.js) | Камень в оправе и шип: мелкие украшения снаряжения скакуна. | 19 |
| [beasts/mount-tack.js](beasts/mount-tack.js) | Снаряжение скакуна: чепрак, седло со стременами, подпруга, нагрудный ремень, уздечка с поводом. | 96 |
| [beasts/mount-talons.js](beasts/mount-talons.js) | Орлиные пальцы с когтями и львиные когти. | 28 |
| [beasts/mount-wing.js](beasts/mount-wing.js) | Крылья пегаса и грифона: рука, маховые перья веером и ряды кроющих перьев внахлест. | 77 |
| [beasts/pegasus.js](beasts/pegasus.js) | Пегас: белый конь с поднятыми крыльями, золотистая грива. | 35 |
| [beasts/pet-bear-coat.js](beasts/pet-bear-coat.js) | Шкура бурого медведя: стоит на четырех лапах, горб на лопатках, голова ниже холки. Строится один раз и запоминается. | 111 |
| [beasts/pet-coat.js](beasts/pet-coat.js) | Материал питомца: один на шкуру, доспех и свет. Все различия хранятся в вершинах. color: обычный цвет, больше 1 - свечение. skin: [шероховатость, металл, рельеф, вертикаль]. Рельеф > 0 - шерсть, < 0 - чешуя (у металла и ниже -1 - зерно и царапины). Вертикаль 1 - шерсть растет вниз, 0 - вдоль тела. | 137 |
| [beasts/pet-forms.js](beasts/pet-forms.js) | Формы питомцев для лепки поверх sculpt-forms.js и поиск точки на вылепленной поверхности. | 48 |
| [beasts/pet-fox-coat.js](beasts/pet-fox-coat.js) | Шкура лиса: сидит, хвост обернут вокруг лап. Рыжий, белая грудь, темные чулки. Строится один раз и запоминается. | 101 |
| [beasts/pet-fur.js](beasts/pet-fur.js) | Пряди шерсти, перья и чешуйки поверх вылепленной шкуры: клинья из четырех граней, растут внахлест. | 95 |
| [beasts/pet-gear.js](beasts/pet-gear.js) | Снаряжение питомца: ошейник, камень в оправе, пластина по форме тела, шип. Цвета берутся из материалов качества k. | 147 |
| [beasts/pet-harness.js](beasts/pet-harness.js) | Сбруя четвероногого питомца по ступени украшений k.g: ошейник с камнем, подпруга, щиток на груди, наплечники, гребень на спине. Размеры и места приходят в spec, форма ложится на тело f. | 75 |
| [beasts/pet-hawk-coat.js](beasts/pet-hawk-coat.js) | Ястреб: лепка тела, головы и камня, окрас и мелкое перо. Крылья собирает pet-hawk-wing.js. | 116 |
| [beasts/pet-hawk-wing.js](beasts/pet-hawk-wing.js) | Приоткрытое крыло ястреба: плечо, веер маховых перьев и ряды кроющих. s = 1 - левое крыло, -1 - правое. | 59 |
| [beasts/pet-head.js](beasts/pet-head.js) | Части морды, общие для зверей: ухо с раковиной, глаз, нос. | 66 |
| [beasts/pet-mesh.js](beasts/pet-mesh.js) | Куски шкуры питомца и их склейка в одну сетку. Кусок: { pos, nor, col, skin, ix } - обычные массивы, цвет линейный. Цвета вершин описаны в pet-coat.js. | 118 |
| [beasts/pet-quill.js](beasts/pet-quill.js) | Маховые и рулевые перья питомцев: выгнутая пластина со стержнем, полосами и вырезом у конца. И веер таких перьев. | 65 |
| [beasts/pet-wolf-coat.js](beasts/pet-wolf-coat.js) | Шкура волка: лепка тела, головы и хвоста, окрас и пряди. Строится один раз и запоминается. | 121 |
| [beasts/pet-wyvern-coat.js](beasts/pet-wyvern-coat.js) | Дракончик: лепка тела, шеи, хвоста и головы, чешуя, брюшные щитки, шипы и рога. Крылья - в pet-wyvern-wing.js. | 148 |
| [beasts/pet-wyvern-wing.js](beasts/pet-wyvern-wing.js) | Крыло дракончика: кость с когтем, четыре пальца и перепонка между ними. s = 1 - левое крыло, -1 - правое. | 81 |
| [beasts/stag.js](beasts/stag.js) | Лесной олень: бурая шерсть, косматая шея, ветвистые рога. | 76 |
| [beasts/unicorn.js](beasts/unicorn.js) | Единорог: белая шерсть, серебристая грива с отсветом качества, витой рог. | 56 |
| [beasts/wolf.js](beasts/wolf.js) | Волк: серый, стоит, чуть опустив голову. Ошейник с камнем, с высоких ступеней наплечники и шипы на холке. | 38 |
| [beasts/wyvern.js](beasts/wyvern.js) | Дракончик: сидит на задних лапах, крылья полураскрыты, хвост обернут вокруг. Ошейник, нагрудник, латы на крыльях. | 43 |
| [create.js](create.js) | Сцена персонажа: запуск. Сцен героя три: на странице персонажа, в планировщике и для снимков арены. Мастерские ремесел: workshop/index.js. | 89 |
| [forge/blades.js](forge/blades.js) | Клинки и древковое оружие. Каждая функция строит вещь в группе g: хват в начале координат, острие вверх. | 139 |
| [forge/charms.js](forge/charms.js) | Обереги: клевер и перо. Голова волка лежит в relic-wolf.js. | 136 |
| [forge/eyes.js](forge/eyes.js) | Глаза и артефакты: глаз в веках, глаз зверя в змеином кольце, звезда-компас, вихрь. | 140 |
| [forge/forged.js](forge/forged.js) | Вещь кузницы нужного вида и качества отдельной группой. | 15 |
| [forge/guns.js](forge/guns.js) | Огнестрел: пистолет, мушкет, бомбарда. | 43 |
| [forge/index.js](forge/index.js) | Все вещи кузницы: имя рисунка из img/gear/icon -> постройка f(g, k). | 49 |
| [forge/jewel-beast.js](forge/jewel-beast.js) | Глаз зверя: кольцо из чешуйчатой змеи держит глаз, когти впиваются в оправу. | 77 |
| [forge/jewel-eye.js](forge/jewel-eye.js) | Глаз: радужка с волокнами, узкий зрачок, стеклянный купол. | 44 |
| [forge/jewel-parts.js](forge/jewel-parts.js) | Верстак ювелира: собирает детали вещи в один предмет на материал, считает мягкие и острые ребра, патину и тени в углублениях. | 149 |
| [forge/jewel-shapes.js](forge/jewel-shapes.js) | Формы ювелира: профиль вдоль линии, багет по контуру, чаша, звено цепи, бусины, штрих. | 119 |
| [forge/jewel-stones.js](forge/jewel-stones.js) | Камни: огранка с игрой граней, гладкий шар, капля, оправа с когтями, розетка для спинки. | 124 |
| [forge/jewel-tree.js](forge/jewel-tree.js) | Медальон с деревом: ветви и корни растут от ствола, на концах листья. | 58 |
| [forge/jewelry.js](forge/jewelry.js) | Украшения: амулет на цепи, серьга с каплей, перстень с камнем в когтях. | 137 |
| [forge/magic.js](forge/magic.js) | Магическое оружие: посох и жезл. | 42 |
| [forge/named.js](forge/named.js) | Именное оружие с вкладки героя: какие модели берут высокие качества. | 19 |
| [forge/parts.js](forge/parts.js) | Детали, общие для многих вещей: рукоять, древко, камень, кольца, звенья. | 118 |
| [forge/ranged.js](forge/ranged.js) | Стрелковое и метательное оружие: лук, арбалет, праща, диски. | 73 |
| [forge/relic-chalice.js](forge/relic-chalice.js) | Реликвия: кубок с жидкостью, камнями и ручками. | 101 |
| [forge/relic-crown.js](forge/relic-crown.js) | Реликвия: корона с зубцами и камнями. | 117 |
| [forge/relic-gems.js](forge/relic-gems.js) | Граненый камень в оправе для реликвий, оберегов и колец духов. | 41 |
| [forge/relic-hourglass.js](forge/relic-hourglass.js) | Реликвия: песочные часы. Две стеклянные колбы, песок цвета камня, точеные стойки. | 116 |
| [forge/relic-parts.js](forge/relic-parts.js) | Общие приемы реликвий, оберегов и духов: лепка с темными впадинами, тело вращения с рельефом, лента, оправа. | 159 |
| [forge/relic-scroll.js](forge/relic-scroll.js) | Реликвия: свиток в узорном тубусе. Край пергамента выходит из прорези и закручивается. | 109 |
| [forge/relic-skull.js](forge/relic-skull.js) | Реликвия: череп. Кость слеплена одним телом, зубы и венец отдельно. | 150 |
| [forge/relic-wolf.js](forge/relic-wolf.js) | Оберег: голова волка. Морда и шерсть слеплены одним телом, глаза - камни. | 88 |
| [forge/relics.js](forge/relics.js) | Реликвии: кубок, корона, часы, свиток, череп. Каждая постройка лежит в своем файле relic-*.js. | 8 |
| [forge/shields.js](forge/shields.js) | Щиты кузницы. Обычный щит воина - weapons/shield.js. | 104 |
| [forge/spirit-ice.js](forge/spirit-ice.js) | Дух льда: парящий кристалл с лицом, гребнем и осколками вокруг. | 80 |
| [forge/spirit-light.js](forge/spirit-light.js) | Дух света: маленькое солнце-страж. Шлем с прорезью, два венца лучей и нимб. | 50 |
| [forge/spirit-parts.js](forge/spirit-parts.js) | Общее для духов: светящееся тело из стихии, глаза, орбитальные кольца, движение. | 122 |
| [forge/spirit-wind.js](forge/spirit-wind.js) | Дух ветра: вихрь из лент вокруг ядра с глазами. | 54 |
| [forge/spirits.js](forge/spirits.js) | Духи: огонь и тьма из мягкого тела, остальные лежат в spirit-ice.js, spirit-wind.js и spirit-light.js. | 92 |
| [forge/talismans.js](forge/talismans.js) | Талисманы: рунная пластина, граненый ромб, медальон с деревом. | 105 |
| [forge/tiers.js](forge/tiers.js) | Из чего сделана вещь каждого качества: сталь, отделка, дерево, камень. | 88 |
| [hall/air.js](hall/air.js) | Туман у пола и искры в воздухе. | 56 |
| [hall/banners.js](hall/banners.js) | Знамена. | 101 |
| [hall/braziers.js](hall/braziers.js) | Жаровни. | 71 |
| [hall/columns.js](hall/columns.js) | Колонны и арки. | 100 |
| [hall/environment.js](hall/environment.js) | Окружение: что отражается в металле. | 33 |
| [hall/floor-light-shader.js](hall/floor-light-shader.js) | Шейдер света и теней пола. Результат: цвет - добавленный свет, прозрачность - во сколько раз темнее пол под ним. | 66 |
| [hall/floor-light.js](hall/floor-light.js) | Свет и тени пола одним прозрачным слоем поверх помоста и зала: узор витража, отсветы жаровен и оружия, тень героя и затемнение там, где он касается пола. | 98 |
| [hall/floor.js](hall/floor.js) | Помост, рунный круг, пол. | 78 |
| [hall/index.js](hall/index.js) | Зал: порядок сборки. | 35 |
| [hall/lights.js](hall/lights.js) | Свет. | 27 |
| [hall/materials.js](hall/materials.js) | Камень и отделка зала. | 15 |
| [hall/occluders.js](hall/occluders.js) | Невидимые заслонки. Неподвижный зал приходит в кадр готовой картинкой без глубины, поэтому помост и колонны рисуются еще раз без цвета: они закрывают огонь, туман и все, что опустилось ниже помоста. | 27 |
| [hall/podium.js](hall/podium.js) | Размеры помоста: герой, питомец и скакун стоят на нем целиком. Высоты: верх помоста, ступень, пол зала. | 8 |
| [hall/rays.js](hall/rays.js) | Лучи света от витража: полосы с плывущей пылью. | 100 |
| [hall/tinted.js](hall/tinted.js) | Окраска в цвет класса. | 10 |
| [hall/window-textures.js](hall/window-textures.js) | Рисунки стекол. | 93 |
| [hall/windows.js](hall/windows.js) | Витраж и узкие окна. | 57 |
| [hero/companions.js](hero/companions.js) | Питомец, скакун и дух рядом с героем: 3D-модели зверей и духов качества вещи. | 69 |
| [hero/figure.js](hero/figure.js) | Герой на сцене: сборка 3D-модели, проявление и смена. | 90 |
| [hero/hold-weapon.js](hero/hold-weapon.js) | Оружие и щит в руках: место, наклон и размер. | 78 |
| [hero/late.js](hero/late.js) | Крылья, питомец, скакун и дух: строятся после героя и по одному появляются на открытой сцене. | 54 |
| [hero/parts.js](hero/parts.js) | Части вокруг героя: оружие, щит, крылья, дух, питомец, скакун. Перестраивается только изменившаяся. | 116 |
| [hero/samples.js](hero/samples.js) | Образцы материалов доспеха: по ним шейдеры собираются, пока строится сама модель. | 38 |
| [kit/blade.js](kit/blade.js) | Форма клинка. | 55 |
| [kit/canvas-texture.js](kit/canvas-texture.js) | Текстуры, нарисованные на холсте. | 49 |
| [kit/dispose.js](kit/dispose.js) | Очистка памяти и слои. | 24 |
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
| [kit/three.js](kit/three.js) | Библиотека three.js r152. Файлы сцены выполняются после ее загрузки. | 6 |
| [kit/tube.js](kit/tube.js) | Трубка с переменным радиусом. | 37 |
| [load.js](load.js) | Загрузка модулей сцены героя: единственный файл папки, который можно импортировать сразу. | 8 |
| [paint.js](paint.js) | Цвет класса и яркость по качеству. | 42 |
| [photo/arena.js](photo/arena.js) | Снимки для арены: герой без фона и пустой зал. | 120 |
| [photo/film.js](photo/film.js) | Съемка сцены на обычный холст. | 56 |
| [render/backdrop.js](render/backdrop.js) | Фон кадра: неподвижный зал и отражение героя под помостом. | 59 |
| [render/bloom.js](render/bloom.js) | Свечение и сборка кадра. | 44 |
| [render/breather.js](render/breather.js) | Паузы в долгой работе: браузер успевает нарисовать кадр и ответить на действия. | 18 |
| [render/burst.js](render/burst.js) | Вспышка при смене. | 69 |
| [render/compile-queue.js](render/compile-queue.js) | Очередь отправки шейдеров видеокарте. Пока она разбирает отправленное, любой вопрос к ней останавливает страницу, поэтому следующий шейдер уходит, только когда почти все прошлые уже приняты. | 70 |
| [render/compile.js](render/compile.js) | Подготовка шейдеров без остановки кадров: видеокарта собирает их параллельно, на экране стоит то, что уже готово. | 148 |
| [render/frame.js](render/frame.js) | Кадр: движение и слои. | 101 |
| [render/input.js](render/input.js) | Мышь и перетаскивание. | 58 |
| [render/layers.js](render/layers.js) | Слои сцены героя: что рисуется в каждом проходе кадра. | 26 |
| [render/loop.js](render/loop.js) | Цикл анимации: работает, только пока сцена видна. | 47 |
| [render/open.js](render/open.js) | Первый показ сцены: зал, герой, оружие и щит. Крылья, дух и звери появляются уже на открытой сцене. | 41 |
| [render/pace.js](render/pace.js) | Плавность: если видеокарта не успевает, картинка рисуется меньшим числом точек. | 47 |
| [render/post.js](render/post.js) | Холсты и материалы для обработки кадра. | 66 |
| [render/shaders.js](render/shaders.js) | Шейдеры свечения и сборки кадра. | 90 |
| [render/shadow.js](render/shadow.js) | Тень героя на нем самом: ключевой свет, одна карта теней на кадр. Включается только для модели. | 96 |
| [render/silhouette.js](render/silhouette.js) | Тени на полу. Пол плоский, поэтому карта глубины не нужна: хватает силуэта героя со стороны света. Силуэтов три, они лежат рядом в одной картинке: свет витража и две жаровни. Отдельно хранится карта касаний: как близко к полу висит каждая деталь. | 153 |
| [render/size.js](render/size.js) | Размер холста и место героя. | 67 |
| [render/steps.js](render/steps.js) | Рисование в сглаженный холст в несколько проходов. | 25 |
| [render/turns.js](render/turns.js) | Очередь обновления: что, кроме героя, рисуется в кадре с номером n. | 12 |
| [render/twin.js](render/twin.js) | Копия материала для сборки шейдера и признак вида шейдера у детали. | 21 |
| [render/warm.js](render/warm.js) | Сборка шейдеров по образцам материалов: обработка кадра и карта теней готовы до первого кадра. | 32 |
| [show-look.js](show-look.js) | Показать набор: сравнить с прошлым и перестроить только изменившееся. | 27 |
| [stage.js](stage.js) | Все поля сцены. Объект stage передается первым параметром в функции сцены. | 107 |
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
| [wings/feather-parts.js](wings/feather-parts.js) | Ряд перьев и их материалы. | 93 |
| [wings/feather.js](wings/feather.js) | Перьевые крылья: ночные, светлые, огненные. | 67 |
| [wings/index.js](wings/index.js) | Крылья: пара, цвет ауры, взмахи. | 39 |

## Берет из

[Общее ядро](../core/README.md)

## Нужна для

[Первый экран героя](../character/features/hero-screen/README.md), [Показ боя](../duel/features/arena/README.md), [Окно вещи в 3D](../item3d/README.md), [3D-предмет первого экрана](../planner/features/hero/scene3d/README.md), [Детали интерфейса планировщика](../planner/ui/README.md), [Эффекты 3D-боя](arena/fx/README.md), [Места боя](arena/themes/README.md)
<!-- index:end -->
