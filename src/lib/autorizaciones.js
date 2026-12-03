// Demo «Autorizaciones de imagen». Todo corre en el navegador: face-api.js (MIT) detecta caras y calcula una
// huella de 128 números; la búsqueda compara huellas por distancia euclidiana. Los datos viven en localStorage.
// En la versión real, guardar() y cargar() hablarían con Google Apps Script (Sheets + Drive) y el correo saldría
// con MailApp.

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const CLAVE = 'maloka-autorizaciones-demo-v1';
const UMBRAL_OK = 0.5;    // distancia ≤ 0,50: es la misma persona
const UMBRAL_DUDA = 0.6;  // 0,50–0,60: parecido, una persona confirma

const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fecha = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
const fechaHora = (iso) => new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });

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
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => mal(new Error('No se pudo abrir la imagen.'));
    img.src = url;
  });
}
function distancia(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s);
}

/* ---------- Pestañas ---------- */
const tabs = [...document.querySelectorAll('.au-tab')];
function abrirTab(tab) {
  tabs.forEach((t) => {
    const sel = t === tab;
    t.setAttribute('aria-selected', String(sel));
    t.tabIndex = sel ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
  });
  if (tab.id === 't-lista') pintarLista();
  if (tab.id === 't-buscar') cargarIA(estadoBuscar).then(() => estadoBuscar(''), () => {});
  if (tab.id !== 't-registro') detenerCam();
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

/* ---------- 1 · Registro ---------- */
const form = $('#form-registro');
const acudiente = $('[data-acudiente]');
$('[data-menor]').addEventListener('change', (e) => {
  acudiente.hidden = !e.target.checked;
  acudiente.querySelectorAll('input').forEach((i) => { i.required = e.target.checked; });
});

// Selfie
const video = $('[data-video]'), selfieImg = $('[data-selfie-img]'), camVacio = $('[data-cam-vacio]');
const btnCam = $('[data-abrir-cam]'), btnTomar = $('[data-tomar]'), btnQuitar = $('[data-quitar-selfie]');
const selfieEstado = $('[data-selfie-estado]');
const bio = $('[data-bio]');
let stream = null;
let selfie = null; // { descriptor: number[], miniatura: dataURL }

const decir = (el, txt, tipo = '') => { el.textContent = txt; el.className = `au-estado${tipo ? ` is-${tipo}` : ''}`; };

function detenerCam() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null; video.hidden = true; btnTomar.hidden = true; btnCam.hidden = false;
}
btnCam.addEventListener('click', async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 720, height: 720 }, audio: false });
    video.srcObject = stream; await video.play();
    video.hidden = false; selfieImg.hidden = true; camVacio.hidden = true;
    btnCam.hidden = true; btnTomar.hidden = false;
    decir(selfieEstado, 'Mira a la cámara, con buena luz y sin gafas oscuras.');
    cargarIA().catch(() => {});
  } catch {
    decir(selfieEstado, 'No pudimos abrir la cámara. Puedes subir una foto.', 'mal');
  }
});
btnTomar.addEventListener('click', async () => {
  const c = aCanvas(video, 900);
  detenerCam();
  await procesarSelfie(c);
});
$('[data-selfie-file]').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  detenerCam();
  try { await procesarSelfie(aCanvas(await leerImagen(f), 1200)); }
  catch (err) { decir(selfieEstado, err.message, 'mal'); }
});
btnQuitar.addEventListener('click', () => {
  selfie = null; selfieImg.hidden = true; camVacio.hidden = false; btnQuitar.hidden = true; bio.checked = false;
  decir(selfieEstado, '');
});

async function procesarSelfie(canvas) {
  selfie = null; btnQuitar.hidden = true;
  selfieImg.src = canvas.toDataURL('image/jpeg', 0.85); selfieImg.hidden = false; camVacio.hidden = true;
  try {
    await cargarIA((t) => decir(selfieEstado, t));
    decir(selfieEstado, 'Buscando tu cara…');
    const caras = await detectar(canvas);
    if (!caras.length) {
      decir(selfieEstado, 'No encontramos una cara. Prueba de frente y con más luz.', 'mal');
      btnQuitar.hidden = false; return;
    }
    const cara = caras.reduce((a, b) => (b.detection.box.area > a.detection.box.area ? b : a));
    selfie = {
      descriptor: Array.from(cara.descriptor, (v) => Math.round(v * 1e5) / 1e5),
      miniatura: recorte(canvas, cara.detection.box)
    };
    selfieImg.src = selfie.miniatura;
    btnQuitar.hidden = false;
    bio.checked = true;
    decir(selfieEstado, caras.length > 1 ? `✓ Listo. Había ${caras.length} caras; usamos la más grande.` : '✓ Listo, tenemos tu huella facial.', 'ok');
  } catch (e) {
    console.error(e);
    decir(selfieEstado, 'No se pudo cargar el reconocimiento facial. Puedes registrarte sin selfie.', 'mal');
    btnQuitar.hidden = false;
  }
}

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
firma.addEventListener('pointermove', (e) => {
  if (!trazando) return;
  const [x, y] = punto(e); gf.lineTo(x, y); gf.stroke(); firmado = true;
});
['pointerup', 'pointercancel'].forEach((ev) => firma.addEventListener(ev, () => { trazando = false; }));
$('[data-borrar-firma]').addEventListener('click', () => { gf.clearRect(0, 0, firma.width, firma.height); firmado = false; });

// Envío
const errorEl = $('[data-error]');
const okEl = $('[data-ok]');
function fallo(msg, campo) {
  errorEl.textContent = msg; errorEl.hidden = false;
  if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } else errorEl.scrollIntoView({ block: 'center' });
  return false;
}
function validar(d) {
  errorEl.hidden = true;
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  const f = form.elements;
  if (!d.nombre) return fallo('Escribe el nombre completo.', f.nombre);
  if (!d.documento) return fallo('Escribe el número de documento.', f.documento);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo)) return fallo('Revisa el correo electrónico: ahí llega la autorización.', f.correo);
  if (!d.actividad) return fallo('Elige la actividad o el evento.', f.actividad);
  if (d.menor && !d.acudiente) return fallo('Escribe el nombre del acudiente.', f.acudiente);
  if (d.menor && !d.docAcudiente) return fallo('Escribe el documento del acudiente.', f.docAcudiente);
  if (!d.usos.length) return fallo('Marca al menos un uso autorizado.');
  if (selfie && !bio.checked) return fallo('Marca la casilla de la huella facial o quita la selfie.');
  if (!firmado) return fallo('Falta la firma.');
  if (!f.datos.checked) return fallo('Para continuar, acepta la política de tratamiento de datos.');
  return true;
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = form.elements;
  const v = (n) => (f[n]?.value || '').trim();
  const d = {
    nombre: v('nombre'), tipoDoc: v('tipoDoc'), documento: v('documento'), correo: v('correo'), celular: v('celular'),
    actividad: v('actividad'), menor: f.menor.checked,
    acudiente: f.menor.checked ? v('acudiente') : '', docAcudiente: f.menor.checked ? v('docAcudiente') : '',
    parentesco: f.menor.checked ? v('parentesco') : '',
    usos: [...form.querySelectorAll('[name="usos"]:checked')].map((c) => c.value)
  };
  if (!validar(d)) return;

  const lista = cargar();
  const ahora = new Date();
  const vence = new Date(ahora); vence.setFullYear(vence.getFullYear() + Number(v('vigencia')));
  const r = {
    codigo: nuevoCodigo(lista), creado: ahora.toISOString(), vence: vence.toISOString(), vigencia: Number(v('vigencia')),
    ...d,
    descriptor: selfie && bio.checked ? selfie.descriptor : null,
    miniatura: selfie && bio.checked ? selfie.miniatura : null,
    firma: firmaComprimida(),
    revocada: null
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
  okEl.querySelector('[data-ok-codigo]').textContent = r.codigo;
  okEl.querySelector('[data-ok-codigo2]').textContent = r.codigo;
  okEl.querySelector('[data-ok-codigo3]').textContent = r.codigo;
  okEl.querySelector('[data-ok-correo]').textContent = r.correo;
  okEl.querySelector('[data-ok-nombre]').textContent = (r.menor ? r.acudiente : r.nombre).split(' ')[0];
  okEl.querySelector('[data-ok-ver]').onclick = () => verDoc(r.codigo);
  okEl.focus(); window.scrollTo({ top: okEl.getBoundingClientRect().top + scrollY - 40, behavior: 'smooth' });
}
$('[data-ok-otra]').addEventListener('click', () => {
  form.reset(); acudiente.hidden = true; selfie = null;
  selfieImg.hidden = true; camVacio.hidden = false; btnQuitar.hidden = true; decir(selfieEstado, '');
  gf.clearRect(0, 0, firma.width, firma.height); firmado = false;
  okEl.hidden = true; form.hidden = false; form.elements.nombre.focus();
});

/* ---------- Comprobante ---------- */
const dlg = $('[data-dlg]'), doc = $('[data-doc]');
function verDoc(codigo) {
  const r = cargar().find((x) => x.codigo === codigo);
  if (!r) return;
  const est = estado(r);
  doc.innerHTML = `
    ${r.revocada ? `<p class="au-doc-revocada">Autorización revocada el ${esc(fechaHora(r.revocada))}. Ya no se puede usar esta imagen.</p>` : ''}
    <div class="au-doc-cab">
      <div><h2>Autorización de uso de imagen</h2><div>Corporación Maloka de Ciencia, Tecnología e Innovación · Bogotá</div></div>
      <div class="au-doc-cod">${esc(r.codigo)}<br><small class="au-est au-est--${est}">${ESTADO_TXT[est]}</small></div>
    </div>
    <dl>
      <dt>${r.menor ? 'Menor fotografiado' : 'Nombre'}</dt><dd>${esc(r.nombre)}</dd>
      <dt>Documento</dt><dd>${esc(r.tipoDoc)} ${esc(r.documento)}</dd>
      ${r.menor ? `<dt>Firma como</dt><dd>${esc(r.parentesco)}: ${esc(r.acudiente)} (${esc(r.docAcudiente)})</dd>` : ''}
      <dt>Correo</dt><dd>${esc(r.correo)}</dd>
      ${r.celular ? `<dt>Celular</dt><dd>${esc(r.celular)}</dd>` : ''}
      <dt>Actividad</dt><dd>${esc(r.actividad)}</dd>
      <dt>Usos autorizados</dt><dd>${r.usos.map(esc).join(', ')}</dd>
      <dt>Firmada el</dt><dd>${esc(fechaHora(r.creado))}</dd>
      <dt>Vigente hasta</dt><dd>${esc(fecha(r.vence))}</dd>
      <dt>Huella facial</dt><dd>${r.descriptor ? 'Sí, con autorización expresa de dato sensible' : r.revocada ? 'Borrada al revocar' : 'No'}</dd>
    </dl>
    <p>${r.menor ? `Yo, ${esc(r.acudiente)}, en calidad de ${esc(r.parentesco.toLowerCase())} de ${esc(r.nombre)},` : `Yo, ${esc(r.nombre)},`}
    autorizo a Maloka a usar, sin costo y sin fines de lucro, las fotografías y videos en que aparezca${r.menor ? ' el menor' : ''},
    solo para los usos marcados y durante la vigencia indicada. Conozco la política de tratamiento de datos personales
    (Ley 1581 de 2012) y sé que puedo consultar, corregir o retirar esta autorización en cualquier momento.</p>
    <div class="au-doc-firma">
      <div><img src="${r.firma}" alt="Firma"><div>${esc(r.menor ? r.acudiente : r.nombre)}</div></div>
      ${r.miniatura ? `<div><img class="au-doc-selfie" src="${r.miniatura}" alt="Selfie de registro"><div>Selfie de registro</div></div>` : ''}
    </div>
    <p class="au-doc-pie">Huella de integridad (SHA-256): ${esc(r.integridad)}<br>Si alguien cambia un dato de este registro, la huella deja de coincidir.</p>`;
  dlg.showModal();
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
  const f = [...e.dataTransfer.files].find((x) => x.type.startsWith('image/'));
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
    fotoCaja.querySelectorAll('.au-caja').forEach((b) => b.remove());
    carasEl.innerHTML = '';
    if (!caras.length) {
      estadoBuscar('No encontramos caras en esta foto.', 'mal');
      resultado.hidden = false; resumen.textContent = ''; return;
    }
    const lista = cargar().filter((r) => r.descriptor);
    caras.sort((a, b) => a.detection.box.x - b.detection.box.x);
    const cuentas = { ok: 0, duda: 0, no: 0 };
    caras.forEach((cara, i) => {
      let mejor = null, dMin = Infinity;
      for (const r of lista) {
        const d = distancia(cara.descriptor, r.descriptor);
        if (d < dMin) { dMin = d; mejor = r; }
      }
      let tipo = 'no';
      if (mejor && dMin <= UMBRAL_DUDA) tipo = dMin <= UMBRAL_OK ? 'ok' : 'duda';
      const est = mejor && tipo !== 'no' ? estado(mejor) : null;
      if (est && est !== 'vigente') tipo = 'no';
      cuentas[tipo]++;

      const { x, y, width, height } = cara.detection.box;
      const caja = document.createElement('div');
      caja.className = `au-caja au-caja--${tipo}`;
      Object.assign(caja.style, {
        left: `${(x / canvas.width) * 100}%`, top: `${(y / canvas.height) * 100}%`,
        width: `${(width / canvas.width) * 100}%`, height: `${(height / canvas.height) * 100}%`
      });
      caja.innerHTML = `<b>${i + 1}</b>`;
      fotoCaja.append(caja);

      const li = document.createElement('li');
      li.className = `au-cara au-cara--${tipo}`;
      const enFoto = recorte(canvas, cara.detection.box, 128);
      if (tipo === 'no' && !(est && est !== 'vigente')) {
        li.innerHTML = `<span class="au-cara-n">${i + 1}</span><div class="au-cara-fotos"><img src="${enFoto}" alt="Cara ${i + 1} en la foto"></div>
          <div><h3>Sin autorización encontrada</h3><p class="au-cara-est">No usar esta imagen hasta tener la autorización.</p>
          ${mejor && dMin < 0.7 ? `<p>Se parece un poco a ${esc(mejor.nombre)} (${esc(mejor.codigo)}), pero no lo suficiente.</p>` : ''}</div>`;
      } else {
        const txt = est === 'revocada' ? 'Autorización revocada: no usar'
          : est === 'vencida' ? `Autorización vencida el ${fecha(mejor.vence)}: no usar`
          : tipo === 'ok' ? 'Autorizada' : 'Posible coincidencia: confirma que es la misma persona';
        li.innerHTML = `<span class="au-cara-n">${i + 1}</span>
          <div class="au-cara-fotos"><img src="${enFoto}" alt="Cara ${i + 1} en la foto">${mejor.miniatura ? `<img src="${mejor.miniatura}" alt="Selfie de ${esc(mejor.nombre)}">` : ''}</div>
          <div><h3>${esc(mejor.nombre)}</h3><p class="au-cara-est">${esc(txt)}</p>
          <p>${esc(mejor.codigo)} · firmada el ${esc(fecha(mejor.creado))}<br>Usos: ${mejor.usos.map(esc).join(', ')}</p>
          <button type="button" class="btn btn--enlace" data-ver="${esc(mejor.codigo)}">Ver autorización</button></div>`;
      }
      carasEl.append(li);
    });
    const n = caras.length;
    resumen.textContent = `${n} ${n === 1 ? 'persona' : 'personas'} en la foto: ${cuentas.ok} ${cuentas.ok === 1 ? 'autorizada' : 'autorizadas'}`
      + (cuentas.duda ? `, ${cuentas.duda} por confirmar` : '') + (cuentas.no ? `, ${cuentas.no} sin autorización` : '') + '.';
    estadoBuscar(lista.length ? '' : 'Aún no hay autorizaciones con selfie registradas: por eso nadie aparece como autorizado.');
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
  const lista = todas.filter((r) => !q || sinTildes([r.nombre, r.documento, r.codigo, r.actividad, r.acudiente, r.correo].join(' ')).includes(q)).reverse();
  filas.innerHTML = lista.map((r) => {
    const est = estado(r);
    return `<tr>
      <td><div class="au-persona">${r.miniatura ? `<img src="${r.miniatura}" alt="">` : '<span class="au-sin"></span>'}
        <div><b>${esc(r.nombre)}</b><small>${esc(r.tipoDoc)} ${esc(r.documento)}${r.menor ? ` · menor, firma ${esc(r.acudiente)}` : ''}</small></div></div></td>
      <td><b>${esc(r.codigo)}</b></td>
      <td>${esc(fecha(r.creado))}</td>
      <td>${r.usos.map(esc).join(', ')}</td>
      <td><span class="au-est au-est--${est}">${ESTADO_TXT[est]}</span></td>
      <td><div class="au-acc"><button type="button" data-ver="${esc(r.codigo)}">Ver</button>${r.revocada ? '' : `<button type="button" data-revocar="${esc(r.codigo)}">Revocar</button>`}</div></td>
    </tr>`;
  }).join('');
  vacio.hidden = lista.length > 0;
  vacio.textContent = todas.length ? 'Ninguna autorización coincide con la búsqueda.' : 'Todavía no hay autorizaciones. Registra la primera en la pestaña 1.';
}
filtro.addEventListener('input', pintarLista);
filas.addEventListener('click', async (e) => {
  const ver = e.target.closest('[data-ver]');
  if (ver) return verDoc(ver.dataset.ver);
  const rev = e.target.closest('[data-revocar]');
  if (!rev) return;
  if (!confirm(`¿Revocar la autorización ${rev.dataset.revocar}? La huella facial se borra y la imagen ya no se podrá usar.`)) return;
  const lista = cargar();
  const r = lista.find((x) => x.codigo === rev.dataset.revocar);
  r.revocada = new Date().toISOString();
  r.descriptor = null;
  r.integridad = await huellaIntegridad(r);
  guardar(lista); pintarLista();
});
$('[data-csv]').addEventListener('click', () => {
  const cols = [['codigo', 'Código'], ['creado', 'Fecha'], ['nombre', 'Nombre'], ['tipoDoc', 'Tipo doc.'], ['documento', 'Documento'],
    ['correo', 'Correo'], ['celular', 'Celular'], ['actividad', 'Actividad'], ['menor', 'Menor'], ['acudiente', 'Acudiente'],
    ['docAcudiente', 'Doc. acudiente'], ['usos', 'Usos'], ['vence', 'Vence'], ['estado', 'Estado'], ['huella', 'Huella facial'], ['integridad', 'Integridad']];
  const val = (r, k) => k === 'usos' ? r.usos.join(' | ') : k === 'menor' ? (r.menor ? 'Sí' : 'No')
    : k === 'estado' ? ESTADO_TXT[estado(r)] : k === 'huella' ? (r.descriptor ? 'Sí' : 'No') : r[k] ?? '';
  const csv = [cols.map((c) => c[1]), ...cargar().map((r) => cols.map(([k]) => val(r, k)))]
    .map((fila) => fila.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `autorizaciones-maloka-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
});
$('[data-borrar-todo]').addEventListener('click', () => {
  if (!confirm('¿Borrar todas las autorizaciones de esta demo? No se puede deshacer.')) return;
  localStorage.removeItem(CLAVE); actualizarCuenta(); pintarLista();
});
