/** Cálculo y formato de fechas en hora de Perú (UTC-5, sin horario de verano). */

export const TIME_ZONE = 'America/Lima';
const LIMA_OFFSET_MIN = -300;
const MINUTE = 60_000;
const WEEK = 7 * 24 * 60 * MINUTE;

/** Próxima ocurrencia (o la que está en curso) de una reunión semanal. */
export function nextWeekly({ dia, hora, minuto = 0, duracionMin = 60 }, now = new Date()) {
  // Desplazamos "ahora" a la hora de Lima y leemos los campos UTC.
  const lima = new Date(now.getTime() + LIMA_OFFSET_MIN * MINUTE);
  const daysAhead = (dia - lima.getUTCDay() + 7) % 7;
  let start =
    Date.UTC(lima.getUTCFullYear(), lima.getUTCMonth(), lima.getUTCDate() + daysAhead, hora, minuto) -
    LIMA_OFFSET_MIN * MINUTE;
  if (start + duracionMin * MINUTE <= now.getTime()) start += WEEK;
  return { start: new Date(start), end: new Date(start + duracionMin * MINUTE) };
}

export const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * MINUTE);

const longDate = new Intl.DateTimeFormat('es-PE', {
  timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});
const shortDate = new Intl.DateTimeFormat('es-PE', {
  timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short'
});
const time = new Intl.DateTimeFormat('es-PE', {
  timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit', hour12: true
});

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const formatLongDate = (d) => capitalize(longDate.format(d));
export const formatShortDate = (d) => shortDate.format(d).replace(/\./g, '');
export const formatTime = (d) => time.format(d);

/** Partes de una cuenta regresiva. */
export function remaining(target, now = Date.now()) {
  const ms = Math.max(0, target.getTime() - now);
  const s = Math.floor(ms / 1000);
  return {
    total: ms,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60
  };
}

/** Texto corto tipo "en 2 d 3 h" para la píldora del hero. */
export function relative(start, end, now = Date.now()) {
  if (now >= start.getTime() && now < end.getTime()) return 'en vivo ahora';
  const { days, hours, minutes } = remaining(start, now);
  if (days > 0) return `en ${days} d ${hours} h`;
  if (hours > 0) return `en ${hours} h ${minutes} min`;
  return `en ${Math.max(1, minutes)} min`;
}
