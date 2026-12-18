/**
 * Pantalla de carga con progreso ligado al estado real del documento.
 * Tiene duración mínima para que la transición se entienda y un límite
 * máximo para no bloquear el sitio si un recurso externo tarda demasiado.
 */
import { $, prefersReducedMotion } from './utils.js';

export function initLoader() {
  const loader = $('#loader');
  const bar = $('#loader-progress');
  const value = $('#loader-value');
  const status = $('#loader-status');
  if (!loader || !bar || !value || !status) return;

  // Visitas siguientes: sin pantalla de carga.
  if (document.documentElement.classList.contains('no-loader')) {
    loader.remove();
    document.body.classList.remove('is-loading');
    return;
  }
  try { localStorage.setItem('ibmz-visited', '1'); } catch {}

  const started = performance.now();
  const reduced = prefersReducedMotion();
  const minimum = reduced ? 250 : 600;
  let target = document.readyState === 'loading' ? 18 : 62;
  let current = 0;
  let done = false;
  let frame = 0;

  const setStatus = (progress) => {
    if (progress >= 100) status.textContent = 'Todo listo';
    else if (progress < 35) status.textContent = 'Iniciando comunidad';
    else if (progress < 72) status.textContent = 'Preparando la agenda';
    else status.textContent = 'Conectando experiencias';
  };

  const draw = () => {
    const distance = target - current;
    current += Math.max(.25, distance * .075);
    if (current > target) current = target;
    const rounded = Math.min(100, Math.round(current));
    bar.style.transform = `scaleX(${rounded / 100})`;
    value.textContent = `${rounded}%`;
    setStatus(rounded);

    if (!done || current < 99.6) frame = requestAnimationFrame(draw);
  };

  const complete = () => {
    if (done) return;
    const wait = Math.max(0, minimum - (performance.now() - started));
    setTimeout(() => {
      target = 100;
      current = 100;
      bar.style.transform = 'scaleX(1)';
      value.textContent = '100%';
      status.textContent = 'Todo listo';
      setTimeout(() => {
        if (done) return;
        done = true;
        loader.classList.add('is-leaving');
        document.body.classList.remove('is-loading');
        loader.addEventListener('transitionend', () => loader.remove(), { once: true });
        // Respaldo si el navegador no dispara transitionend.
        setTimeout(() => loader.remove(), reduced ? 350 : 900);
      }, reduced ? 80 : 280);
    }, wait);
  };

  requestAnimationFrame(draw);
  document.addEventListener('DOMContentLoaded', () => (target = Math.max(target, 68)), { once: true });
  if (document.readyState === 'complete') complete();
  else window.addEventListener('load', complete, { once: true });

  // Ningún recurso externo puede bloquear la página indefinidamente.
  setTimeout(complete, 3500);
}
