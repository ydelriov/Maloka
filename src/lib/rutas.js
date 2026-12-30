// A dónde lleva cada ítem del menú, del footer y de los accesos de la home. Lo que no aparece aquí apunta a «#».
// Las páginas internas están ocultas por ahora (src/ocultas): con MOSTRAR_PAGINAS = false todo apunta a «#».
import { url } from './url.js';

export const MOSTRAR_PAGINAS = false;

const RUTAS = {
  // Visítanos
  'Visítanos': 'visitanos/',
  'Horarios y tarifas': 'visitanos/#horarios',
  'Cómo llegar': 'visitanos/#llegar',
  'Servicios': 'visitanos/#servicios',
  'Servicios y accesibilidad': 'visitanos/#servicios',
  'Accesibilidad': 'visitanos/#accesibilidad',
  'Experiencias': 'visitanos/#experiencias',
  'Preguntas frecuentes': 'preguntas-frecuentes/',
  'Guía digital': 'visitanos/#servicios',
  'Planea tu visita': 'visitanos/',
  'Todas las experiencias': 'visitanos/#experiencias',
  'Conoce las salas': 'visitanos/#experiencias',
  'Ver laboratorios': 'visitanos/#experiencias',
  'Explorar': 'visitanos/#experiencias',
  'Salas interactivas': 'descubre/experiencias/#salas',
  'Laboratorios': 'descubre/experiencias/laboratorios/',
  'Sala Digital': 'descubre/experiencias/sala-digital/',
  'Ver funciones': 'visitanos/#funciones',
  'Toda la programación': 'agendate/',
  'Ver todas': 'noticias/',
  // Agéndate
  'Agéndate': 'agendate/',
  'Programación': 'agendate/',
  'Cine Domo': 'descubre/experiencias/cine-domo/',
  // Ven en grupo
  'Ven en grupo': 'ven-en-grupo/',
  'Colegios y universidades': 'ven-en-grupo/#colegios',
  'Cumpleaños': 'ven-en-grupo/#cumpleanos',
  'Empresas y eventos': 'ven-en-grupo/#empresas',
  'Maloka Puertas Abiertas': 'maloka-puertas-abiertas-mpa/',
  'MPA': 'maloka-puertas-abiertas-mpa/',
  'Cotiza tu visita': 'ven-en-grupo/#cotizar',
  // Descubre
  'Descubre': 'descubre/',
  'Conoce Maloka': 'descubre/conoce-maloka/',
  'Descubre experiencias': 'descubre/experiencias/',
  'Recursos educativos': 'descubre/recursos-educativos/',
  // Páginas de Conoce Maloka (también las usa el footer)
  '¿Qué es Maloka?': 'descubre/conoce-maloka/',
  'Prensa': 'noticias/',
  'Sala de prensa': 'noticias/',
  'Informes de gestión': 'descubre/conoce-maloka/informes-de-gestion/',
  'Junta Directiva': 'descubre/conoce-maloka/junta-directiva/',
  'Sistema Integrado de Gestión': 'descubre/conoce-maloka/sistema-integrado-de-gestion/',
  'Trabaja con nosotros': 'descubre/conoce-maloka/trabaja-con-nosotros/',
  'Noticias': 'noticias/',
  // Crea con Maloka
  'Crea con Maloka': 'crea-con-maloka/',
  'Patrocinios y alianzas': 'crea-con-maloka/patrocinios-y-alianzas/',
  'Experiencias museográficas': 'crea-con-maloka/experiencias-museograficas/',
  'Acompañamiento pedagógico': 'crea-con-maloka/acompanamiento-pedagogico/',
  'Investigación y consultoría': 'crea-con-maloka/investigacion-y-consultoria/',
  'Maloka viajera': 'crea-con-maloka/maloka-viajera/',
  'Hablemos de tu proyecto': 'crea-con-maloka/#contacto',
  // Páginas institucionales del footer
  'Contacto': 'contacto/',
  'Contratación': 'contratacion/',
  'ESAL': 'esal/',
  'Tratamiento de datos': 'tratamiento-de-datos/',
  'Cancelaciones y devoluciones': 'cancelaciones-y-devoluciones/'
};

export const ruta = (label) => (MOSTRAR_PAGINAS && RUTAS[label] ? url(RUTAS[label]) : '#');

/** Enlace a una página interna por su ruta (p. ej. «agendate/»); «#» mientras estén ocultas. */
export const pagina = (path) => (MOSTRAR_PAGINAS ? url(path) : '#');

/** Para un grupo publicado (p. ej. «seleccion»): los enlaces de Visítanos, Agéndate, Noticias y Ven en grupo van a sus páginas dentro del
 *  grupo (/seleccion/visitanos/…, /seleccion/agendate/…); el resto sigue como `ruta`. Sin grupo, es igual a `ruta`. */
export const rutaPara = (grupo) => (label) =>
  grupo && /^(visitanos|agendate|noticias|ven-en-grupo|crea-con-maloka|descubre|contacto|contratacion|esal|tratamiento-de-datos|preguntas-frecuentes|maloka-puertas-abiertas-mpa|cancelaciones-y-devoluciones)\//.test(RUTAS[label] || '') ? url(`${grupo}/${RUTAS[label]}`) : ruta(label);
