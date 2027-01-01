/**
 * Кадр: размер, движение, отрисовка.
 */
import { state } from '../../../state.js';
import { TAU } from '../../../../stage3d/kit/math.js';

/* Размер холста и место предмета на нем: предмет стоит там, где на странице блок #artw */
export function resize(view) {
  const a = view.host.getBoundingClientRect(),
    b = view.box.getBoundingClientRect();
  /* предмет спрятан: открыты мировые боссы */
  if (a.width < 2) return;
  view.width = a.width;
  view.height = a.height;
  const d = Math.min(devicePixelRatio || 1, 2);
  view.renderer.setPixelRatio(d);
  view.renderer.setSize(view.width, view.height, false);
  view.backdropTarget.setSize(Math.round(view.width * 0.8), Math.round(view.height * 0.8));
  view.uniforms.uS.value.set(view.width * 0.8, view.height * 0.8);
  const cx = b.left - a.left + b.width / 2,
    cy = b.top - a.top + b.height / 2,
    bh = Math.min(b.height, b.width * 0.98);
  view.distance = (7.5 * view.height) / bh / (2 * Math.tan((14 * Math.PI) / 180));
  view.camera.aspect = view.width / view.height;
  view.camera.setViewOffset(
    view.width,
    view.height,
    view.width / 2 - cx,
    view.height / 2 - cy,
    view.width,
    view.height,
  );
  view.camera.updateProjectionMatrix();
  view.uniforms.uO.value.set(cx / view.width, 1 - cy / view.height);
  view.uniforms.uZ.value = (bh * 0.41) / view.height;
  view.dustUniforms.uP.value = (view.height * d) / (2 * Math.tan((14 * Math.PI) / 180));
  if (view.calm) drawFrame(view, 0, true);
}

/* Плавные величины: сила качества, мышь, вращение */
export function easeValues(view, dt, one) {
  view.uniforms.uK.value += (view.power - view.uniforms.uK.value) * (one ? 1 : Math.min(1, dt * 4));
  view.uniforms.uM.value.x += (view.mouseX - view.uniforms.uM.value.x) * 0.05;
  view.uniforms.uM.value.y += (view.mouseY - view.uniforms.uM.value.y) * 0.05;
  view.dustUniforms.uB.value = view.calm ? 9 : view.dustUniforms.uB.value + dt;
  if (!view.drag) {
    view.yaw += view.yawSpeed;
    view.yawSpeed *= 0.95;
    view.yaw +=
      (Math.round(view.yaw / TAU) * TAU - view.yaw) *
      Math.min(1, dt * 0.8) *
      (Math.abs(view.yawSpeed) < 0.002 ? 1 : 0);
  }
}

/* Предмет: покачивание, появление, орбиты и кольца */
export function animate(view, dt) {
  const e = view.calm ? 1 : Math.min(1, (view.time - view.popTime) / 0.9),
    b = 1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2;
  view.root.rotation.set(
    Math.sin(view.time * 0.5) * 0.05 - view.mouseY * 0.12,
    view.yaw + Math.sin(view.time * 0.6) * 0.42 + view.mouseX * 0.3 + (1 - e) ** 3 * -5,
    state.kind ? 0 : -0.12,
  );
  view.root.scale.setScalar(Math.max(0.01, b));
  view.root.position.y = Math.sin(view.time * 1.1) * 0.09;
  view.hotLight.position.set(Math.cos(view.time * 0.9) * 3.2, Math.sin(view.time * 0.7) * 2.5, 3.4);
  for (const [o, t, a, r] of view.spinners) {
    if (t === 'z') o.rotation.z += a * dt;
    else if (t === 'orb') {
      const g = a + view.time * 0.35;
      o.position.set(Math.cos(g) * r, Math.sin(g * 2 + a) * 0.8, Math.sin(g) * r * 0.8);
      o.rotation.y = view.time + a;
    } else {
      o.position.y = 2.1 + Math.sin(view.time * 1.7) * 0.07;
      o.rotation.z = -0.16 + Math.sin(view.time * 1.1) * 0.05;
    }
  }
}

/* Кадр. one - нарисовать один раз, без продолжения */
export function drawFrame(view, now, one) {
  if (!one) {
    requestAnimationFrame(n => drawFrame(view, n));
    if (!view.visible || document.hidden) {
      view.last = now;
      return;
    }
  }
  const dt = Math.min(0.05, (now - view.last) / 1000 || 0);
  view.last = now;
  view.time += dt;
  view.uniforms.uT.value = view.time + 20;
  easeValues(view, dt, one);
  animate(view, dt);
  view.camera.position.set(0, 0.15, view.distance);
  if (one || view.tick++ % 2 === 0) {
    view.renderer.setRenderTarget(view.backdropTarget);
    view.renderer.render(view.backdrop, view.flatCamera);
    view.renderer.setRenderTarget(null);
  }
  view.renderer.clear();
  view.renderer.render(view.scene, view.camera);
}
