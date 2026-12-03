// Genera los archivos compartidos de Google Apps Script a partir del código de la página, para que el texto legal,
// la copia en PDF y el correo sean idénticos en la demo y en la versión conectada.
//   npm run apps-script  →  apps-script/Compartido.gs (servidor) y apps-script/CompartidoCliente.html (auditoría)
import { readFileSync, writeFileSync } from 'node:fs';

const fuentes = ['src/lib/autorizacion-texto.js', 'src/lib/autorizacion-doc.js'];
const codigo = fuentes.map((f) => {
  const js = readFileSync(f, 'utf8')
    .replace(/^import .*?;\n/gms, '')
    .replace(/^export (const|function|async function) /gm, '$1 ');
  if (/\bexport\b|\bimport\b/.test(js.replace(/\/\/.*$/gm, ''))) throw new Error(`Quedó un import/export en ${f}`);
  return `// ===== ${f} =====\n${js.trim()}\n`;
}).join('\n');

const aviso = '// ARCHIVO GENERADO con `npm run apps-script` desde src/lib/autorizacion-texto.js y src/lib/autorizacion-doc.js.\n// No lo edites aquí: cambia esos archivos y vuelve a generarlo.\n\n';
writeFileSync('apps-script/Compartido.gs', aviso + codigo);
writeFileSync('apps-script/CompartidoCliente.html', `<script>\n${aviso}${codigo}</script>\n`);
console.log('Listo: apps-script/Compartido.gs y apps-script/CompartidoCliente.html');
