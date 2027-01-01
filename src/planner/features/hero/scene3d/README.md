# 3D-предмет первого экрана

Меч, щит или амулет на Three.js. Все поля сцены лежат в объекте `view`, он передается первым параметром.

## Как править

- Новая деталь предмета: `items/`. Чем выше качество `q`, тем больше деталей.
- Металл и камень: `materials.js`.
- Первый кадр и повторы: `frame.js`.
- Шейдеры собираются в фоне до показа предмета: `prepare` в `create.js`. Рисовать новый предмет раньше нельзя, первый кадр остановит страницу.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [backdrop/shader.js](backdrop/shader.js) | Шейдеры фона. | 140 |
| [backdrop/view.js](backdrop/view.js) | Фон: небо, луна, горы, туман, замок. | 34 |
| [create.js](create.js) | 3D-сцена первого экрана: запуск. | 90 |
| [dust/shader.js](dust/shader.js) | Шейдеры искр. | 40 |
| [dust/view.js](dust/view.js) | Искры вокруг предмета. | 32 |
| [environment.js](environment.js) | Окружение: что отражается в металле. | 34 |
| [frame.js](frame.js) | Кадр: размер, движение, отрисовка. | 104 |
| [input.js](input.js) | Мышь, перетаскивание, размер окна. | 44 |
| [items/amulet.js](items/amulet.js) | Амулет. | 127 |
| [items/shield-shape.js](items/shield-shape.js) | Форма щита: контур и выпуклая поверхность. | 74 |
| [items/shield.js](items/shield.js) | Щит. | 136 |
| [items/sword.js](items/sword.js) | Меч. | 127 |
| [kit/blade.js](kit/blade.js) | Форма клинка. | 63 |
| [kit/geometry.js](kit/geometry.js) | Построение форм: контуры, выдавливание, граненый камень. | 70 |
| [kit/helpers.js](kit/helpers.js) | Мелочи three.js: вектор, цвет, очистка памяти. | 20 |
| [kit/mesh.js](kit/mesh.js) | Детали предмета и свечение. | 46 |
| [kit/rune-textures.js](kit/rune-textures.js) | Руны: столбик и круг. | 68 |
| [kit/textures.js](kit/textures.js) | Текстуры рисуются на холсте при запуске. | 61 |
| [materials.js](materials.js) | Материалы предмета по качествам. | 54 |
| [show-item.js](show-item.js) | Сборка предмета: материалы, свет, круги и осколки вокруг. | 89 |
| [view.js](view.js) | Все поля сцены. Объект view передается первым параметром в функции сцены. | 64 |

## Берет из

[Общее ядро](../../../../core/README.md), [Планировщик](../../../README.md), [Данные планировщика](../../../data/README.md), [3D-сцена героя](../../../../stage3d/README.md)

## Нужна для

[Предмет выбранного качества](../README.md)
<!-- index:end -->
