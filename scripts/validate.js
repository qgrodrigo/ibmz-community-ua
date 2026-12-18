/**
 * Valida data/content.js antes de publicar.
 * Uso: npm run check   (también lo ejecuta GitHub Actions en cada push)
 * Sale con código 1 si hay errores; las advertencias no bloquean.
 */
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { default: c } = await import(pathToFileURL(resolve(root, 'data/content.js')).href);

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const isHttps = (u) => typeof u === 'string' && /^https:\/\/\S+$/.test(u);
const optionalUrl = (u, where) => {
  if (u && !isHttps(u)) err(`${where}: debe empezar por https:// ("${u}")`);
};
if (!c.siteUrl) warn('siteUrl vacío: canonical, sitemap y tarjetas sociales absolutas se activarán cuando publiques el sitio.');
else optionalUrl(c.siteUrl, 'siteUrl');
const text = (v, where) => {
  if (typeof v !== 'string' || !v.trim()) err(`${where}: texto obligatorio vacío`);
};
const fileExists = (p) => existsSync(resolve(root, p));

text(c.nombre, 'nombre');

// Enlaces
if (!c.enlaces) err('enlaces: falta la sección');
else {
  if (!isHttps(c.enlaces.whatsapp)) err('enlaces.whatsapp: es obligatorio y debe ser https://');
  Object.entries(c.enlaces).forEach(([k, v]) => optionalUrl(v, `enlaces.${k}`));
  if (!c.enlaces.repo) warn('enlaces.repo vacío: los botones "Propón una charla" y "Enviar sugerencia" están ocultos.');
}

// Logos
Object.entries(c.logos || {}).forEach(([k, p]) => {
  if (p && !fileExists(p)) warn(`logos.${k}: no existe "${p}". Se mostrará solo el texto.`);
});

// Reunión semanal
const w = c.reunionSemanal;
if (w) {
  text(w.titulo, 'reunionSemanal.titulo');
  if (!Number.isInteger(w.dia) || w.dia < 0 || w.dia > 6) err('reunionSemanal.dia: entero de 0 (domingo) a 6 (sábado)');
  if (!Number.isInteger(w.hora) || w.hora < 0 || w.hora > 23) err('reunionSemanal.hora: entero de 0 a 23');
  if (w.minuto != null && (!Number.isInteger(w.minuto) || w.minuto < 0 || w.minuto > 59)) err('reunionSemanal.minuto: entero de 0 a 59');
  optionalUrl(w.enlace, 'reunionSemanal.enlace');
}

// Eventos
const now = Date.now();
let upcoming = 0;
(c.eventos || []).forEach((e, i) => {
  const at = `eventos[${i}] "${e.titulo || '?'}"`;
  text(e.titulo, `${at}.titulo`);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(e.inicio || '')) {
    err(`${at}.inicio: usa el formato "2027-01-16T20:00:00-05:00"`);
  } else if (Number.isNaN(Date.parse(e.inicio))) {
    err(`${at}.inicio: fecha inválida`);
  } else if (Date.parse(e.inicio) > now) {
    upcoming++;
  }
  if (e.duracionMin != null && !(e.duracionMin > 0)) err(`${at}.duracionMin: debe ser mayor que 0`);
  optionalUrl(e.enlace, `${at}.enlace`);
  if (e.speakers && !Array.isArray(e.speakers)) err(`${at}.speakers: debe ser una lista`);
  optionalUrl(e.recap, `${at}.recap`);
  if (e.asistentes != null && !(Number.isInteger(e.asistentes) && e.asistentes >= 0)) err(`${at}.asistentes: número entero (0 = ocultar)`);
  if (e.foto && !fileExists(e.foto)) warn(`${at}.foto: falta "${e.foto}". No se mostrará foto.`);
});
if (!upcoming) warn('No hay eventos especiales próximos: se destacará la reunión semanal.');

// Ruta, equipo y FAQ
(c.ruta || []).forEach((s, i) => { text(s.titulo, `ruta[${i}].titulo`); text(s.nivel, `ruta[${i}].nivel`); });
(c.equipo || []).forEach((m, i) => {
  text(m.nombre, `equipo[${i}].nombre`);
  optionalUrl(m.linkedin, `equipo[${i}].linkedin`);
  if (m.foto && !fileExists(m.foto)) warn(`equipo[${i}].foto: falta "${m.foto}". Se mostrarán las iniciales.`);
});
(c.faq || []).forEach((f, i) => { text(f.p, `faq[${i}].p`); text(f.r, `faq[${i}].r`); });

// Informe
warnings.forEach((m) => console.warn(`⚠  ${m}`));
errors.forEach((m) => console.error(`✖  ${m}`));
if (errors.length) {
  console.error(`\n${errors.length} error(es) en data/content.js`);
  process.exit(1);
}
console.log(`✔ data/content.js es válido (${(c.eventos || []).length} eventos, ${warnings.length} advertencias)`);
