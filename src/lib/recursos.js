// Recursos educativos: tipos (con su página), públicos (con su página) y utilidades compartidas por la página
// principal (/descubre/recursos-educativos/), las 5 páginas por tipo y las 5 por público. Datos: src/data/descubre-v13.json.
import d from '../data/descubre-v13.json';

export const re = d.recursos;
export const BASE = 'descubre/recursos-educativos';

const extra = {
  visita: { slug: 'prepara-tu-visita', icono: 'compass', imagen: 'https://maloka.org/wp-content/uploads/2021/12/maloka_galeria_seccion_experimenta_experienciasinteractivas_04.jpg', alt: 'Visitantes en una sala interactiva de Maloka', texto: 'Bitácoras y consejos para que tu grupo viva la visita como exploradores.' },
  aula: { slug: 'guias-para-el-aula', icono: 'school', imagen: 'https://maloka.org/wp-content/uploads/2026/10/IMG_4612-1.jpg', alt: 'Docentes en un taller de Del museo al aula', texto: 'Guías creadas por docentes para llevar la ciencia al salón de clase.' },
  programas: { slug: 'programas-educativos', icono: 'flask', imagen: 'https://maloka.org/wp-content/uploads/elementor/thumbs/3_SAN-MARTIN-DE-PORRES_18_11_22_VISITA-A-MALOKA-e1696535851144-rc5jz703w5uq4i7e74kfr9ky71ht3whges6w2bc67k.jpg', alt: 'Estudiantes de un club STEM en Maloka', texto: 'Documentos de los programas de Maloka para colegios, familias y jóvenes.' },
  publicaciones: { slug: 'informes-y-publicaciones', icono: 'book', imagen: 'https://maloka.org/wp-content/uploads/2024/02/Libro-25-anos_-PE-768x768.jpg', alt: 'Portada del libro Maloka: 25 años inspirando mentes', texto: 'Informes de resultados, libros y cajas de herramientas de nuestros proyectos.' },
  escucha: { slug: 'escucha', icono: 'play', imagen: 'https://maloka.org/wp-content/uploads/2024/02/La-Maloka-podcast-post-redes-768x768.jpg', alt: 'Portada de La Maloka Podcast', texto: 'El pódcast de Maloka: conversaciones para escuchar, pensar y actuar.' }
};

export const todos = re.colecciones.flatMap((c) => c.items);

export const publicos = [
  { id: 'docentes', slug: 'docentes', label: 'Docentes', icono: 'school', color: 'menta', texto: 'Guías, bitácoras y materiales para planear clases y salidas.', busca: /docent/i },
  { id: 'familias', slug: 'familias', label: 'Familias', icono: 'users', color: 'amarillo', texto: 'Actividades para aprender ciencia en casa y antes de venir.', busca: /famil/i },
  { id: 'jovenes', slug: 'jovenes-y-orientadores', label: 'Jóvenes y orientadores', icono: 'compass', color: 'cielo', texto: 'Materiales para descubrir vocaciones y caminos en la ciencia.', busca: /jóven|joven|orientador/i },
  { id: 'comunidades', slug: 'comunidades-y-lideres', label: 'Comunidades y líderes', icono: 'heart', color: 'salmon', texto: 'Herramientas para trabajar la ciencia en el barrio y el territorio.', busca: /comunidad|líder|lider/i },
  { id: 'aliados', slug: 'aliados-e-investigadores', label: 'Aliados e investigadores', icono: 'building', color: 'lavanda', texto: 'Informes de resultados y publicaciones de nuestros proyectos.', busca: /aliad|investig/i }
];

// Un recurso es para un público si su texto lo menciona; «Todo público» aparece en todos.
export const publicosDe = (r) => (/todo público/i.test(r.publico) ? publicos.map((p) => p.id) : publicos.filter((p) => p.busca.test(r.publico)).map((p) => p.id));

export const tipos = re.categorias.map((c) => ({ ...c, ...extra[c.id], n: todos.filter((r) => r.categoria === c.id).length }));
export const tipo = Object.fromEntries(tipos.map((t) => [t.id, t]));
export const publicosConN = publicos.map((p) => ({ ...p, n: todos.filter((r) => publicosDe(r).includes(p.id)).length }));

export const accion = (r) => (r.formato === 'Carpeta' ? 'Abrir carpeta' : r.formato === 'Spotify' ? 'Escuchar' : r.formato === 'Libro' ? 'Leer' : 'Descargar');
export const icono = (r) => (r.formato === 'PDF' ? 'download' : r.formato === 'Spotify' ? 'play' : 'ext');
