// Índice del buscador global: todas las páginas del sitio V13 con título, resumen, grupo y palabras clave.
// Lo sirve /seleccion/buscar-indice.json y lo usan el panel del header (NBuscador) y la página /seleccion/buscar/.
// En WordPress: la búsqueda nativa (widget Formulario de búsqueda + plantilla de Resultados en el Theme Builder).
import { url } from './url.js';
import { agenda, slug as slugEvento, hoy } from './agenda.js';
import { noticias, slugNoticia } from './noticias.js';
import { todos as recursos, tipos as tiposRec, publicosConN, BASE } from './recursos.js';
import { devolucionesActivas } from './devoluciones.js';
import xp from '../data/experiencias-v13.json';
import crea from '../data/crea-v13.json';
import pr from '../data/proyectos-v13.json';
import cv from '../data/conoce-v13.json';
import faq from '../data/faq-v13.json';

const G = 'seleccion';
const u = (p) => url(`${G}/${p}`);
const corto = (s = '', n = 150) => { const t = String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };

// Tipos de resultado, con la etiqueta y el color de su chip (igual que la búsqueda de pruebas.maloka.org).
export const GRUPOS = [
  { id: 'paginas', label: 'Página', plural: 'Páginas', color: 'menta', icono: 'file' },
  { id: 'experiencias', label: 'Experiencia', plural: 'Experiencias', color: 'amarillo', icono: 'compass' },
  { id: 'agenda', label: 'Evento', plural: 'Eventos', color: 'cielo', icono: 'cal' },
  { id: 'crea', label: 'Proyecto', plural: 'Proyectos', color: 'salmon', icono: 'bulb' },
  { id: 'recursos', label: 'Recurso educativo', plural: 'Recursos educativos', color: 'menta', icono: 'download' },
  { id: 'noticias', label: 'Noticia', plural: 'Noticias', color: 'lavanda', icono: 'news' },
  { id: 'preguntas', label: 'Pregunta frecuente', plural: 'Preguntas frecuentes', color: 'amarillo', icono: 'help' }
];

export const SUGERENCIAS = ['Horarios', 'Tarifas', 'Cine Domo', 'Laboratorios', 'Colegios', 'Cumpleaños', 'Cómo llegar', 'Maloka Puertas Abiertas'];

const paginas = [
  ['Visítanos', 'visitanos/', 'Horarios, tarifas, combos, Cine Domo, cómo llegar, servicios y accesibilidad.', 'visita entradas boletas'],
  ['Horarios', 'visitanos/#horarios', 'Todos los días de 9:30 a. m. a 6:00 p. m. Venta de entradas hasta las 5:00 p. m.', 'hora abierto abren cierran horario'],
  ['Tarifas y combos', 'visitanos/#tarifas', 'Precios de las entradas, laboratorios y combos. Compra en TuBoleta.', 'precio precios costo valor entradas boletas comprar combo'],
  ['Funciones del Cine Domo', 'visitanos/#funciones', 'Películas del Cine Domo, shows láser y artes escénicas.', 'pelicula peliculas domo laser funcion'],
  ['Cómo llegar', 'visitanos/#llegar', 'Dirección, transporte público, parqueadero y mapa.', 'direccion ubicacion mapa parqueadero transmilenio bus'],
  ['Servicios', 'visitanos/#servicios', 'Parqueadero, restaurante, confitería, wifi y canchas de pádel.', 'comida restaurante parqueadero wifi padel'],
  ['Accesibilidad', 'visitanos/#accesibilidad', 'Información para personas con discapacidad y Maloka Puertas Abiertas.', 'discapacidad silla de ruedas accesible'],
  ['Agéndate', 'agendate/', 'Programación de eventos, talleres, funciones y actividades.', 'eventos programacion calendario agenda'],
  ['Ven en grupo', 'ven-en-grupo/', 'Salidas escolares, cumpleaños y eventos corporativos. Cotiza tu visita.', 'colegio colegios grupos cumpleanos empresas eventos cotizar cotizacion'],
  ['Descubre', 'descubre/', 'Conoce Maloka, sus experiencias y los recursos educativos.', ''],
  ['Experiencias', 'descubre/experiencias/', 'Salas interactivas, Cine Domo, laboratorios y exposiciones.', 'salas exposiciones'],
  ['Conoce Maloka', 'descubre/conoce-maloka/', 'Quiénes somos, historia, equipo e informes de gestión.', 'quienes somos historia mision'],
  ['Recursos educativos', `${BASE}/`, 'Guías, bitácoras, informes y publicaciones gratis para descargar.', 'descargas guias material docentes'],
  ['Crea con Maloka', 'crea-con-maloka/', 'Programas, proyectos y alianzas para llevar la ciencia a más lugares.', 'proyectos alianzas programas'],
  ['Noticias', 'noticias/', 'Lo más reciente de Maloka.', 'prensa novedades'],
  ['Preguntas frecuentes', 'preguntas-frecuentes/', 'Respuestas sobre la visita, los grupos, los eventos y Maloka.', 'faq dudas ayuda'],
  ['Maloka Puertas Abiertas', 'maloka-puertas-abiertas-mpa/', 'Acceso gratuito para docentes, estratos 1 y 2, Sisbén y personas con discapacidad.', 'mpa gratis gratuito beneficio'],
  ['Contacto', 'contacto/', 'WhatsApp, teléfono, correo y PQRSF.', 'telefono whatsapp correo pqrsf contactar'],
  ['Contratación', 'contratacion/', 'Convocatorias y procesos de contratación de Maloka.', 'convocatorias proveedores licitacion'],
  ['ESAL', 'esal/', 'Documentos de Maloka como entidad sin ánimo de lucro.', 'documentos sin animo de lucro dian'],
  ['Tratamiento de datos', 'tratamiento-de-datos/', 'Política de tratamiento de datos personales.', 'privacidad datos personales habeas data'],
  ...(devolucionesActivas ? [['Cancelaciones y devoluciones', 'cancelaciones-y-devoluciones/', 'Condiciones de cancelación y devolución de dinero.', 'reembolso devolver dinero cancelar']] : [])
].map(([titulo, p, texto, claves]) => ({ g: 'paginas', t: titulo, u: u(p), d: texto, k: claves }));

export function indice() {
  const it = [...paginas];
  xp.items.forEach((e) => it.push({ g: 'experiencias', i: e.imagen, t: e.titulo, u: u(`descubre/experiencias/${e.slug}/`), d: corto(e.resumen || e.lead), k: e.tipo || '' }));
  agenda.eventos.filter((e) => (e.fechaFin || e.fecha) >= hoy).forEach((e) => it.push({ g: 'agenda', t: e.titulo, u: u(`agendate/${slugEvento(e)}/`), d: corto(e.resumen), k: `${e.tipo || ''} ${e.lugar || ''}` }));
  crea.lineas.forEach((l) => it.push({ g: 'crea', i: l.imagen, t: l.titulo, u: u(`crea-con-maloka/${l.slug}/`), d: corto(l.corto || l.frase || l.lead), k: '' }));
  pr.items.forEach((p) => it.push({ g: 'crea', i: p.imagen, t: p.titulo, u: u(`crea-con-maloka/${p.linea}/${p.slug}/`), d: corto(p.frase), k: `${p.aliado || ''} ${p.lugar || ''}` }));
  cv.paginas.forEach((p) => it.push({ g: 'paginas', t: p.titulo, u: u(`descubre/conoce-maloka/${p.slug}/`), d: corto(p.corto || p.lead), k: '' }));
  tiposRec.forEach((t) => it.push({ g: 'recursos', i: t.imagen, t: t.label, u: u(`${BASE}/${t.slug}/`), d: t.texto, k: 'recursos educativos' }));
  publicosConN.forEach((p) => it.push({ g: 'recursos', t: `Recursos para ${p.label.toLowerCase()}`, u: u(`${BASE}/para/${p.slug}/`), d: p.texto, k: 'recursos educativos' }));
  recursos.forEach((r) => it.push({ g: 'recursos', i: r.imagen, t: r.titulo, u: r.url, ext: true, d: corto(r.texto), k: `${r.formato} ${r.publico}` }));
  noticias.items.forEach((n) => it.push({ g: 'noticias', i: n.imagen, f: n.fecha, t: n.titulo, u: u(`noticias/${slugNoticia(n)}/`), d: corto(n.resumen), k: n.categoria || '' }));
  faq.categorias.forEach((c) => c.preguntas.forEach((q) => it.push({ g: 'preguntas', t: q.p, u: u(`preguntas-frecuentes/#${c.id}`), d: corto(q.r), k: c.label })));
  return it;
}
