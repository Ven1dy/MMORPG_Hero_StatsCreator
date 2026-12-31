/**
 * Размер холста живой арены и ступень четкости.
 */
import { DETAIL } from '../render/size.js';

/* Сглаживание краев по ступени эффектов: на встроенной видеокарте четыре пробы вместо двух стоят 2 мс кадра */
const SAMPLES = [2, 2, 4];

/* Предел точек экрана на точку страницы по ступеням: на плотном экране последняя ступень не дороже, чем на обычном */
const DENSE = [1.5, 1.25, 1, 0.7];

/* Привести холсты к размеру блока арены. false - блок скрыт */
export function fitArena(stage) {
  const { width, height } = stage.host.getBoundingClientRect();
  if (width < 2 || height < 2) return false;
  const [detail, best] = DETAIL[stage.detail],
    samples = Math.min(best, SAMPLES[stage.effects]),
    d = Math.min((devicePixelRatio || 1) * detail, DENSE[stage.detail]),
    w = Math.round(width * d),
    h = Math.round(height * d),
    { target, blurs, final } = stage.post;
  stage.width = width;
  stage.height = height;
  stage.renderer.setPixelRatio(d);
  stage.renderer.setSize(width, height, false);
  if (target.samples !== samples) target.dispose();
  target.samples = samples;
  target.setSize(w, h);
  blurs.forEach((p, i) => p.forEach(r => r.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))));
  stage.camera.aspect = width / height;
  stage.camera.updateProjectionMatrix();
  stage.uniforms.px.value = h / (2 * Math.tan((stage.camera.fov * Math.PI) / 360));
  final.uniforms.wide.value = 0;
  final.uniforms.span.value = 1;
  final.uniforms.mid.value = 0.5;
  return true;
}
