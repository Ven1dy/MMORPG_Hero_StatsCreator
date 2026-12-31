/**
 * Разметка раздела «Мои сборки». Поле имени и поле текста стоят здесь, чтобы перерисовка их не стирала.
 */
import { NAME_LENGTH } from './clean.js';

export const buildsTemplate = `<section class="band cband">
    <div class="in">
      <h2>Мои сборки</h2>
      <p class="lead">Сборка запоминает класс, расу, уровень, качество и все вещи с их характеристиками. Сохрани несколько и сравни их между собой.</p>
      <form class="bldnew" id="bldform">
        <label for="bldname">Имя новой сборки</label>
        <input id="bldname" type="text" maxlength="${NAME_LENGTH}" autocomplete="off" placeholder="Например, танк для рейда">
        <button class="btn main" type="submit" data-c="bld:save">Сохранить то, что надето</button>
        <button class="btn" type="button" data-c="bll:here:form">Скопировать ссылку на героя</button>
        <button class="btn" type="button" data-c="bld:paste">Вставить из текста</button>
      </form>
      <div class="bldmsg">
        <p id="bldmsg" role="status"></p>
        <button class="btn" type="button" id="bldundo" data-c="bld:undo" hidden>Отменить</button>
      </div>
      <div class="bldbox" id="bldbox" hidden>
        <label for="bldta" id="bldtal">Текст сборки</label>
        <textarea id="bldta" rows="4" spellcheck="false"></textarea>
        <div>
          <button class="btn main" type="button" id="bldapply" data-c="bld:apply">Добавить сборку</button>
          <button class="btn" type="button" data-c="bld:close">Закрыть</button>
        </div>
      </div>
      <ul class="bldlist" id="bldlist">
      </ul>
      <div id="bldcmp" hidden>
        <h3 class="bldh">Сравнить две сборки</h3>
        <div class="bldpick">
          <label>Сборка А <select id="blda"></select></label>
          <label>Сборка Б <select id="bldb"></select></label>
        </div>
        <div class="bldwrap" id="bldtab" tabindex="0" role="region" aria-label="Сравнение двух сборок">
        </div>
      </div>
    </div>
  </section>`;
