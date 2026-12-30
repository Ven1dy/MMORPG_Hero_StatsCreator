/**
 * Разметка раздела «Карта баланса».
 */

export const balanceMapTemplate = `<section class="band cband">
    <div class="in">
      <h2>Карта баланса</h2>
      <p class="lead">Каждый класс против каждого, оба люди в одинаковом шмоте. Цвет клетки - кто выигрывает, число - как часто. Чем ближе к 50%, тем честнее.</p>
      <div class="frame dmap" id="dmap">
      </div>
      <div class="dka">
        <button class="btn main" id="dmapgo"><span>Посчитать карту</span></button>
        <p class="dv" id="dmv">
        </p>
      </div>
    </div>
  </section>`;
