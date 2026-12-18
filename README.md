# IBM Z Community UA

Sitio web de **IBM Z Community UA**, comunidad universitaria del **IBM Z Student Ambassador Program**.
Es un sitio estático (HTML, CSS y JavaScript sin frameworks) que se publica gratis en GitHub Pages.

## Estructura

```
.
├── index.html                  Página principal (estructura y textos fijos)
├── 404.html                    Página de error
├── data/
│   └── content.js              ← CONTENIDO EDITABLE: eventos, enlaces, equipo, FAQ…
├── assets/
│   ├── css/
│   │   ├── tokens.css          Paleta oficial, fuentes y medidas
│   │   ├── base.css            Reset, tipografía y utilidades
│   │   ├── components.css      Botones, tarjetas, etiquetas, toast
│   │   ├── layout.css          Navegación, secciones y footer
│   │   ├── sections.css        Estilos de cada sección
│   │   └── animations.css      Animaciones y movimiento reducido
│   ├── js/
│   │   ├── main.js             Punto de entrada
│   │   └── modules/            Un módulo por responsabilidad
│   │       ├── events.js       Agenda automática y cuenta regresiva
│   │       ├── calendar.js     Google Calendar y archivos .ics
│   │       ├── dates.js        Fechas en hora de Perú
│   │       ├── render.js       Pinta el contenido de data/content.js
│   │       ├── nav.js          Navegación y menú móvil
│   │       ├── effects.js      Scroll, contadores, efectos de cursor
│   │       ├── hero.js         Terminal animada y palabra rotativa
│   │       ├── hero-canvas.js  Fondo animado del hero
│   │       ├── share.js        Compartir y código QR
│   │       └── utils.js        Utilidades comunes
│   └── img/logos/              Logos oficiales (ver README dentro)
├── scripts/validate.js         Valida data/content.js
└── .github/
    ├── workflows/deploy.yml    Valida y publica en cada push
    ├── workflows/links.yml     Revisa enlaces cada lunes
    ├── ISSUE_TEMPLATE/         Formularios: proponer charla, sugerencias
    └── dependabot.yml          Mantiene actualizadas las Actions
```

## Identidad visual

Según las guías del IBM Z Student Ambassador Program:

| Color      | Código    |
| ---------- | --------- |
| Pink       | `#e801a0` |
| Beige      | `#fffff0` |
| Navy Blue  | `#1d0f33` |
| Sky Blue   | `#78a9ff` |
| Turquoise  | `#47dbd9` |

- Títulos: **IBM Plex Mono**. Subtítulos: **Poppins Medium**.
- Logos: solo los del programa (Your Big Year, IBM Z) y el de la comunidad. Para otros servicios (WhatsApp, Discord, LinkedIn) se usan iconos genéricos.

## Qué se actualiza solo

- **Agenda:** los eventos pasan solos a "Eventos anteriores" cuando terminan.
- **Próximo encuentro:** se destaca el próximo evento especial o, si no hay, la reunión semanal (calculada en hora de Perú).
- **Cuenta regresiva** en el hero y en la agenda. Cuando un evento termina, la agenda se recalcula sin recargar la página.
- **Calendario:** botones para Google Calendar y archivo `.ics` con recordatorio 30 min antes.
- **QR** para afiches, generado con la URL de la página.
- **Publicación:** cada push a `main` valida el contenido y publica en GitHub Pages.
- **Enlaces:** cada lunes se revisan. Si una invitación de Discord o WhatsApp caduca, se abre un issue.
- **Propuestas de charla y sugerencias** con formularios de GitHub Issues.

## Cómo actualizar el contenido

Edita solo `data/content.js`. Por ejemplo, para añadir un evento:

```js
{
  titulo: "Meet-up #3 | IBM Z Community UA",
  inicio: "2027-01-16T20:00:00-05:00",   // hora de Perú
  duracionMin: 90,
  lugar: "Discord",
  enlace: "https://discord.gg/...",
  descripcion: "…",
  speakers: ["Nombre Apellido"],
  etiquetas: ["Taller"]
}
```

Comprueba que no haya errores y sube los cambios:

```bash
npm run check
git add . && git commit -m "Añade Meet-up #3" && git push
```

## Ver la web en tu computadora

El JavaScript usa módulos ES, así que hay que abrir la web con un servidor local (no con doble clic):

```bash
npm run dev        # abre http://localhost:5173
```

También sirve la extensión **Live Server** de VS Code.

## Publicar en GitHub Pages (una sola vez)

1. Sube el proyecto a un repositorio de GitHub en la rama `main`.
2. En el repositorio entra a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.
3. Haz push. En la pestaña **Actions** verás el workflow "Validar y publicar". Al terminar, la URL aparece en Settings → Pages (`https://USUARIO.github.io/REPO/`).
4. Copia la URL del repositorio en `data/content.js` → `enlaces.repo` para activar "Propón una charla" y "Enviar sugerencia".

## SEO y aparición en Google

La web incluye metadatos sociales, datos estructurados de organización, eventos y preguntas frecuentes, `robots.txt`, imagen para compartir y generación automática de `sitemap.xml`.

Para activar la indexación:

1. Publica el sitio y copia su URL HTTPS final.
2. Pega esa URL, sin barra final, en `data/content.js` → `siteUrl`.
3. Ejecuta `npm.cmd run seo` o haz push; GitHub Actions generará `robots.txt` y `sitemap.xml`.
4. Añade la propiedad en [Google Search Console](https://search.google.com/search-console/).
5. Envía `https://TU-DOMINIO/sitemap.xml` desde Search Console y solicita la indexación de la página principal.
6. Comparte la página desde las redes y sitios oficiales de la universidad. Los enlaces reales y el contenido actualizado ayudan más al posicionamiento que repetir palabras clave.

Una página en `localhost` no puede aparecer en Google. La indexación y la posición no son inmediatas ni se pueden garantizar.

## Modo oscuro

El sitio detecta el tema del sistema en la primera visita. El botón de sol/luna permite cambiarlo y guarda la preferencia en el navegador. Ambos temas usan únicamente los cinco colores oficiales del programa.

## Accesibilidad y rendimiento

- HTML semántico, navegación con teclado, enlace "Saltar al contenido" y foco visible.
- Respeta `prefers-reduced-motion`: sin animaciones si el sistema lo pide.
- El fondo animado se pausa cuando no está visible o la pestaña está oculta.
- Contraste AA: los botones principales usan turquesa con texto navy (10.6:1).

## Organizador

**Rodrigo Quispe Gil**, IBM Z Student Ambassador.

---

IBM, IBM Z e IBM Z Xplore son marcas de IBM Corporation. Iniciativa estudiantil independiente.
