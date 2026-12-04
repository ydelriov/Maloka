// Genera los archivos de Google Apps Script a partir del código de la página, para que la app interna, el texto
// legal, la copia en PDF y el correo sean idénticos a la demo.
//   npm run apps-script  →  apps-script/Compartido.gs (servidor) y apps-script/App.html (la aplicación completa)
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';

const aviso = (fuentes, c = '//') => `${c} ARCHIVO GENERADO con \`npm run apps-script\` desde ${fuentes}.\n${c} No lo edites aquí: cambia esos archivos y vuelve a generarlo.\n`;

/* ---------- Compartido.gs: texto legal, copia y correo para el servidor ---------- */
const fuentes = ['src/lib/autorizacion-texto.js', 'src/lib/autorizacion-doc.js'];
const codigo = fuentes.map((f) => {
  const js = readFileSync(f, 'utf8')
    .replace(/^import .*?;\n/gms, '')
    .replace(/^export (const|function|async function) /gm, '$1 ');
  if (/\bexport\b|\bimport\b/.test(js.replace(/\/\/.*$/gm, ''))) throw new Error(`Quedó un import/export en ${f}`);
  return `// ===== ${f} =====\n${js.trim()}\n`;
}).join('\n');
writeFileSync('apps-script/Compartido.gs', `${aviso(fuentes.join(' y '))}\n${codigo}`);

/* ---------- App.html: la página de Astro en modo «google», con estilos y JavaScript adentro ---------- */
// 1. Astro renderiza src/pages/autorizaciones/[app].astro en una carpeta aparte (no toca dist/)
const salida = join(tmpdir(), 'maloka-apps-script');
rmSync(salida, { recursive: true, force: true });
execFileSync('npx', ['astro', 'build', '--outDir', salida], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, APPS_SCRIPT: '1' } });
const pagina = join(salida, 'autorizaciones/google/index.html');
if (!existsSync(pagina)) throw new Error('Astro no generó autorizaciones/google/index.html');
const html = readFileSync(pagina, 'utf8');

// 2. Estilos: los <style> del head y las hojas enlazadas de _astro/, copiadas adentro
const head = html.slice(0, html.indexOf('</head>'));
const estilos = [];
for (const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|<link rel="stylesheet" href="([^"]+)"[^>]*>/g)) {
  if (m[1] != null) estilos.push(m[1]);
  else if (m[2].includes('/_astro/')) estilos.push(readFileSync(join(salida, m[2].slice(m[2].indexOf('/_astro/'))), 'utf8'));
}
// 3. Contenido: el body sin los scripts de Astro (el JavaScript va empaquetado abajo)
const cuerpo = html.slice(html.indexOf('>', html.indexOf('<body')) + 1, html.lastIndexOf('</body>'))
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
  .replace(/<a class="mk-saltar"[^>]*>.*?<\/a>/, '');
rmSync(salida, { recursive: true, force: true });

// 4. JavaScript: src/lib/autorizaciones.js y lo que importa, en un solo bloque
const res = await build({
  configFile: false, logLevel: 'warn',
  build: { write: false, minify: false, lib: { entry: 'src/lib/autorizaciones.js', formats: ['iife'], name: 'Autorizaciones', fileName: 'app' } }
});
const js = (Array.isArray(res) ? res[0] : res).output.find((o) => o.type === 'chunk').code;

const seguro = (t) => t.replace(/<\/(script|style)/gi, '<\\/$1');
const app = `<!DOCTYPE html>
<!--
${aviso('src/components/autorizaciones/App.astro, src/lib/autorizaciones.js y src/lib/caras.js', '  ')}
  Autorizaciones de imagen · Maloka. Va en el proyecto de Apps Script como archivo HTML «App».
-->
<html lang="es-CO">
<head>
  <base target="_top">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap">
  <style>
${estilos.map((e) => e.replace(/<\/style/gi, '<\\/style')).join('\n')}
  </style>
</head>
<body>
${cuerpo.trim()}
<script>
${seguro(js)}
Autorizaciones.iniciar();
</script>
</body>
</html>
`;
writeFileSync('apps-script/App.html', app);
console.log(`Listo: apps-script/Compartido.gs y apps-script/App.html (${Math.round(app.length / 1024)} KB)`);
