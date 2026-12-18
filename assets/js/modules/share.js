/** Compartir la página y código QR para afiches. */
import { $, toast } from './utils.js';

const pageUrl = () => window.location.href.split('#')[0];

function qrUrl(data, size = 360) {
  const params = new URLSearchParams({
    size: `${size}x${size}`,
    margin: '0',
    color: '1d0f33',
    bgcolor: 'fffff0',
    data
  });
  return `https://api.qrserver.com/v1/create-qr-code/?${params}`;
}

/**
 * @param {string} siteName  Nombre para el diálogo de compartir.
 * @param {string} qrTarget  Enlace que codifica el QR (el grupo de WhatsApp: útil en afiches).
 */
export function initShare(siteName, qrTarget) {
  const btn = $('#share-btn');
  btn?.addEventListener('click', async () => {
    const data = { title: siteName, text: 'Únete a la comunidad para aprender IBM Z gratis', url: pageUrl() };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(data.url);
        toast('Enlace copiado. ¡Compártelo con tus compañeros!');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') toast('No se pudo compartir. Copia la URL del navegador.');
    }
  });

  const img = $('#qr-img');
  const download = $('#qr-download');
  if (!img) return;
  const target = qrTarget || pageUrl();
  img.src = qrUrl(target);

  download?.addEventListener('click', async (e) => {
    e.preventDefault();
    const src = qrUrl(target, 1000);
    try {
      const blob = await (await fetch(src)).blob();
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: 'qr-ibmz-community-ua.png' });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      window.open(src, '_blank', 'noopener');
    }
  });
}
