/** Hero: palabra rotativa del título y terminal que "escribe" comandos de IBM Z. */
import { $, el, prefersReducedMotion, sleep } from './utils.js';

// Palabras cortas: ninguna supera a "mainframe", así el título nunca cambia de altura.
const WORDS = ['mainframe', 'IA', 'COBOL', 'Linux', 'z/OS', 'Python'];

export async function initRotator() {
  const node = $('#rotator-word');
  if (!node || prefersReducedMotion()) return;
  let i = 0;
  for (;;) {
    await sleep(2200);
    const word = node.textContent;
    for (let n = word.length; n >= 0; n--) {
      node.textContent = word.slice(0, n);
      await sleep(45);
    }
    i = (i + 1) % WORDS.length;
    const next = WORDS[i];
    for (let n = 1; n <= next.length; n++) {
      node.textContent = next.slice(0, n);
      await sleep(85);
    }
  }
}

/**
 * Título del hero: cada palabra sube desde una máscara, una tras otra.
 * El texto sigue siendo texto normal (se lee igual con lector de pantalla).
 */
export function initHeroTitle() {
  const title = $('.hero__title');
  if (!title) return;
  let i = 0;
  const fragment = document.createDocumentFragment();
  title.childNodes.forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) {
      fragment.append(node.cloneNode(true));
      return;
    }
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.append(' ');
        return;
      }
      const inner = el('span', { text: part });
      inner.style.setProperty('--i', i++);
      fragment.append(el('span', { className: 'w' }, [inner]));
    });
  });
  title.replaceChildren(fragment);
  title.classList.add('is-split');
}

/** Cada paso es un comando escrito o una salida de varias líneas [clase, texto]. */
function script(weeklyText) {
  return [
    { cmd: 'ssh estudiante@ibmz-community-ua' },
    { out: [['t-dim', 'Conectando con IBM Z Xplore…'], ['t-ok', '✓ Sesión iniciada']] },
    { cmd: 'zowe files list ds "Z99999.*"' },
    { out: [['t-hl', 'Z99999.CBL   Z99999.JCL   Z99999.OUTPUT']] },
    { cmd: 'zowe jobs submit ds "Z99999.JCL(HELLO)"' },
    { out: [['', 'JOB01234  HELLO  '], ['t-ok', 'CC 0000 ✓']] },
    { cmd: './unirme --comunidad ibmz-ua' },
    { out: [['t-pink', '★ ¡Bienvenido/a a IBM Z Community UA!'], ['t-dim', weeklyText]] }
  ];
}

export async function initTerminal(weeklyText) {
  const term = $('#terminal');
  if (!term) return;
  const steps = script(weeklyText);

  const prompt = () => el('span', { className: 't-p', text: '$ ' });
  const cursor = el('span', { className: 't-cursor' });

  if (prefersReducedMotion()) {
    steps.forEach((s) => {
      if (s.cmd) term.append(prompt(), `${s.cmd}\n`);
      else s.out.forEach(([cls, text]) => term.append(el('span', { className: cls, text }), '\n'));
    });
    return;
  }

  for (;;) {
    term.replaceChildren();
    for (const step of steps) {
      if (step.cmd) {
        const line = document.createTextNode('');
        term.append(prompt(), line, cursor);
        for (const ch of step.cmd) {
          line.data += ch;
          await sleep(28 + Math.random() * 50);
        }
        await sleep(350);
        cursor.remove();
        term.append('\n');
      } else {
        for (const [cls, text] of step.out) {
          term.append(el('span', { className: cls, text }), '\n');
          await sleep(160);
        }
        await sleep(500);
      }
    }
    term.append(prompt(), cursor);
    await sleep(5000);
  }
}
