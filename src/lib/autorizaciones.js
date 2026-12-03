// Demo «Autorizaciones de imagen». Todo corre en el navegador: face-api.js (MIT) detecta caras y calcula una
// huella de 128 números; la búsqueda compara huellas por distancia euclidiana. Los datos viven en localStorage.
// En la versión real, guardar() y cargar() hablarían con Google Apps Script (Sheets + Drive) y el correo saldría
// con MailApp, con el HTML de correoHTML() y la copia de docHTML() en PDF.

import { RESPONSABLE, CALIDAD_REPRESENTANTE, CASILLAS, SECCIONES, CASILLA_BUSCADOR, VERSION, VIGENCIA_ANIOS, TITULO } from './autorizacion-texto.js';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const CLAVE = 'maloka-autorizaciones-demo-v2';
const UMBRAL_OK = 0.5;    // distancia ≤ 0,50: es la misma persona
const UMBRAL_DUDA = 0.6;  // 0,50–0,60: parecido, una persona confirma

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fecha = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
const fechaHora = (iso) => new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });

/* ---------- Datos ---------- */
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
function estado(r) {
  if (r.revocada) return 'revocada';
  if (new Date(r.vence) < new Date()) return 'vencida';
  return 'vigente';
}
const ESTADO_TXT = { vigente: 'Vigente', revocada: 'Revocada', vencida: 'Vencida' };
// ¿Está autorizada la imagen de esta persona dentro de la autorización?
const imagenAutorizada = (r, quien) => (quien === 'titular' ? r.autoriza.imagen : r.autoriza.menores);
function personasConImagen(r) {
  const p = [];
  if (r.autoriza.imagen) p.push(r.titular.nombre);
  if (r.autoriza.menores) r.menores.forEach((m) => p.push(`${m.nombre} (menor)`));
  return p;
}

async function huellaIntegridad(r) {
  const { integridad, ...datos } = r;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(datos)));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------- Reconocimiento facial (se carga solo cuando hace falta) ---------- */
let promesaIA;
function cargarIA(avisar) {
  if (!promesaIA) {
    avisar?.('Cargando el reconocimiento facial (unos 12 MB, solo la primera vez)…');
    promesaIA = (async () => {
      const fa = await import(/* @vite-ignore */ `${BASE}/autorizaciones/face-api.esm.js`);
      try { await fa.tf.setBackend('webgl'); await fa.tf.ready(); }
      catch { await fa.tf.setBackend('cpu'); await fa.tf.ready(); }
      const url = `${BASE}/autorizaciones/modelos`;
      await Promise.all([
        fa.nets.ssdMobilenetv1.loadFromUri(url),
        fa.nets.faceLandmark68Net.loadFromUri(url),
        fa.nets.faceRecognitionNet.loadFromUri(url)
      ]);
      return fa;
    })().catch((e) => { promesaIA = null; throw e; });
  }
  return promesaIA;
}
function aCanvas(img, max = 1400) {
  const w = img.naturalWidth || img.videoWidth || img.width;
  const h = img.naturalHeight || img.videoHeight || img.height;
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
function recorte(canvas, box, lado = 160) {
  const m = Math.max(box.width, box.height) * 0.3;
  const s = Math.max(box.width, box.height) + 2 * m;
  const x = box.x + box.width / 2 - s / 2, y = box.y + box.height / 2 - s / 2;
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d');
  g.fillStyle = '#F4F1EC'; g.fillRect(0, 0, lado, lado);
  g.drawImage(canvas, x, y, s, s, 0, 0, lado, lado);
  return c.toDataURL('image/jpeg', 0.82);
}
async function detectar(canvas) {
  const fa = await cargarIA();
  return fa.detectAllFaces(canvas, new fa.SsdMobilenetv1Options({ minConfidence: 0.5, maxResults: 60 }))
    .withFaceLandmarks().withFaceDescriptors();
}
function leerImagen(file) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => mal(new Error('No se pudo abrir la imagen.'));
    img.src = URL.createObjectURL(file);
  });
}
function distancia(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s);
}
const decir = (el, txt, tipo = '') => { el.textContent = txt; el.className = `au-estado${tipo ? ` is-${tipo}` : ''}`; };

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
  if (tab.id === 't-buscar') cargarIA(estadoBuscar).then(() => estadoBuscar(''), () => {});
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
const actualizarCuenta = () => { cuenta.textContent = cargar().length; };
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
  cargarIA().catch(() => {});
  return new Promise((ok) => { resolverCam = ok; });
}
$('[data-cam-tomar]').addEventListener('click', () => cerrarCam(aCanvas(video, 900)));
$('[data-cam-cancelar]').addEventListener('click', () => cerrarCam(null));
camDlg.addEventListener('cancel', () => cerrarCam(null));

/* ---------- Fotos de cara (titular y cada menor) ---------- */
function iniciarCara(el) {
  const img = $('[data-face-img]', el), est = $('[data-face-estado]', el), quitar = $('[data-face-quitar]', el);
  const procesar = async (canvas) => {
    el.cara = null; quitar.hidden = true;
    img.src = canvas.toDataURL('image/jpeg', 0.85); img.hidden = false;
    try {
      await cargarIA((t) => decir(est, t));
      decir(est, 'Buscando la cara…');
      const caras = await detectar(canvas);
      quitar.hidden = false;
      if (!caras.length) { decir(est, 'No encontramos una cara. Prueba de frente y con más luz.', 'mal'); return; }
      const c = caras.reduce((a, b) => (b.detection.box.area > a.detection.box.area ? b : a));
      el.cara = { descriptor: Array.from(c.descriptor, (v) => Math.round(v * 1e5) / 1e5), miniatura: recorte(canvas, c.detection.box) };
      img.src = el.cara.miniatura;
      decir(est, caras.length > 1 ? `✓ Lista. Había ${caras.length} caras; usamos la más grande.` : '✓ Lista.', 'ok');
    } catch (e) {
      console.error(e);
      decir(est, 'No se pudo cargar el reconocimiento facial. Puedes seguir sin foto.', 'mal');
      quitar.hidden = false;
    }
    actualizarBuscador();
  };
  $('[data-face-cam]', el).addEventListener('click', async () => {
    try { const c = await tomarConCamara(); if (c) await procesar(c); }
    catch { decir(est, 'No pudimos abrir la cámara. Puedes subir una foto.', 'mal'); }
  });
  $('[data-face-file]', el).addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { await procesar(aCanvas(await leerImagen(f), 1200)); } catch (err) { decir(est, err.message, 'mal'); }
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
iniciarCara($('[data-face][data-quien="titular"]'));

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
function actualizarRepresentante() {
  const rep = $('[data-rep]').checked;
  bloqueMenores.hidden = !rep; casillaMenores.hidden = !rep;
  if (rep && !filasMenores.children.length) agregarMenor();
  if (!rep) casillaMenores.querySelector('input').checked = false;
  actualizarBuscador();
}
$('[data-rep]').addEventListener('change', actualizarRepresentante);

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

// Validación y envío
const errorEl = $('[data-error]');
const okEl = $('[data-ok]');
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
    parentesco: $('[data-m="parentesco"]', m).value, _el: m
  })) : [];
  return {
    calidades: $$('[name="calidad"]:checked', form).map((c) => c.value),
    titular: { nombre: v('nombre'), tipoDoc: v('tipoDoc'), documento: v('documento'), lugarExp: v('lugarExp'),
      ciudad: v('ciudad'), direccion: v('direccion'), correo: v('correo'), telefono: v('telefono') },
    menores,
    soporte: rep ? [...$('[data-soporte]').files].map((x) => x.name) : [],
    autoriza: Object.fromEntries(CASILLAS.map((c) => [c.id, f[`ok-${c.id}`].checked])),
    buscador: f['ok-buscador'].checked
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
  for (const [i, m] of d.menores.entries()) {
    if (!m.nombre) return fallo(`Escribe el nombre del menor ${i + 1}.`, $('[data-m="nombre"]', m._el));
    if (!m.documento) return fallo(`Escribe el documento del menor ${i + 1}.`, $('[data-m="documento"]', m._el));
    if (!m.lugarExp) return fallo(`Escribe el lugar de expedición del documento del menor ${i + 1}.`, $('[data-m="lugarExp"]', m._el));
  }
  if (d.menores.length && !d.soporte.length) return fallo('Adjunta la copia del documento que acredita la representación del menor.', $('[data-soporte]'));
  if (!Object.values(d.autoriza).some(Boolean)) return fallo('Marca al menos una de las casillas de lo que autorizas.');
  if (d.menores.length && !d.autoriza.menores) return fallo('Agregaste menores: marca la casilla que autoriza el tratamiento de sus datos e imagen, o quítalos.');
  const conCara = $$('[data-face]').some((el) => el.cara);
  if (conCara && !d.buscador) return fallo('Agregaste fotos para el buscador: marca la casilla de la huella facial o quita las fotos.');
  if (!firmado) return fallo('Falta la firma.');
  return true;
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = leerFormulario();
  if (!validar(d)) return;

  const lista = cargar();
  const ahora = new Date();
  const vence = new Date(ahora); vence.setFullYear(vence.getFullYear() + VIGENCIA_ANIOS);
  const caras = [];
  const tit = $('[data-face][data-quien="titular"]');
  if (d.buscador && tit.cara) caras.push({ quien: 'titular', nombre: d.titular.nombre, ...tit.cara });
  d.menores.forEach((m, i) => {
    const el = $('[data-face]', m._el);
    if (d.buscador && el.cara) caras.push({ quien: `menor-${i}`, nombre: m.nombre, ...el.cara });
    delete m._el;
  });
  const r = {
    codigo: nuevoCodigo(lista), version: VERSION, creado: ahora.toISOString(), vence: vence.toISOString(),
    calidades: d.calidades, titular: d.titular, menores: d.menores, soporte: d.soporte,
    autoriza: d.autoriza, buscador: d.buscador, caras, firma: firmaComprimida(), revocada: null
  };
  r.integridad = await huellaIntegridad(r);
  lista.push(r);
  if (!guardar(lista)) return;
  actualizarCuenta();
  mostrarOk(r);
});
function firmaComprimida() {
  const c = document.createElement('canvas');
  c.width = 300; c.height = 100;
  c.getContext('2d').drawImage(firma, 0, 0, 300, 100);
  return c.toDataURL('image/png');
}
function mostrarOk(r) {
  form.hidden = true; okEl.hidden = false;
  $('[data-ok-codigo]', okEl).textContent = r.codigo;
  $('[data-ok-correo]', okEl).innerHTML = correoHTML(r);
  $('[data-ok-ver]', okEl).onclick = () => verDoc(r.codigo);
  okEl.focus(); window.scrollTo({ top: okEl.getBoundingClientRect().top + scrollY - 40, behavior: 'smooth' });
}
$('[data-ok-otra]').addEventListener('click', () => {
  form.reset();
  filasMenores.innerHTML = ''; bloqueMenores.hidden = true; casillaMenores.hidden = true;
  const tit = $('[data-face][data-quien="titular"]');
  tit.cara = null; $('[data-face-img]', tit).hidden = true; $('[data-face-quitar]', tit).hidden = true; decir($('[data-face-estado]', tit), '');
  actualizarBuscador(); borrarFirma(); eco();
  okEl.hidden = true; form.hidden = false; form.elements.calidad[0].focus();
});

/* ---------- Correo: resumen + copia en PDF adjunta ---------- */
function correoHTML(r) {
  const t = r.titular;
  const casillas = CASILLAS.filter((c) => !c.soloMenores || r.menores.length);
  return `
    <div class="au-mail-cab">
      <p><b>De:</b> Maloka &lt;${esc(RESPONSABLE.correo)}&gt;</p>
      <p><b>Para:</b> ${esc(t.correo)}</p>
      <p><b>Asunto:</b> Copia de tu autorización en Maloka · ${esc(r.codigo)}</p>
    </div>
    <div class="au-mail-cuerpo">
      <p>Hola, ${esc(t.nombre.split(' ')[0])}:</p>
      <p>Gracias por diligenciar la autorización única de Maloka (firmada el ${esc(fechaHora(r.creado))}). Este es el resumen de lo que autorizaste; la copia completa firmada va adjunta en PDF.</p>
      <table class="au-mail-tabla">
        <tr><td>Código</td><td>${esc(r.codigo)}</td></tr>
        <tr><td>Firmaste como</td><td>${r.calidades.map(esc).join('<br>')}</td></tr>
        <tr><td>Titular</td><td>${esc(t.nombre)} · ${esc(t.tipoDoc)} ${esc(t.documento)}</td></tr>
        ${r.menores.length ? `<tr><td>Menores que representas</td><td>${r.menores.map((m) => `${esc(m.nombre)} (${esc(m.tipoDoc)} ${esc(m.documento)}), ${esc(m.parentesco.toLowerCase())}`).join('<br>')}</td></tr>` : ''}
        <tr><td>Vigencia del uso de imagen</td><td>${VIGENCIA_ANIOS} años, hasta el ${esc(fecha(r.vence))}</td></tr>
      </table>
      <h4>Lo que autorizaste</h4>
      <ul class="au-mail-casillas">
        ${casillas.map((c) => `<li><span class="${r.autoriza[c.id] ? 'si' : 'no'}">${r.autoriza[c.id] ? '✓ Sí' : '✗ No'}</span><span>${esc(c.corto)}</span></li>`).join('')}
        ${r.caras.length || r.buscador ? `<li><span class="si">✓ Sí</span><span>Huella facial para encontrar esta autorización en las fotos</span></li>` : ''}
      </ul>
      <h4>Tus derechos</h4>
      <p>Puedes conocer, actualizar o rectificar tus datos, pedir prueba de esta autorización y revocarla cuando quieras escribiendo a <b>${esc(RESPONSABLE.correo)}</b> con tu código <b>${esc(r.codigo)}</b>. La revocatoria aplica hacia el futuro y no afecta el material ya publicado.</p>
      <p>📎 <b>Autorizacion-${esc(r.codigo)}.pdf</b> (copia completa firmada)</p>
    </div>
    <div class="au-mail-pie">${esc(RESPONSABLE.razon)} · NIT ${esc(RESPONSABLE.nit)} · ${esc(RESPONSABLE.direccion)} · ${esc(RESPONSABLE.telefono)}<br>Política de tratamiento de datos ${esc(RESPONSABLE.politica.split(' ')[0])} en ${esc(RESPONSABLE.web)}</div>`;
}

/* ---------- Copia completa firmada (el PDF adjunto) ---------- */
const dlg = $('[data-dlg]'), doc = $('[data-doc]');
const x = (si) => `<span class="au-x">[${si ? 'X' : '&nbsp;&nbsp;'}]</span>`;
function docHTML(r) {
  const t = r.titular, est = estado(r);
  const cal = ['Empleado(a) / Colaborador(a)', 'Aspirante en proceso de selección', 'Visitante / Usuario(a) / Participante en actividades', CALIDAD_REPRESENTANTE, 'Contratista / Proveedor(a)'];
  const sec = (n) => SECCIONES.find((s) => s.n === n);
  const bloque = (n) => `<h3>${n}. ${esc(sec(n).titulo)}</h3>${sec(n).html}`;
  return `
    ${r.revocada ? `<p class="au-doc-revocada">Autorización revocada el ${esc(fechaHora(r.revocada))}. Desde esa fecha no se puede usar la imagen.</p>` : ''}
    <div class="au-doc-cab">
      <div><h2>${esc(TITULO)}</h2><div>${esc(r.version)}</div></div>
      <div class="au-doc-cod">${esc(r.codigo)}<br><small class="au-est au-est--${est}">${ESTADO_TXT[est]}</small></div>
    </div>
    ${bloque(1)}
    <h3>2. Identificación del titular y/o representante legal</h3>
    <p>Calidad(es) en la(s) que suscribe esta autorización:</p>
    <ul style="list-style:none;padding-left:0">${cal.map((c) => `<li>${x(r.calidades.includes(c))} ${esc(c)}</li>`).join('')}</ul>
    <table>
      <tr><th>Nombre completo</th><td>${esc(t.nombre)}</td></tr>
      <tr><th>Tipo y N° de documento</th><td>${esc(t.tipoDoc)} ${esc(t.documento)}</td></tr>
      <tr><th>Lugar de expedición</th><td>${esc(t.lugarExp)}</td></tr>
      <tr><th>Ciudad y dirección de domicilio</th><td>${esc(t.ciudad)}, ${esc(t.direccion)}</td></tr>
      <tr><th>Correo electrónico</th><td>${esc(t.correo)}</td></tr>
      <tr><th>Teléfono / Celular</th><td>${esc(t.telefono)}</td></tr>
      <tr><th>Fecha de autorización</th><td>${esc(fechaCorta(r.creado))}</td></tr>
    </table>
    ${r.menores.length ? `
      <p><b>En representación de Niños, Niñas o Adolescentes (NNA):</b> obrando en ejercicio de la patria potestad y/o representación legal, adjunto copia del documento que acredita dicha calidad respecto de:</p>
      <table>
        <tr><th>Nombre completo del(la) menor</th><th>Documento y número</th><th>Lugar de expedición</th><th>Parentesco / calidad</th></tr>
        ${r.menores.map((m) => `<tr><td>${esc(m.nombre)}</td><td>${esc(m.tipoDoc)} ${esc(m.documento)}</td><td>${esc(m.lugarExp)}</td><td>${esc(m.parentesco)}</td></tr>`).join('')}
      </table>
      <p>Soporte adjunto: ${r.soporte.map(esc).join(', ')}</p>` : ''}
    ${[3, 4, 5, 6, 7, 8].map(bloque).join('')}
    <h3>9. Declaración de aceptación independiente y firma</h3>
    <p>Para garantizar que su consentimiento sea libre e independiente frente a cada finalidad, el titular marcó expresamente las casillas que autoriza:</p>
    <ul style="list-style:none;padding-left:0">${CASILLAS.map((c) => `<li>${x(r.autoriza[c.id])} ${esc(c.texto)}</li>`).join('')}</ul>
    ${r.buscador ? `<p class="au-doc-extra">${x(true)} ${esc(CASILLA_BUSCADOR)}<br><small>Casilla adicional de la demo, por validar con jurídica.</small></p>` : ''}
    <p>En constancia de lo anterior, firmo el presente documento:</p>
    <div class="au-doc-firma">
      <div><img src="${r.firma}" alt="Firma"><div><b>${esc(t.nombre)}</b><br>${esc(t.tipoDoc)} ${esc(t.documento)}</div></div>
      ${r.caras.map((c) => `<div><img class="au-doc-selfie" src="${c.miniatura}" alt="Foto de ${esc(c.nombre)}"><div>${esc(c.nombre)}</div></div>`).join('')}
    </div>
    <p class="au-doc-pie">Firmado electrónicamente el ${esc(fechaHora(r.creado))} · Vigencia del uso de imagen: hasta el ${esc(fecha(r.vence))}<br>
    Huella de integridad (SHA-256): ${esc(r.integridad)}<br>Si alguien cambia un dato de este registro, la huella deja de coincidir.</p>`;
}
function verDoc(codigo) {
  const r = cargar().find((v) => v.codigo === codigo);
  if (!r) return;
  doc.innerHTML = docHTML(r);
  dlg.showModal(); doc.scrollTop = 0; dlg.scrollTop = 0;
}
$('[data-cerrar]').addEventListener('click', () => dlg.close());
$('[data-imprimir]').addEventListener('click', () => window.print());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- 2 · Buscar por foto ---------- */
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
    await cargarIA(estadoBuscar);
    estadoBuscar('Buscando caras en la foto…');
    const img = await leerImagen(file);
    const canvas = aCanvas(img, 1600);
    const caras = await detectar(canvas);
    fotoImg.src = img.src;
    $$('.au-caja', fotoCaja).forEach((b) => b.remove());
    carasEl.innerHTML = '';
    if (!caras.length) { estadoBuscar('No encontramos caras en esta foto.', 'mal'); resultado.hidden = false; resumen.textContent = ''; return; }
    // Todas las caras guardadas, de todas las autorizaciones
    const guardadas = cargar().flatMap((r) => r.caras.filter((c) => c.descriptor.length).map((c) => ({ ...c, r })));
    caras.sort((a, b) => a.detection.box.x - b.detection.box.x);
    const cuentas = { ok: 0, duda: 0, no: 0 };
    caras.forEach((cara, i) => {
      let mejor = null, dMin = Infinity;
      for (const g of guardadas) {
        const d = distancia(cara.descriptor, g.descriptor);
        if (d < dMin) { dMin = d; mejor = g; }
      }
      const encontrada = mejor && dMin <= UMBRAL_DUDA;
      let tipo = encontrada ? (dMin <= UMBRAL_OK ? 'ok' : 'duda') : 'no';
      let txt = '';
      if (encontrada) {
        const est = estado(mejor.r);
        if (est === 'revocada') { tipo = 'no'; txt = 'Autorización revocada: no usar'; }
        else if (est === 'vencida') { tipo = 'no'; txt = `Autorización vencida el ${fecha(mejor.r.vence)}: no usar`; }
        else if (!imagenAutorizada(mejor.r, mejor.quien)) { tipo = 'no'; txt = 'Firmó, pero no autorizó el uso de su imagen: no usar'; }
        else txt = tipo === 'ok' ? 'Imagen autorizada' : 'Posible coincidencia: confirma que es la misma persona';
      }
      cuentas[tipo]++;

      const { x: bx, y: by, width, height } = cara.detection.box;
      const caja = document.createElement('div');
      caja.className = `au-caja au-caja--${tipo}`;
      Object.assign(caja.style, {
        left: `${(bx / canvas.width) * 100}%`, top: `${(by / canvas.height) * 100}%`,
        width: `${(width / canvas.width) * 100}%`, height: `${(height / canvas.height) * 100}%`
      });
      caja.innerHTML = `<b>${i + 1}</b>`;
      fotoCaja.append(caja);

      const li = document.createElement('li');
      li.className = `au-cara au-cara--${tipo}`;
      const enFoto = recorte(canvas, cara.detection.box, 128);
      if (!encontrada) {
        li.innerHTML = `<span class="au-cara-n">${i + 1}</span><div class="au-cara-fotos"><img src="${enFoto}" alt="Cara ${i + 1} en la foto"></div>
          <div><h3>Sin autorización encontrada</h3><p class="au-cara-est">No usar esta imagen hasta tener la autorización.</p>
          ${mejor && dMin < 0.7 ? `<p>Se parece un poco a ${esc(mejor.nombre)} (${esc(mejor.r.codigo)}), pero no lo suficiente.</p>` : ''}</div>`;
      } else {
        const r = mejor.r, esMenor = mejor.quien !== 'titular';
        li.innerHTML = `<span class="au-cara-n">${i + 1}</span>
          <div class="au-cara-fotos"><img src="${enFoto}" alt="Cara ${i + 1} en la foto"><img src="${mejor.miniatura}" alt="Foto de registro de ${esc(mejor.nombre)}"></div>
          <div><h3>${esc(mejor.nombre)}${esMenor ? ' <small>(menor)</small>' : ''}</h3><p class="au-cara-est">${esc(txt)}</p>
          <p>${esc(r.codigo)} · firmada el ${esc(fecha(r.creado))}${esMenor ? ` por ${esc(r.titular.nombre)}` : ''}<br>Vigente hasta el ${esc(fecha(r.vence))}</p>
          <button type="button" class="btn btn--enlace" data-ver="${esc(r.codigo)}">Ver autorización</button></div>`;
      }
      carasEl.append(li);
    });
    const n = caras.length;
    resumen.textContent = `${n} ${n === 1 ? 'persona' : 'personas'} en la foto: ${cuentas.ok} ${cuentas.ok === 1 ? 'autorizada' : 'autorizadas'}`
      + (cuentas.duda ? `, ${cuentas.duda} por confirmar` : '') + (cuentas.no ? `, ${cuentas.no} sin autorización` : '') + '.';
    estadoBuscar(guardadas.length ? '' : 'Aún no hay autorizaciones con foto registradas: por eso nadie aparece como autorizado.');
    resultado.hidden = false;
  } catch (e) {
    console.error(e);
    estadoBuscar('No se pudo revisar la foto. Prueba con otra imagen (JPG o PNG).', 'mal');
  }
}
carasEl.addEventListener('click', (e) => { const b = e.target.closest('[data-ver]'); if (b) verDoc(b.dataset.ver); });

/* ---------- 3 · Listado ---------- */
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
