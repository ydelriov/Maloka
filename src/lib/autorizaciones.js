// Autorizaciones de imagen: formulario, búsqueda por foto y listado.
// Dos modos, según src/data/autorizaciones.json:
// · Demo (endpoint vacío): todo se guarda en localStorage de este navegador.
// · Conectado (endpoint = URL /exec de Google Apps Script): el formulario envía la autorización a Apps Script, que
//   la guarda en Google Sheets, crea el PDF en Drive y envía el correo. La búsqueda y el listado viven en la página
//   de auditoría de Apps Script, solo para cuentas de Maloka (ver apps-script/LEEME.md).
// El reconocimiento facial está en /autorizaciones/caras.js y corre en el navegador.

import config from '../data/autorizaciones.json';
import { VERSION, VIGENCIA_ANIOS, CASILLAS, RESPONSABLE } from './autorizacion-texto.js';
import { esc, fecha, estado, ESTADO_TXT, docHTML, correoHTML, correoAsunto, fichaCara, resumenCaras, personasConImagen } from './autorizacion-doc.js';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const ENDPOINT = (config.endpoint || '').trim();
const CONECTADO = !!ENDPOINT;
const CLAVE = 'maloka-autorizaciones-demo-v2';
const MAX_SOPORTE_MB = 8;
const caras = import(/* @vite-ignore */ `${BASE}/autorizaciones/caras.js`);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const decir = (el, txt, tipo = '') => { el.textContent = txt; el.className = `au-estado${tipo ? ` is-${tipo}` : ''}`; };

/* ---------- Datos (modo demo) ---------- */
function cargar() {
  try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; }
}
function guardar(lista) {
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); return true; }
  catch { alert('El navegador no dejó guardar más datos. Borra algunos registros de la demo.'); return false; }
}
function nuevoCodigo(lista) {
  const anio = new Date().getFullYear();
  const max = lista.reduce((m, r) => Math.max(m, Number(r.codigo.split('-')[2]) || 0), 0);
  return `MLK-${anio}-${String(max + 1).padStart(5, '0')}`;
}
async function huellaIntegridad(r) {
  const { integridad, ...datos } = r;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(datos)));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------- Pestañas ---------- */
const tabs = $$('.au-tab');
function abrirTab(tab) {
  tabs.forEach((t) => {
    const sel = t === tab;
    t.setAttribute('aria-selected', String(sel));
    t.tabIndex = sel ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
  });
  if (tab.id === 't-lista') pintarLista();
  if (tab.id === 't-buscar') caras.then((c) => c.cargarIA(estadoBuscar)).then(() => estadoBuscar(''), () => {});
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => abrirTab(t));
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const n = tabs[(i + d + tabs.length) % tabs.length];
    n.focus(); abrirTab(n);
  });
});
const cuenta = $('[data-cuenta]');
const actualizarCuenta = () => { if (cuenta) cuenta.textContent = cargar().length; };
actualizarCuenta();

/* ---------- Cámara (un solo diálogo para todas las fotos) ---------- */
const camDlg = $('[data-cam-dlg]'), video = $('[data-video]');
let stream = null, resolverCam = null;
function cerrarCam(valor) {
  stream?.getTracks().forEach((t) => t.stop()); stream = null;
  if (camDlg.open) camDlg.close();
  resolverCam?.(valor); resolverCam = null;
}
async function tomarConCamara() {
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 720, height: 720 }, audio: false });
  video.srcObject = stream;
  camDlg.showModal();
  await video.play();
  caras.then((c) => c.cargarIA()).catch(() => {});
  return new Promise((ok) => { resolverCam = ok; });
}
$('[data-cam-tomar]').addEventListener('click', async () => { const c = await caras; cerrarCam(c.aCanvas(video, 900)); });
$('[data-cam-cancelar]').addEventListener('click', () => cerrarCam(null));
camDlg.addEventListener('cancel', () => cerrarCam(null));

/* ---------- Fotos de cara (titular y cada menor) ---------- */
function iniciarCara(el) {
  const img = $('[data-face-img]', el), est = $('[data-face-estado]', el), quitar = $('[data-face-quitar]', el);
  const procesar = async (canvas) => {
    el.cara = null; quitar.hidden = true;
    img.src = canvas.toDataURL('image/jpeg', 0.85); img.hidden = false;
    try {
      const c = await caras;
      await c.cargarIA((t) => decir(est, t));
      decir(est, 'Buscando la cara…');
      const { cara, total } = await c.caraPrincipal(canvas);
      quitar.hidden = false;
      if (!cara) { decir(est, 'No encontramos una cara. Prueba de frente y con más luz.', 'mal'); return; }
      el.cara = cara; img.src = cara.miniatura;
      decir(est, total > 1 ? `✓ Lista. Había ${total} caras; usamos la más grande.` : '✓ Lista.', 'ok');
    } catch (e) {
      console.error(e);
      decir(est, 'No se pudo cargar el reconocimiento facial. Puedes seguir sin foto.', 'mal');
      quitar.hidden = false;
    } finally { actualizarBuscador(); }
  };
  $('[data-face-cam]', el).addEventListener('click', async () => {
    try { const c = await tomarConCamara(); if (c) await procesar(c); }
    catch { decir(est, 'No pudimos abrir la cámara. Puedes subir una foto.', 'mal'); }
  });
  $('[data-face-file]', el).addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { const c = await caras; await procesar(c.aCanvas(await c.leerImagen(f), 1200)); } catch (err) { decir(est, err.message, 'mal'); }
  });
  quitar.addEventListener('click', () => {
    el.cara = null; img.hidden = true; quitar.hidden = true; decir(est, ''); actualizarBuscador();
  });
}
const casillaBuscador = $('[data-casilla-buscador]');
function actualizarBuscador() {
  const hay = $$('[data-face]').some((el) => el.cara);
  casillaBuscador.hidden = !hay;
  if (!hay) casillaBuscador.querySelector('input').checked = false;
}

/* ---------- 1 · Formulario ---------- */
const form = $('#form-registro');
const bloqueMenores = $('[data-menores]'), filasMenores = $('[data-filas-menores]'), tplMenor = $('[data-tpl-menor]');
const casillaMenores = $('[data-casilla="menores"]');
const caraTitular = $('[data-face][data-quien="titular"]');
iniciarCara(caraTitular);

function numerarMenores() {
  $$('[data-menor]', filasMenores).forEach((m, i) => { $('[data-n]', m).textContent = i + 1; $('[data-quitar-menor]', m).hidden = i === 0; });
}
function agregarMenor() {
  const nodo = tplMenor.content.firstElementChild.cloneNode(true);
  filasMenores.append(nodo);
  iniciarCara($('[data-face]', nodo));
  $('[data-quitar-menor]', nodo).addEventListener('click', () => { nodo.remove(); numerarMenores(); actualizarBuscador(); });
  numerarMenores();
  return nodo;
}
$('[data-agregar-menor]').addEventListener('click', () => $('[data-m="nombre"]', agregarMenor()).focus());
$('[data-rep]').addEventListener('change', () => {
  const rep = $('[data-rep]').checked;
  bloqueMenores.hidden = !rep; casillaMenores.hidden = !rep;
  if (rep && !filasMenores.children.length) agregarMenor();
  if (!rep) casillaMenores.querySelector('input').checked = false;
  actualizarBuscador();
});

// Nombre y documento bajo la firma, a medida que se escriben
const ecoNombre = $('[data-eco-nombre-txt]'), ecoDoc = $('[data-eco-doc-txt]');
function eco() {
  const f = form.elements;
  ecoNombre.textContent = f.nombre.value.trim() || 'Nombre completo';
  ecoDoc.textContent = f.documento.value.trim() ? `${f.tipoDoc.value} ${f.documento.value.trim()}` : 'N° de identificación';
}
['nombre', 'documento', 'tipoDoc'].forEach((n) => form.elements[n].addEventListener('input', eco));

// Firma
const firma = $('[data-firma]');
const gf = firma.getContext('2d');
let firmado = false, trazando = false;
gf.lineWidth = 3; gf.lineCap = 'round'; gf.lineJoin = 'round'; gf.strokeStyle = '#231B2B';
const punto = (e) => {
  const r = firma.getBoundingClientRect();
  return [(e.clientX - r.left) * (firma.width / r.width), (e.clientY - r.top) * (firma.height / r.height)];
};
firma.addEventListener('pointerdown', (e) => {
  trazando = true; firma.setPointerCapture(e.pointerId);
  const [x, y] = punto(e); gf.beginPath(); gf.moveTo(x, y); gf.lineTo(x + 0.1, y + 0.1); gf.stroke();
});
firma.addEventListener('pointermove', (e) => { if (!trazando) return; const [x, y] = punto(e); gf.lineTo(x, y); gf.stroke(); firmado = true; });
['pointerup', 'pointercancel'].forEach((ev) => firma.addEventListener(ev, () => { trazando = false; }));
const borrarFirma = () => { gf.clearRect(0, 0, firma.width, firma.height); firmado = false; };
$('[data-borrar-firma]').addEventListener('click', borrarFirma);
function firmaComprimida() {
  const c = document.createElement('canvas');
  c.width = 300; c.height = 100;
  c.getContext('2d').drawImage(firma, 0, 0, 300, 100);
  return c.toDataURL('image/png');
}

// Validación y envío
const errorEl = $('[data-error]'), okEl = $('[data-ok]'), btnEnviar = $('[data-enviar]');
function fallo(msg, campo) {
  errorEl.textContent = msg; errorEl.hidden = false;
  if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } else errorEl.scrollIntoView({ block: 'center' });
  return false;
}
function leerFormulario() {
  const f = form.elements;
  const v = (n) => (f[n]?.value || '').trim();
  const rep = $('[data-rep]').checked;
  const menores = rep ? $$('[data-menor]', filasMenores).map((m) => ({
    nombre: $('[data-m="nombre"]', m).value.trim(), tipoDoc: $('[data-m="tipoDoc"]', m).value,
    documento: $('[data-m="documento"]', m).value.trim(), lugarExp: $('[data-m="lugarExp"]', m).value.trim(),
    parentesco: $('[data-m="parentesco"]', m).value
  })) : [];
  const buscador = f['ok-buscador'].checked;
  const carasForm = [];
  if (buscador && caraTitular.cara) carasForm.push({ quien: 'titular', nombre: v('nombre'), ...caraTitular.cara });
  if (buscador) $$('[data-menor]', filasMenores).forEach((m, i) => {
    const c = $('[data-face]', m).cara;
    if (c) carasForm.push({ quien: `menor-${i}`, nombre: menores[i].nombre, ...c });
  });
  return {
    calidades: $$('[name="calidad"]:checked', form).map((c) => c.value),
    titular: { nombre: v('nombre'), tipoDoc: v('tipoDoc'), documento: v('documento'), lugarExp: v('lugarExp'),
      ciudad: v('ciudad'), direccion: v('direccion'), correo: v('correo'), telefono: v('telefono') },
    menores,
    archivos: rep ? [...$('[data-soporte]').files] : [],
    autoriza: Object.fromEntries(CASILLAS.map((c) => [c.id, f[`ok-${c.id}`].checked])),
    buscador, caras: carasForm,
    web: v('web') // trampa para robots: una persona nunca la ve ni la llena
  };
}
function validar(d) {
  errorEl.hidden = true;
  $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
  const f = form.elements, t = d.titular;
  if (!d.calidades.length) return fallo('Marca en qué calidad firmas.');
  if (!t.nombre) return fallo('Escribe tu nombre completo.', f.nombre);
  if (!t.documento) return fallo('Escribe tu número de documento.', f.documento);
  if (!t.lugarExp) return fallo('Escribe el lugar de expedición del documento.', f.lugarExp);
  if (!t.ciudad) return fallo('Escribe tu ciudad de domicilio.', f.ciudad);
  if (!t.direccion) return fallo('Escribe tu dirección de domicilio.', f.direccion);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.correo)) return fallo('Revisa el correo electrónico: ahí llega la copia de la autorización.', f.correo);
  if (!t.telefono) return fallo('Escribe tu teléfono o celular.', f.telefono);
  const filas = $$('[data-menor]', filasMenores);
  for (const [i, m] of d.menores.entries()) {
    if (!m.nombre) return fallo(`Escribe el nombre del menor ${i + 1}.`, $('[data-m="nombre"]', filas[i]));
    if (!m.documento) return fallo(`Escribe el documento del menor ${i + 1}.`, $('[data-m="documento"]', filas[i]));
    if (!m.lugarExp) return fallo(`Escribe el lugar de expedición del documento del menor ${i + 1}.`, $('[data-m="lugarExp"]', filas[i]));
  }
  if (d.menores.length && !d.archivos.length) return fallo('Adjunta la copia del documento que acredita la representación del menor.', $('[data-soporte]'));
  const mb = d.archivos.reduce((s, a) => s + a.size, 0) / 1048576;
  if (mb > MAX_SOPORTE_MB) return fallo(`Los documentos adjuntos pesan ${mb.toFixed(1)} MB. El máximo es ${MAX_SOPORTE_MB} MB: toma la foto con menos resolución o adjunta un PDF.`, $('[data-soporte]'));
  if (!Object.values(d.autoriza).some(Boolean)) return fallo('Marca al menos una de las casillas de lo que autorizas.');
  if (d.menores.length && !d.autoriza.menores) return fallo('Agregaste menores: marca la casilla que autoriza el tratamiento de sus datos e imagen, o quítalos.');
  if ($$('[data-face]').some((el) => el.cara) && !d.buscador) return fallo('Agregaste fotos para el buscador: marca la casilla de la huella facial o quita las fotos.');
  if (!firmado) return fallo('Falta la firma.');
  return true;
}
const aBase64 = (file) => new Promise((ok, mal) => {
  const fr = new FileReader();
  fr.onload = () => ok(String(fr.result).split(',')[1]);
  fr.onerror = () => mal(new Error(`No se pudo leer ${file.name}.`));
  fr.readAsDataURL(file);
});

// Modo conectado: Apps Script guarda en Sheets y Drive y envía el correo. Se envía como text/plain para que el
// navegador no pida permiso previo (CORS); Apps Script lo lee igual con e.postData.contents.
async function enviarAGoogle(d) {
  const soportes = await Promise.all(d.archivos.map(async (a) => ({ nombre: a.name, tipo: a.type || 'application/octet-stream', datos: await aBase64(a) })));
  const { archivos, ...resto } = d;
  const res = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ accion: 'registrar', ...resto, soportes, firma: firmaComprimida() }) });
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || 'No se pudo guardar la autorización.');
  return { ...j.registro, caras: d.caras, firma: firmaComprimida() };
}
async function guardarEnDemo(d) {
  const lista = cargar();
  const ahora = new Date(), vence = new Date(ahora);
  vence.setFullYear(vence.getFullYear() + VIGENCIA_ANIOS);
  const { archivos, web, ...resto } = d;
  const r = { codigo: nuevoCodigo(lista), version: VERSION, creado: ahora.toISOString(), vence: vence.toISOString(),
    ...resto, soporte: archivos.map((a) => a.name), firma: firmaComprimida(), revocada: null };
  r.integridad = await huellaIntegridad(r);
  lista.push(r);
  if (!guardar(lista)) throw new Error('No se pudo guardar en este navegador.');
  actualizarCuenta();
  return r;
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = leerFormulario();
  if (!validar(d)) return;
  btnEnviar.disabled = true; btnEnviar.textContent = 'Enviando…';
  try {
    mostrarOk(CONECTADO ? await enviarAGoogle(d) : await guardarEnDemo(d));
  } catch (err) {
    console.error(err);
    fallo(CONECTADO && err instanceof TypeError
      ? 'No pudimos conectarnos. Revisa tu internet e intenta de nuevo.'
      : err.message);
  } finally {
    btnEnviar.disabled = false; btnEnviar.textContent = 'Firmar y enviar autorización';
  }
});

let ultimo = null;
function mostrarOk(r) {
  ultimo = r;
  form.hidden = true; okEl.hidden = false;
  $('[data-ok-codigo]', okEl).textContent = r.codigo;
  $('[data-ok-correo]', okEl).innerHTML = `<div class="au-mail-cab">
      <p><b>De:</b> Maloka &lt;${esc(RESPONSABLE.correo)}&gt;</p><p><b>Para:</b> ${esc(r.titular.correo)}</p>
      <p><b>Asunto:</b> ${esc(correoAsunto(r))}</p></div>${correoHTML(r)}`;
  okEl.focus(); window.scrollTo({ top: okEl.getBoundingClientRect().top + scrollY - 40, behavior: 'smooth' });
}
$('[data-ok-ver]').addEventListener('click', () => ultimo && verDoc(ultimo));
$('[data-ok-otra]').addEventListener('click', () => {
  form.reset();
  filasMenores.innerHTML = ''; bloqueMenores.hidden = true; casillaMenores.hidden = true;
  caraTitular.cara = null; $('[data-face-img]', caraTitular).hidden = true; $('[data-face-quitar]', caraTitular).hidden = true;
  decir($('[data-face-estado]', caraTitular), '');
  actualizarBuscador(); borrarFirma(); eco();
  okEl.hidden = true; form.hidden = false; form.elements.calidad[0].focus();
});

/* ---------- Copia completa firmada ---------- */
const dlg = $('[data-dlg]'), doc = $('[data-doc]');
function verDoc(r) {
  if (typeof r === 'string') r = cargar().find((v) => v.codigo === r);
  if (!r) return;
  doc.innerHTML = docHTML(r);
  dlg.showModal(); dlg.scrollTop = 0;
}
$('[data-cerrar]').addEventListener('click', () => dlg.close());
$('[data-imprimir]').addEventListener('click', () => window.print());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- 2 · Buscar por foto (modo demo) ---------- */
const drop = $('[data-drop]'), fotoInput = $('[data-foto]');
const buscarEstado = $('[data-buscar-estado]');
const estadoBuscar = (t, tipo) => decir(buscarEstado, t, tipo);
const resultado = $('[data-resultado]'), fotoCaja = $('[data-foto-caja]'), fotoImg = $('[data-foto-img]');
const resumen = $('[data-resumen]'), carasEl = $('[data-caras]');

fotoInput.addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) revisar(f); });
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-sobre'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-sobre')));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  const f = [...e.dataTransfer.files].find((v) => v.type.startsWith('image/'));
  if (f) revisar(f);
});

async function revisar(file) {
  resultado.hidden = true;
  try {
    const c = await caras;
    await c.cargarIA(estadoBuscar);
    estadoBuscar('Buscando caras en la foto…');
    const img = await c.leerImagen(file);
    const canvas = c.aCanvas(img, 1600);
    const detecciones = await c.detectar(canvas);
    fotoImg.src = img.src;
    $$('.au-caja', fotoCaja).forEach((b) => b.remove());
    carasEl.innerHTML = '';
    if (!detecciones.length) { estadoBuscar('No encontramos caras en esta foto.', 'mal'); resultado.hidden = false; resumen.textContent = ''; return; }
    const guardadas = cargar().flatMap((r) => r.caras.map((cara) => ({ ...cara, r })));
    const cuentas = { ok: 0, duda: 0, no: 0 };
    c.comparar(detecciones, guardadas).forEach((res, i) => {
      const box = res.deteccion.detection.box;
      const { tipo, html } = fichaCara(i + 1, c.recorte(canvas, box, 128), res);
      cuentas[tipo]++;
      const caja = document.createElement('div');
      caja.className = `au-caja au-caja--${tipo}`;
      Object.assign(caja.style, {
        left: `${(box.x / canvas.width) * 100}%`, top: `${(box.y / canvas.height) * 100}%`,
        width: `${(box.width / canvas.width) * 100}%`, height: `${(box.height / canvas.height) * 100}%`
      });
      caja.innerHTML = `<b>${i + 1}</b>`;
      fotoCaja.append(caja);
      const li = document.createElement('li');
      li.className = `au-cara au-cara--${tipo}`;
      li.innerHTML = html;
      carasEl.append(li);
    });
    resumen.textContent = resumenCaras(cuentas);
    estadoBuscar(guardadas.some((g) => g.descriptor.length) ? '' : 'Aún no hay autorizaciones con foto registradas: por eso nadie aparece como autorizado.');
    resultado.hidden = false;
  } catch (e) {
    console.error(e);
    estadoBuscar('No se pudo revisar la foto. Prueba con otra imagen (JPG o PNG).', 'mal');
  }
}
carasEl.addEventListener('click', (e) => { const b = e.target.closest('[data-ver]'); if (b) verDoc(b.dataset.ver); });

/* ---------- 3 · Listado (modo demo) ---------- */
const filas = $('[data-filas]'), vacio = $('[data-vacio]'), filtro = $('[data-filtro]');
const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function pintarLista() {
  const q = sinTildes(filtro.value.trim());
  const todas = cargar();
  const lista = todas.filter((r) => !q || sinTildes([r.codigo, r.titular.nombre, r.titular.documento, r.titular.correo,
    ...r.menores.flatMap((m) => [m.nombre, m.documento])].join(' ')).includes(q)).reverse();
  filas.innerHTML = lista.map((r) => {
    const est = estado(r), foto = r.caras[0]?.miniatura;
    const imagen = personasConImagen(r);
    return `<tr>
      <td><div class="au-persona">${foto ? `<img src="${foto}" alt="">` : '<span class="au-sin"></span>'}
        <div><b>${esc(r.titular.nombre)}</b><small>${esc(r.titular.tipoDoc)} ${esc(r.titular.documento)} · ${esc(r.titular.correo)}</small></div></div></td>
      <td><b>${esc(r.codigo)}</b></td>
      <td>${esc(fecha(r.creado))}</td>
      <td>${imagen.length ? imagen.map(esc).join('<br>') : '<i>Nadie: no autorizó uso de imagen</i>'}</td>
      <td><span class="au-est au-est--${est}">${ESTADO_TXT[est]}</span></td>
      <td><div class="au-acc"><button type="button" data-ver="${esc(r.codigo)}">Ver</button>${r.revocada ? '' : `<button type="button" data-revocar="${esc(r.codigo)}">Revocar</button>`}</div></td>
    </tr>`;
  }).join('');
  vacio.hidden = lista.length > 0;
  vacio.textContent = todas.length ? 'Ninguna autorización coincide con la búsqueda.' : 'Todavía no hay autorizaciones. Firma la primera en la pestaña 1.';
}
filtro.addEventListener('input', pintarLista);
filas.addEventListener('click', async (e) => {
  const ver = e.target.closest('[data-ver]');
  if (ver) return verDoc(ver.dataset.ver);
  const rev = e.target.closest('[data-revocar]');
  if (!rev) return;
  if (!confirm(`¿Revocar la autorización ${rev.dataset.revocar}? Las huellas faciales se borran y desde hoy la imagen ya no se puede usar.`)) return;
  const lista = cargar();
  const r = lista.find((v) => v.codigo === rev.dataset.revocar);
  r.revocada = new Date().toISOString();
  r.caras = r.caras.map(({ descriptor, ...resto }) => ({ ...resto, descriptor: [] }));
  r.integridad = await huellaIntegridad(r);
  guardar(lista); pintarLista();
});
$('[data-csv]').addEventListener('click', () => {
  const enc = ['Código', 'Versión', 'Fecha', 'Calidades', 'Nombre', 'Tipo doc.', 'Documento', 'Lugar expedición', 'Ciudad', 'Dirección',
    'Correo', 'Teléfono', 'Menores', ...CASILLAS.map((c) => c.corto), 'Huella facial', 'Vence', 'Estado', 'Integridad'];
  const filasCsv = cargar().map((r) => {
    const t = r.titular;
    return [r.codigo, r.version, r.creado, r.calidades.join(' | '), t.nombre, t.tipoDoc, t.documento, t.lugarExp, t.ciudad, t.direccion,
      t.correo, t.telefono, r.menores.map((m) => `${m.nombre} (${m.tipoDoc} ${m.documento}, ${m.parentesco})`).join(' | '),
      ...CASILLAS.map((c) => (r.autoriza[c.id] ? 'Sí' : 'No')), r.caras.some((c) => c.descriptor.length) ? 'Sí' : 'No',
      r.vence, ESTADO_TXT[estado(r)], r.integridad];
  });
  const csv = [enc, ...filasCsv].map((fila) => fila.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `autorizaciones-maloka-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
});
$('[data-borrar-todo]').addEventListener('click', () => {
  if (!confirm('¿Borrar todas las autorizaciones de esta demo? No se puede deshacer.')) return;
  localStorage.removeItem(CLAVE); actualizarCuenta(); pintarLista();
});
