/** Metadatos canónicos y datos estructurados construidos desde content.js. */
import { isSafeUrl } from './utils.js';
import { addMinutes, nextWeekly } from './dates.js';

function absolute(base, path = '') {
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

function setMeta(selector, content) {
  const node = document.querySelector(selector);
  if (node && content) node.setAttribute('content', content);
}

function addJsonLd(data) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.append(script);
}

export function initSeo(content) {
  const siteUrl = isSafeUrl(content.siteUrl) ? content.siteUrl.replace(/\/$/, '') : '';
  const sameAs = [content.enlaces?.linkedin].filter(isSafeUrl);

  if (siteUrl) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = `${siteUrl}/`;
    setMeta('meta[property="og:url"]', `${siteUrl}/`);
    const cover = absolute(siteUrl, 'assets/img/og-cover.png');
    setMeta('meta[property="og:image"]', cover);
    setMeta('meta[name="twitter:image"]', cover);
  }

  if (content.googleSiteVerification) {
    let verification = document.querySelector('meta[name="google-site-verification"]');
    if (!verification) {
      verification = document.createElement('meta');
      verification.name = 'google-site-verification';
      document.head.append(verification);
    }
    verification.content = content.googleSiteVerification;
  }

  const organization = {
    '@type': 'Organization',
    '@id': siteUrl ? `${siteUrl}/#organization` : '#organization',
    name: content.nombre,
    description: 'Comunidad universitaria gratuita para aprender IBM Z y tecnología empresarial.',
    ...(siteUrl && { url: `${siteUrl}/`, logo: absolute(siteUrl, content.logos?.comunidad || '') }),
    ...(sameAs.length && { sameAs })
  };

  addJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      {
        '@type': 'WebSite',
        name: content.nombre,
        inLanguage: 'es-PE',
        ...(siteUrl && { url: `${siteUrl}/` }),
        publisher: { '@id': organization['@id'] }
      }
    ]
  });

  // Publica el siguiente encuentro como evento online estructurado.
  if (content.reunionSemanal) {
    const { start, end } = nextWeekly(content.reunionSemanal);
    addJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: content.reunionSemanal.titulo,
      description: content.reunionSemanal.descripcion,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      location: {
        '@type': 'VirtualLocation',
        url: content.reunionSemanal.enlace
      },
      organizer: { '@id': organization['@id'] },
      isAccessibleForFree: true
    });
  }

  // Los eventos especiales futuros también quedan descritos para buscadores.
  (content.eventos || []).forEach((event) => {
    const start = new Date(event.inicio);
    if (Number.isNaN(start.getTime()) || addMinutes(start, event.duracionMin || 60) < new Date()) return;
    addJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.titulo,
      description: event.descripcion,
      startDate: start.toISOString(),
      endDate: addMinutes(start, event.duracionMin || 60).toISOString(),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      location: { '@type': 'VirtualLocation', url: event.enlace },
      organizer: { '@id': organization['@id'] },
      isAccessibleForFree: true
    });
  });
}
