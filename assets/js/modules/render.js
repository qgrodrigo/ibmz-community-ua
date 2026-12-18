/** Pinta en la página el contenido de data/content.js. */
import { $, $$, el, icon, initials, isSafeUrl, prefersReducedMotion, setExternal } from './utils.js';

/** Enlaces con data-link="clave": se ocultan si la URL está vacía o no es segura. */
export function applyLinks(links = {}) {
  $$('[data-link]').forEach((a) => {
    const url = links[a.dataset.link];
    if (isSafeUrl(url)) return setExternal(a, url);
    (a.closest('.footer__social li') || a).hidden = true;
  });

  const issueTemplates = { charla: 'proponer-charla.yml', sugerencia: 'sugerencia.yml' };
  $$('[data-issue]').forEach((a) => {
    const repo = links.repo?.replace(/\/$/, '');
    if (isSafeUrl(repo)) return setExternal(a, `${repo}/issues/new?template=${issueTemplates[a.dataset.issue]}`);
    (a.closest('[data-issue-wrap]') || a).hidden = true;
  });
}

/** Logos oficiales. Si falta un archivo se muestra el nombre en texto. */
export function applyLogos(logos = {}) {
  $$('img[data-logo]').forEach((img) => {
    const src = logos[img.dataset.logo];
    const fallback = () => {
      if (img.closest('.lockup')) {
        img.replaceWith(el('span', { className: 'lockup__fallback', text: img.alt }));
      } else {
        img.remove();
      }
    };
    if (!src) return fallback();
    if (img.getAttribute('src') !== src) img.src = src;
    // La imagen puede haber fallado antes de que cargara este módulo.
    if (img.complete && img.naturalWidth === 0) return fallback();
    img.addEventListener('error', fallback, { once: true });
  });
}

export function renderTimeline(steps = []) {
  const root = $('#timeline');
  if (!root) return;
  root.replaceChildren(
    ...steps.map((step, i) =>
      el('li', { className: 'tl-item' }, [
        el('span', { className: 'tl-item__node', text: String(i + 1).padStart(2, '0'), attrs: { 'aria-hidden': 'true' } }),
        el('div', { className: 'tl-item__body' }, [
          el('span', { className: 'tl-item__tag', text: step.nivel }),
          el('h3', { text: step.titulo }),
          el('p', { text: step.detalle })
        ])
      ])
    )
  );
}

export function renderTeam(team = [], openRoles = [], joinUrl) {
  const root = $('#team');
  if (!root) return;

  const members = team.map((m) => {
    const fallback = () => el('span', { text: initials(m.nombre), attrs: { 'aria-hidden': 'true' } });
    const photo = el('div', { className: 'member__photo' });
    if (m.foto) {
      const img = el('img', { attrs: { src: m.foto, alt: `Fotografía de ${m.nombre}`, loading: 'lazy', width: 112, height: 112 } });
      // Si el archivo aún no existe, se muestran las iniciales en su lugar.
      img.addEventListener('error', () => img.replaceWith(fallback()), { once: true });
      photo.append(img);
    } else {
      photo.append(fallback());
    }

    let photoElement = photo;
    if (isSafeUrl(m.linkedin)) {
      const photoLink = el('a', {
        className: 'member__photo-link',
        attrs: { 'aria-label': `Abrir el perfil de LinkedIn de ${m.nombre}`, title: `LinkedIn de ${m.nombre}` }
      }, [photo]);
      setExternal(photoLink, m.linkedin);
      photoElement = photoLink;
    }

    const details = el('div', { className: 'member__details' }, [
      el('h4', { text: m.nombre }),
      el('p', { text: m.rol })
    ]);

    if (isSafeUrl(m.linkedin)) {
      const profile = el('a', { className: 'member__link' }, [icon('i-user'), 'Ver perfil']);
      setExternal(profile, m.linkedin);
      details.append(profile);
    }

    return el('li', { className: 'member member--person' }, [photoElement, details]);
  });

  const roles = openRoles.map((role) => {
    const info = el('div', { className: 'member__details' }, [
      el('h4', { text: role }),
      el('p', { text: 'Vacante abierta' })
    ]);
    const card = el('li', { className: 'member member--open' }, [
      el('span', { className: 'member__plus', text: '+', attrs: { 'aria-hidden': 'true' } }),
      info
    ]);
    if (isSafeUrl(joinUrl)) {
      const apply = el('a', { className: 'member__link', attrs: { 'aria-label': `Escríbenos por WhatsApp para postular a ${role}` } }, [icon('i-chat'), 'Escríbenos por WhatsApp', icon('i-arrow')]);
      setExternal(apply, joinUrl);
      card.append(apply);
    }
    return card;
  });

  const peopleGroup = el('section', { className: 'team__group team__group--people' }, [
    el('h3', { className: 'team__label', text: 'Equipo actual' }),
    el('ul', { className: 'team__people' }, members)
  ]);

  const children = [peopleGroup];
  if (roles.length) {
    children.push(el('section', { className: 'team__group team__group--roles' }, [
      el('div', { className: 'team__roles-head' }, [
        el('h3', { className: 'team__label', text: 'Súmate al equipo' }),
        el('p', { text: 'Elige un área y conversemos sobre cómo puedes aportar.' })
      ]),
      el('ul', { className: 'team__roles' }, roles)
    ]));
  }

  root.replaceChildren(...children);
}

/** FAQ accesible con <details>, animación de altura y datos estructurados para Google. */
export function renderFaq(items = []) {
  const root = $('#faq-list');
  if (!root) return;

  root.replaceChildren(
    ...items.map((item) => {
      const answer = el('div', { className: 'faq__answer' }, [el('p', { text: item.r })]);
      const details = el('details', {}, [el('summary', { text: item.p }), answer]);
      details.querySelector('summary').addEventListener('click', (e) => {
        if (prefersReducedMotion()) return;
        e.preventDefault();
        if (details.open) {
          const anim = answer.animate([{ height: `${answer.offsetHeight}px` }, { height: '0px' }], { duration: 280, easing: 'ease' });
          anim.onfinish = () => (details.open = false);
        } else {
          details.open = true;
          answer.animate([{ height: '0px' }, { height: `${answer.offsetHeight}px` }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
        }
      });
      return details;
    })
  );

  const ld = el('script', {
    attrs: { type: 'application/ld+json' },
    text: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((i) => ({ '@type': 'Question', name: i.p, acceptedAnswer: { '@type': 'Answer', text: i.r } }))
    })
  });
  document.head.append(ld);
}
