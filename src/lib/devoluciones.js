// Cancelaciones y devoluciones: la página y todos sus enlaces salen solo cuando «publicar» es true
// (src/data/devoluciones-v13.json). Para revisarlos en local sin publicarlos: VER_DEVOLUCIONES=1 npm run build.
import d from '../data/devoluciones-v13.json';
export const devolucionesActivas = d.publicar === true || process.env.VER_DEVOLUCIONES === '1';
export const devoluciones = d;
