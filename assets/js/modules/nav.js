/** Barra de navegación: fondo al hacer scroll, ocultar al bajar, enlace activo y menú móvil. */
import { $, $$ } from './utils.js';

export function initNav() {
  const nav = $('#nav');
  const burger = $('#burger');
  const menu = $('#nav-links');
  if (!nav || !burger || !menu) return;

  const setOpen = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
  };
  const isOpen = () => burger.getAttribute('aria-expanded') === 'true';

  burger.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', (e) => e.target.closest('a') && setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      burger.focus();
    }
  });
  document.addEventListener('click', (e) => isOpen() && !nav.contains(e.target) && setOpen(false));

  // Fondo + ocultar al bajar / mostrar al subir
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 30);
    nav.classList.toggle('is-hidden', y > 500 && y > lastY && !isOpen());
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Enlace activo según la sección visible
  const links = $$('a[href^="#"]', menu);
  const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => observer.observe(s));
}
