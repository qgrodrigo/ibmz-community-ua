/** Utilidades compartidas por todos los módulos. */

export const $ = (selector, ctx = document) => ctx.querySelector(selector);
export const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

export const prefersReducedMotion = () => {
  const root = document.documentElement;
  if (root.classList.contains('motion-full')) return false;
  if (root.classList.contains('motion-reduced')) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Crea un elemento con clase, texto y atributos. Evita innerHTML con datos. */
export function el(tag, { className, text, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  if (attrs) Object.entries(attrs).forEach(([k, v]) => v != null && node.setAttribute(k, v));
  children.filter(Boolean).forEach((child) => node.append(child));
  return node;
}

/** Icono del sprite SVG definido en index.html. */
export function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'i');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `#${id}`);
  svg.append(use);
  return svg;
}

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/** Solo permite enlaces http(s) para evitar javascript: u otros esquemas. */
export function isSafeUrl(url) {
  if (!url) return false;
  try {
    const { protocol } = new URL(url, window.location.href);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

/** Marca un <a> como enlace externo seguro. */
export function setExternal(anchor, url) {
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
}

let toastTimer;
export function toast(message) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('is-on'), 2800);
}

/** Ejecuta una inicialización sin que un error detenga a las demás. */
export function safe(name, fn) {
  try {
    fn();
  } catch (error) {
    console.error(`[${name}]`, error);
  }
}
