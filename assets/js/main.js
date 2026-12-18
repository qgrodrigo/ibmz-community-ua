/**
 * Punto de entrada. Carga el contenido y arranca cada módulo.
 * Para cambiar textos, eventos o enlaces edita data/content.js.
 */
import content from '../../data/content.js';
import { safe } from './modules/utils.js';
import { formatLongDate, formatTime, nextWeekly } from './modules/dates.js';
import { applyLinks, applyLogos, renderFaq, renderTeam, renderTimeline } from './modules/render.js';
import { initEvents } from './modules/events.js';
import { initNav } from './modules/nav.js';
import { initHeroTitle, initRotator, initTerminal } from './modules/hero.js';
import { initShare } from './modules/share.js';
import { initMotion } from './modules/motion.js';
import { initLoader } from './modules/loader.js';
import { initTheme } from './modules/theme.js';
import { initSeo } from './modules/seo.js';

safe('loader', initLoader);
safe('theme', initTheme);
safe('seo', () => initSeo(content));
safe('title', initHeroTitle);
safe('logos', () => applyLogos(content.logos));
safe('timeline', () => renderTimeline(content.ruta));
safe('team', () => renderTeam(content.equipo, content.rolesAbiertos, content.enlaces.whatsapp));
safe('faq', () => renderFaq(content.faq));
safe('events', () => initEvents(content));
safe('links', () => applyLinks(content.enlaces));
safe('year', () => (document.getElementById('year').textContent = new Date().getFullYear()));

safe('nav', initNav);
safe('motion', initMotion);
safe('share', () => initShare(content.nombre, content.enlaces.whatsapp));
safe('rotator', initRotator);
safe('terminal', () => {
  const w = content.reunionSemanal;
  const next = w && nextWeekly(w).start;
  const day = next && formatLongDate(next).split(',')[0].toLowerCase();
  initTerminal(w ? `Nos vemos cada ${day} · ${formatTime(next)} · ${w.lugar}` : 'Te esperamos.');
});
