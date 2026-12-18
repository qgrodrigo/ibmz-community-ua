/**
 * Animaciones ligadas al scroll. Cada una explica algo:
 *  - Ruta: la línea avanza con el scroll y enciende cada paso alcanzado.
 *  - Subrayados rosa: se dibujan cuando la frase entra en pantalla.
 *  - Listas (beneficios, pasos, equipo, preguntas): aparecen en orden.
 *  - Agenda: el panel de la cuenta regresiva se abre al llegar.
 * Con "reducir movimiento" se mantienen como fundidos (el CSS quita
 * los desplazamientos). Sin JS todo se ve en su estado final.
 */
import { $, $$, prefersReducedMotion } from './utils.js';

const MAX_STAGGER = 5;

function onEnter(nodes, callback, options = {}) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        callback(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px', ...options }
  );
  nodes.forEach((n) => observer.observe(n));
}

/** Marca los elementos como animables y los revela al entrar en pantalla. */
function reveal(selector, { stagger = false } = {}) {
  const groups = $$(selector);
  groups.forEach((group) => {
    group.classList.add('m-pending');
    if (stagger) {
      [...group.children].forEach((child, i) => child.style.setProperty('--i', Math.min(i, MAX_STAGGER)));
    }
  });
  onEnter(groups, (group) => group.classList.add('m-in'));
}

function initTimelineProgress() {
  const timeline = $('#timeline');
  if (!timeline) return;
  const items = $$('.tl-item', timeline);
  timeline.classList.add('m-timeline');

  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = timeline.getBoundingClientRect();
    const focus = window.innerHeight * 0.62;
    const progress = Math.min(1, Math.max(0, (focus - rect.top) / rect.height));
    timeline.style.setProperty('--progress', progress.toFixed(3));
    items.forEach((item) => {
      const node = item.querySelector('.tl-item__node').getBoundingClientRect();
      item.classList.toggle('is-lit', node.top + node.height / 2 < focus);
    });
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  // Solo escucha el scroll mientras la sección está cerca de la pantalla.
  let listening = false;
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !listening) {
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', request);
      listening = true;
      request();
    } else if (!entry.isIntersecting && listening) {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      listening = false;
      update();
    }
  }, { rootMargin: '20% 0px' }).observe(timeline);
  update();
}

export function initMotion() {
  if (!('IntersectionObserver' in window)) return;
  const reduced = prefersReducedMotion();

  // Subrayados: el del título se dibuja tras entrar las palabras
  if (!reduced) {
    const underlines = $$('.hl').filter((n) => n.id !== 'rotator-word');
    underlines.forEach((n) => n.classList.add('m-pending'));
    onEnter(underlines, (n) => n.classList.add('m-in'), { threshold: 1 });
    $('#rotator-word')?.classList.add('m-pending', 'm-hero');
    setTimeout(() => $('#rotator-word')?.classList.add('m-in'), 1100);
  }

  reveal('.section__head');
  reveal('.benefits', { stagger: true });
  reveal('.steps', { stagger: true });
  reveal('.team', { stagger: true });
  reveal('.faq', { stagger: true });
  reveal('.tech', { stagger: true });
  reveal('.cta__inner');
  reveal('#event-feature');
  initTimelineProgress();
}
