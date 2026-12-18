/**
 * CONTENIDO DEL SITIO · IBM Z Community UA
 * ─────────────────────────────────────────────────────────────
 * Este es el ÚNICO archivo que necesitas editar para actualizar la web.
 * Al hacer push a `main`, GitHub Actions lo valida y publica el sitio.
 *
 * Reglas:
 *  • Fechas en ISO 8601 con zona horaria de Perú (-05:00):
 *      "2027-01-16T20:00:00-05:00"
 *  • Los eventos pasados pasan solos a "Eventos anteriores".
 *  • El contador apunta solo al próximo evento o a la reunión semanal.
 *  • Un enlace vacío ("") oculta el botón correspondiente.
 *  • Antes de subir puedes comprobar errores con:  npm run check
 */

export default {
  nombre: "IBM Z Community UA",
  programa: "IBM Z Student Ambassador Program",

  /* URL pública final, sin barra al final. Es obligatoria para canonical,
     sitemap, tarjetas sociales y Google Search Console. */
  siteUrl: "https://ibmz-community-ua.vercel.app",
  // Token de Google Search Console. Pega solo el valor, no la etiqueta completa.
  googleSiteVerification: "",

  /* Logos permitidos: el de la comunidad y los del programa.
     Coloca los archivos oficiales en assets/img/logos/ con estos nombres
     (o cambia la ruta aquí). Si falta un archivo, se muestra solo el texto. */
  logos: {
    comunidad: "assets/img/logos/community-ua.png",
    ibmZ: "assets/img/logos/ibm-z.png",
    yourBigYear: "assets/img/logos/your-big-year.png"
  },

  enlaces: {
    whatsapp: "https://chat.whatsapp.com/BWvJWWB3qevKkttHyBTSd6",
    discord: "https://discord.gg/mJdf8Krj",
    linkedin: "https://www.linkedin.com/in/qgrodrigo/",
    xplore: "https://ibmzxplore.influitive.com",
    // Formulario de inscripción (Google Forms, Tally…). Vacío = se oculta.
    formulario: "",
    // Repo de GitHub, p. ej. "https://github.com/usuario/ibmz-community-ua".
    // Activa "Propón una charla" y "Enviar sugerencia" (GitHub Issues).
    repo: "https://github.com/qgrodrigo/ibmz-community-ua"
  },

  /* Reunión recurrente. dia: 0 = domingo … 6 = sábado. Hora de Perú. */
  reunionSemanal: {
    titulo: "Reunión semanal de la comunidad",
    dia: 6,
    hora: 21,
    minuto: 0,
    duracionMin: 60,
    lugar: "Discord",
    enlace: "https://discord.gg/mJdf8Krj",
    descripcion: "Aprendemos, compartimos oportunidades, avanzamos en IBM Z Xplore y planificamos actividades. Abierto para todos."
  },

  /* Eventos especiales. El orden no importa. */
  eventos: [
    {
      titulo: "Meet-up #2 | IBM Z Community UA",
      inicio: "2026-11-21T20:00:00-05:00",
      duracionMin: 90,
      lugar: "Discord",
      enlace: "https://discord.gg/m6D23ZcR?event=1572775464379097190",
      descripcion: "Taller práctico de IBM Z Xplore, herramientas IBM Z y experiencias profesionales en la industria, junto a IBM Z Student Ambassadors de la Universidad Nacional de Ingeniería.",
      speakers: ["Luis Miguel Rubio", "Sebastian Orosco Montalvan", "Yael Oswaldo Varillas Aguirre"],
      etiquetas: ["Taller", "IBM Z Xplore"],
      // Datos para "Eventos anteriores" (opcionales, se ocultan si están vacíos):
      asistentes: 0,   // número real de asistentes, p. ej. 35
      foto: "",        // p. ej. "assets/img/events/meetup-2.jpg"
      recap: ""        // enlace a la publicación de LinkedIn con el resumen
    }
  ],

  /* Ruta de aprendizaje recomendada en IBM Z Xplore. */
  ruta: [
    { titulo: "Meet the Mainframe", detalle: "Qué es IBM Z, quién lo usa y por qué sigue moviendo al mundo.", nivel: "Inicio" },
    { titulo: "Xplore Essentials", detalle: "Primer contacto con z/OS, VS Code y Zowe.", nivel: "Badge 01" },
    { titulo: "Concepts", detalle: "Data sets, JCL, USS y tus primeros programas.", nivel: "Badge 02" },
    { titulo: "Advanced", detalle: "COBOL, REXX, Python, Ansible y automatización.", nivel: "Badge 03" },
    { titulo: "All Star", detalle: "El reto final de IBM Z Xplore.", nivel: "Meta" }
  ],

  equipo: [
    {
      nombre: "Rodrigo Quispe Gil",
      rol: "Fundador · IBM Z Student Ambassador",
      // Coloca el archivo con este nombre; mientras falte se muestran las iniciales.
      foto: "assets/img/team/rodrigo-quispe.jpg",
      linkedin: "https://www.linkedin.com/in/qgrodrigo/"
    },
    {
      nombre: "Rodrigo Abel Rodríguez Malca",
      rol: "Desarrollo web y experiencia digital",
      foto: "assets/img/team/rodrigo-abel.jpg",
      linkedin: "https://www.linkedin.com/in/rodrigo-abel-rodr%C3%ADguez-malca-b33ab5342/"
    }
  ],

  /* Puestos abiertos en el equipo organizador. */
  rolesAbiertos: ["Diseño y redes sociales", "Organización de eventos", "Mentoría técnica"],

  faq: [
    { p: "¿Qué es IBM Z?", r: "IBM Z es la familia de servidores empresariales (mainframes) de IBM. Bancos, aseguradoras, aerolíneas y gobiernos lo usan para procesar grandes volúmenes de transacciones con alta seguridad y disponibilidad." },
    { p: "¿Necesito experiencia previa?", r: "No. Damos la bienvenida a estudiantes de todos los niveles. IBM Z Xplore y nuestras actividades empiezan desde cero." },
    { p: "¿IBM Z Xplore es gratuito?", r: "Sí. Es la plataforma oficial de IBM para aprender IBM Z sin costo. Incluye laboratorios prácticos e insignias digitales verificables." },
    { p: "¿Pueden participar estudiantes de otras universidades o carreras?", r: "Sí. La comunidad está abierta a cualquier universidad y carrera. Solo necesitas curiosidad y ganas de aprender." },
    { p: "¿Cómo me uno?", r: "Pulsa «Unirme a la comunidad» y entrarás al grupo de WhatsApp. Desde ahí te enteras de reuniones, eventos y recursos." },
    { p: "¿Puedo dar una charla o proponer un taller?", r: "Sí. Escríbenos por WhatsApp o Discord, o usa el botón «Propón una charla» de esta página." }
  ]
};
