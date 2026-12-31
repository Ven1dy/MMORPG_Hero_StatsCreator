# Показ боя

Холст с залом и героями, полоски здоровья, вспышки, числа, кнопки боя.

## Как править

- Рисование по частям: файлы `draw-*.js`.
- Как событие журнала превращается в эффект: `fight-events.js`.

<!-- index:start -->

## Файлы

| Файл | Что внутри | Строк |
| --- | --- | ---: |
| [arena-state.js](arena-state.js) | Состояние показа боя. | 29 |
| [camera.js](camera.js) | Камера арены. | 34 |
| [canvas.js](canvas.js) | Холст арены: перо, размер, перевод метров в пиксели. | 36 |
| [draw-effects.js](draw-effects.js) | Вспышки: попадание, ледяная волна, рывок. | 57 |
| [draw-frame.js](draw-frame.js) | Один кадр боя: порядок слоев. | 83 |
| [draw-hero.js](draw-hero.js) | Герой на арене: тело, взмах крыльев, наклон при ударе. | 46 |
| [draw-numbers.js](draw-numbers.js) | Всплывающие числа. | 27 |
| [draw-room.js](draw-room.js) | Зал арены. | 42 |
| [draw-shots.js](draw-shots.js) | Дуга меча и все, что летит. | 92 |
| [draw-status.js](draw-status.js) | Знаки на герое: тень, лед, оглушение, щит, чтение умения. | 92 |
| [draw-still.js](draw-still.js) | Арена до боя. | 38 |
| [fight-events.js](fight-events.js) | Журнал боя -> числа и вспышки на экране. | 53 |
| [hud.css](hud.css) | Полосы здоровья и маны над ареной | 139 |
| [hud.js](hud.js) | Полоски здоровья, маны и время боя. | 39 |
| [photo-stage.js](photo-stage.js) | Снимки героев и зала из скрытой 3D-сцены. | 90 |
| [playback.js](playback.js) | Показ боя: старт, пауза, итог. | 120 |
| [style.css](style.css) | Арена: холст, надписи и кнопки боя | 142 |
| [template.js](template.js) | Разметка арены: бойцы по бокам, холст и кнопки боя. | 39 |

## Берет из

[Данные героя](../../../character/data/README.md), [Общее ядро](../../../core/README.md), [Вкладка «Арена»](../../README.md), [Расчет боя](../../engine/README.md), [Проверка на тысячах боев](../tests/README.md), [3D-сцена героя](../../../stage3d/README.md)

## Нужна для

[Вкладка «Арена»](../../README.md), [Панели бойцов](../fighters/README.md), [Проверка на тысячах боев](../tests/README.md), [Мастерская](../workshop/README.md)
<!-- index:end -->
