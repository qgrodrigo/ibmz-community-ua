/**
 * Tema claro/oscuro persistente. Usa solo la paleta oficial.
 * Hay dos controles: el botón redondo de la barra (escritorio) y el
 * botón dentro del menú (móvil). Ambos comparten el mismo estado.
 */
import { $, $$ } from './utils.js';

export function initTheme() {
  const root = document.documentElement;
  const buttons = [$('#theme-toggle'), ...$$('[data-theme-toggle]')].filter(Boolean);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (!buttons.length) return;

  const update = () => {
    const dark = root.classList.contains('theme-dark');
    const action = dark ? 'Activar modo claro' : 'Activar modo oscuro';
    buttons.forEach((button) => {
      button.setAttribute('aria-label', action);
      button.title = action;
      const label = button.querySelector('[data-theme-label]');
      if (label) label.textContent = dark ? 'Modo claro' : 'Modo oscuro';
    });
    themeMeta?.setAttribute('content', dark ? '#1d0f33' : '#fffff0');
  };

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const dark = root.classList.toggle('theme-dark');
      try { localStorage.setItem('ibmz-theme', dark ? 'dark' : 'light'); } catch {}
      update();
    })
  );

  update();
}
