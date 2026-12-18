/** Enlaces de Google Calendar y archivos .ics generados en el navegador. */

const toCalDate = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

const slugify = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const escapeIcs = (s = '') =>
  String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');

function details(event) {
  return [event.descripcion, event.enlace && `Enlace: ${event.enlace}`].filter(Boolean).join('\n\n');
}

export function googleCalendarUrl(event) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.titulo,
    dates: `${toCalDate(event.start)}/${toCalDate(event.end)}`,
    details: details(event),
    location: event.lugar || ''
  });
  if (event.weekly) params.set('recur', 'RRULE:FREQ=WEEKLY');
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function downloadIcs(event) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IBM Z Community UA//Agenda//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${toCalDate(event.start)}-${slugify(event.titulo)}@ibmz-community-ua`,
    `DTSTAMP:${toCalDate(new Date())}`,
    `DTSTART:${toCalDate(event.start)}`,
    `DTEND:${toCalDate(event.end)}`,
    event.weekly && 'RRULE:FREQ=WEEKLY',
    `SUMMARY:${escapeIcs(event.titulo)}`,
    `DESCRIPTION:${escapeIcs(details(event))}`,
    `LOCATION:${escapeIcs(event.lugar)}`,
    event.enlace && `URL:${event.enlace}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Recordatorio',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: `${slugify(event.titulo)}.ics` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
