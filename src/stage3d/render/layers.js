/**
 * Слои сцены героя: что рисуется в каждом проходе кадра.
 */

/* STILL - неподвижный зал, HERO - герой и спутники, SPARKS - искры, DEPTH - невидимые пол и колонны: они только
   закрывают то, что за ними, LIVE - движущееся в зале: огонь, лучи, туман, знамена, CASTER - детали, от которых есть
   тень на полу (вместе с HERO), FLOOR - свет и тени пола */
export const STILL = 0,
  HERO = 1,
  SPARKS = 2,
  DEPTH = 3,
  LIVE = 4,
  CASTER = 5,
  FLOOR = 6;

/* Нарисовать слои n в текущий холст камерой сцены */
export function drawScene(stage, ...n) {
  const { layers } = stage.camera;
  layers.disableAll();
  n.forEach(x => layers.enable(x));
  stage.renderer.render(stage.scene, stage.camera);
}

/* Детали, которые отбрасывают тень на пол: сетки без свечения. Вызывать после раскладки по слоям */
export const markCasters = o =>
  o.traverse(x => x.isMesh && !x.userData.fx && !x.material.isShaderMaterial && x.material.blending === 1 && x.layers.enable(CASTER));
