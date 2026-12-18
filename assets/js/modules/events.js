/**
 * Agenda automática:
 *  - Separa eventos próximos y pasados según la fecha actual.
 *  - Destaca el próximo evento especial o, si no hay, la reunión semanal.
 *  - Cuenta regresiva en vivo; al terminar un evento la agenda se recalcula.
 */
import { $, el, icon, initials, isSafeUrl, setExternal, toast } from './utils.js';
import { addMinutes, formatLongDate, formatShortDate, formatTime, nextWeekly, relative, remaining } from './dates.js';
import { downloadIcs, googleCalendarUrl } from './calendar.js';

let timer;

function buildWeekly(config, now) {
  if (!config) return null;
  const { start, end } = nextWeekly(config, now);
  return { ...config, start, end, weekly: true, etiquetas: ['Cada semana'] };
}

function buildSpecials(list = []) {
  return list
    .map((e) => {
      const start = new Date(e.inicio);
      return { ...e, start, end: addMinutes(start, e.duracionMin || 60) };
    })
    .filter((e) => !Number.isNaN(e.start.getTime()));
}

const isLive = (e, now) => now >= e.start && now < e.end;

function metaRow(event) {
  return el('div', { className: 'meta' }, [
    el('span', {}, [icon('i-calendar'), event.weekly ? `Cada ${formatLongDate(event.start).split(',')[0].toLowerCase()}` : formatLongDate(event.start)]),
    el('span', {}, [icon('i-clock'), `${formatTime(event.start)} (hora de Perú)`]),
    event.lugar && el('span', {}, [icon('i-pin'), event.lugar])
  ]);
}

function countdownBlock() {
  const cells = [['days', 'Días'], ['hours', 'Horas'], ['minutes', 'Min'], ['seconds', 'Seg']].map(([key, label]) =>
    el('div', { className: 'countdown__cell' }, [
      el('span', { className: 'countdown__num', text: '00', attrs: { 'data-unit': key } }),
      el('span', { className: 'countdown__lbl', text: label })
    ])
  );
  return el('div', { className: 'countdown', attrs: { role: 'timer', 'aria-label': 'Tiempo restante' } }, cells);
}

function renderFeature(container, event, weekly, now) {
  const tags = el('div', { className: 'tag-row' }, [
    el('span', { className: 'tag tag--accent', text: isLive(event, now) ? 'En curso' : 'Próximo' }),
    ...(event.etiquetas || []).map((t) => el('span', { className: 'tag', text: t }))
  ]);

  const speakers = event.speakers?.length
    ? el('ul', { className: 'speakers', attrs: { 'aria-label': 'Speakers' } },
        event.speakers.map((name) =>
          el('li', { className: 'speaker' }, [el('span', { className: 'speaker__av', text: initials(name), attrs: { 'aria-hidden': 'true' } }), name])
        ))
    : null;

  const actions = el('div', { className: 'event-actions' });
  if (isSafeUrl(event.enlace)) {
    const join = el('a', { className: 'btn btn--primary' }, [event.weekly ? 'Entrar a Discord' : 'Unirme al evento', icon('i-external')]);
    setExternal(join, event.enlace);
    actions.append(join);
  }
  const gcal = el('a', { className: 'btn btn--secondary' }, [icon('i-calendar'), 'Google Calendar']);
  setExternal(gcal, googleCalendarUrl(event));
  const ics = el('button', { className: 'btn btn--secondary', attrs: { type: 'button' } }, [icon('i-download'), 'Otro calendario (.ics)']);
  ics.addEventListener('click', () => {
    downloadIcs(event);
    toast('Evento descargado. Ábrelo para añadirlo a tu calendario.');
  });
  actions.append(gcal, ics);

  const main = el('div', { className: 'event-feature__main' }, [
    tags,
    el('h3', { text: event.titulo }),
    metaRow(event),
    event.descripcion && el('p', { className: 'event-feature__desc', text: event.descripcion }),
    speakers,
    actions
  ]);

  const side = el('div', { className: 'event-feature__side' }, [
    el('p', { className: 'countdown-label', text: 'Empieza en' }),
    countdownBlock()
  ]);
  if (!event.weekly && weekly) {
    side.append(el('p', { className: 'weekly-note' }, [
      'Además, nos reunimos ',
      el('b', { text: `cada ${formatLongDate(weekly.start).split(',')[0].toLowerCase()} a las ${formatTime(weekly.start)}` }),
      ` en ${weekly.lugar}.`
    ]));
  }

  container.replaceChildren(main, side);
}

function miniCard(event, withLink) {
  const facts = [
    event.asistentes > 0 && el('span', {}, [icon('i-users'), `${event.asistentes} asistentes`]),
    event.speakers?.length && el('span', {}, [icon('i-mic'), `${event.speakers.length} speakers`])
  ].filter(Boolean);

  const body = el('div', { className: 'mini-event__body' }, [
    el('time', { text: `${formatShortDate(event.start)} · ${formatTime(event.start)}`, attrs: { datetime: event.start.toISOString() } }),
    el('h4', { text: event.titulo }),
    event.descripcion && el('p', { text: event.descripcion }),
    facts.length && el('p', { className: 'mini-event__facts' }, facts)
  ]);

  // En eventos pasados enlaza a la publicación de resumen; en próximos, al evento.
  const linkUrl = withLink ? event.enlace : event.recap;
  if (isSafeUrl(linkUrl)) {
    const a = el('a', { text: withLink ? 'Ver evento' : 'Ver resumen del evento' });
    setExternal(a, linkUrl);
    body.append(a);
  }

  const card = el('li', { className: 'mini-event' });
  if (event.foto) {
    const img = el('img', { className: 'mini-event__photo', attrs: { src: event.foto, alt: `Foto del evento ${event.titulo}`, loading: 'lazy', width: 480, height: 270 } });
    img.addEventListener('error', () => img.remove(), { once: true });
    card.append(img);
  }
  card.append(body);
  return card;
}

function renderList(wrapId, listId, events, withLink) {
  const wrap = $(`#${wrapId}`);
  const list = $(`#${listId}`);
  if (!wrap || !list) return;
  wrap.hidden = events.length === 0;
  list.replaceChildren(...events.map((e) => miniCard(e, withLink)));
}

function updatePill(event, now) {
  const pill = $('#next-pill');
  if (!pill) return;
  const when = isLive(event, now)
    ? 'está en curso ahora'
    : `${formatShortDate(event.start)}, ${formatTime(event.start)} (${relative(event.start, event.end, now.getTime())})`;
  pill.replaceChildren(icon('i-calendar'), 'Próxima reunión: ', el('strong', { text: when }));
}

function startCountdown(container, event, onEnd) {
  const nums = [...container.querySelectorAll('[data-unit]')];
  const label = container.querySelector('.countdown-label');
  const tick = () => {
    const now = new Date();
    if (now >= event.end) return onEnd();
    if (isLive(event, now)) {
      label.textContent = 'Está en curso. ¡Entra ya!';
      nums.forEach((n) => (n.textContent = '00'));
      return;
    }
    const parts = remaining(event.start);
    nums.forEach((n) => {
      const value = String(parts[n.dataset.unit]).padStart(2, '0');
      if (n.textContent !== value) {
        n.textContent = value;
        n.classList.remove('tick');
        void n.offsetWidth; // reinicia la animación
        n.classList.add('tick');
      }
    });
  };
  tick();
  clearInterval(timer);
  timer = setInterval(tick, 1000);
}

export function initEvents(content) {
  const container = $('#event-feature');
  if (!container) return;

  const now = new Date();
  const weekly = buildWeekly(content.reunionSemanal, now);
  const specials = buildSpecials(content.eventos);
  const upcoming = specials.filter((e) => e.end > now).sort((a, b) => a.start - b.start);
  const past = specials.filter((e) => e.end <= now).sort((a, b) => b.start - a.start);

  const featured = upcoming[0] || weekly;
  if (!featured) {
    container.hidden = true;
    return;
  }

  renderFeature(container, featured, weekly, now);
  renderList('events-upcoming-wrap', 'events-upcoming', upcoming.slice(1), true);
  renderList('events-past-wrap', 'events-past', past.slice(0, 6), false);

  const soonest = [featured, weekly].filter(Boolean).sort((a, b) => a.start - b.start)[0];
  updatePill(soonest, now);
  startCountdown(container, featured, () => initEvents(content));
}
