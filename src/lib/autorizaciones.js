// Autorizaciones de imagen: formulario, búsqueda por foto y listado. Un solo código para los dos modos de
// src/components/autorizaciones/App.astro (lo indica data-modo):
// · demo: página pública de muestra; todo se guarda en localStorage de este navegador.
// · google: la app real dentro de Google Apps Script (apps-script/App.html). Guarda con google.script.run en Sheets
//   y Drive, y envía el correo. Solo la abren cuentas @maloka.org: la diligencia el equipo de comunicaciones con la
//   persona fotografiada, que firma en el dispositivo.
// El reconocimiento facial está en caras.js y corre en el navegador.

import { VERSION, VIGENCIA_ANIOS, CASILLAS, RESPONSABLE } from './autorizacion-texto.js';
import { esc, fecha, estado, ESTADO_TXT, docHTML, correoHTML, correoAsunto, fichaCara, resumenCaras, personasConImagen } from './autorizacion-doc.js';
import * as caras from './caras.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const decir = (el, txt, tipo = '') => { el.textContent = txt; el.className = `au-estado${tipo ? ` is-${tipo}` : ''}`; };
const MAX_SOPORTE_MB = 8;

/* ---------- Dónde se guardan los datos ---------- */
const CLAVE = 'maloka-autorizaciones-demo-v2';
function huellaIntegridad(r) {
  const { integridad, ...datos } = r;
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(datos)))
    .then((buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''));
}
// Demo: localStorage
const almacenDemo = {
  leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } },
  escribir(lista) {
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); }
    catch { throw new Error('El navegador no dejó guardar más datos. Borra algunos registros de la demo.'); }
  },
  async info() { return {}; },
  async todas() { return this.leer(); },
  async registrar(d) {
    const lista = this.leer();
    const anio = new Date().getFullYear();
    const n = lista.reduce((m, r) => Math.max(m, Number(r.codigo.split('-')[2]) || 0), 0) + 1;
    const ahora = new Date(), vence = new Date(ahora);
    vence.setFullYear(vence.getFullYear() + VIGENCIA_ANIOS);
    const { soportes, ...resto } = d;
    const r = { codigo: `MLK-${anio}-${String(n).padStart(5, '0')}`, version: VERSION, creado: ahora.toISOString(), vence: vence.toISOString(),
      ...resto, soporte: soportes.map((s) => s.nombre), revocada: null };
    r.integridad = await huellaIntegridad(r);
    lista.push(r);
    this.escribir(lista);
    return { registro: r, correoEnviado: true };
  },
  async miniaturas() { return {}; }, // en la demo ya vienen con cada cara
  async revocar(codigo) {
    const lista = this.leer();
    const r = lista.find((v) => v.codigo === codigo);
    r.revocada = new Date().toISOString();
    r.caras = r.caras.map(({ descriptor, ...x }) => ({ ...x, descriptor: [] }));
    r.integridad = await huellaIntegridad(r);
    this.escribir(lista);
    return { revocada: r.revocada };
  },
  async registrarBusqueda() {},
  borrarTodo() { localStorage.removeItem(CLAVE); }
};
// Google Apps Script
const servidor = (fn, ...args) => new Promise((ok, mal) => {
  google.script.run.withSuccessHandler(ok).withFailureHandler((e) => mal(new Error(e && e.message ? e.message : String(e))))[fn](...args);
});
const almacenGoogle = {
  cache: null,
  info: () => servidor('info'),
  async todas() {
    if (!this.cache) {
      const d = await servidor('datosAuditoria');
      const porCodigo = {};
      d.caras.forEach((c) => { (porCodigo[c.codigo] = porCodigo[c.codigo] || []).push(c); });
      this.cache = d.registros.map((r) => ({ ...r, caras: porCodigo[r.codigo] || [] }));
    }
    return this.cache;
  },
  async registrar(d) {
    const res = await servidor('registrar', d);
    this.cache = null;
    return res;
  },
  miniaturas: (claves) => servidor('miniaturas', claves),
  async revocar(codigo, motivo) { const res = await servidor('revocar', codigo, motivo); this.cache = null; return res; },
  registrarBusqueda: (detalle) => servidor('registrarBusqueda', detalle)
};

export function iniciar() {
  const raiz = $('[data-modo]');
  const DEMO = raiz.dataset.modo !== 'google';
  const almacen = DEMO ? almacenDemo : almacenGoogle;
  if (DEMO) caras.configurar({ libreria: `${import.meta.env.BASE_URL.replace(/\/$/, '')}/autorizaciones/face-api.esm.js`, modelos: `${import.meta.env.BASE_URL.replace(/\/$/, '')}/autorizaciones/modelos` });

  const elHoy = $('[data-hoy]');
  if (elHoy) elHoy.textContent = fecha(new Date().toISOString());

  /* ---------- Cabecera (modo google): quién está y enlace a la hoja ---------- */
  const cuenta = $('[data-cuenta]');
  const actualizarCuenta = () => almacen.todas().then((l) => { cuenta.textContent = l.length; }, () => {});
  if (!DEMO) {
    almacen.info().then((i) => {
      $('[data-usuario]').textContent = i.usuario;
      $$('[data-url-hoja]').forEach((a) => { a.href = i.urlHoja; });
    }, (e) => console.error(e));
  }
  actualizarCuenta();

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
    if (tab.id === 't-buscar') caras.cargarIA(estadoBuscar).then(() => estadoBuscar(''), () => {});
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

  /* ---------- Cámara en vivo (solo demo: dentro de Google el navegador no la permite; allí el botón «Tomar o subir
     foto» abre la cámara del celular) ---------- */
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
    caras.cargarIA().catch(() => {});
    return new Promise((ok) => { resolverCam = ok; });
  }
  $('[data-cam-tomar]').addEventListener('click', () => cerrarCam(caras.aCanvas(video, 900)));
  $('[data-cam-cancelar]').addEventListener('click', () => cerrarCam(null));
  camDlg.addEventListener('cancel', () => cerrarCam(null));

  /* ---------- Fotos de cara (titular y cada menor) ---------- */
  function iniciarCara(el) {
    const img = $('[data-face-img]', el), est = $('[data-face-estado]', el), quitar = $('[data-face-quitar]', el);
    const procesar = async (canvas) => {
      el.cara = null; quitar.hidden = true;
      img.src = canvas.toDataURL('image/jpeg', 0.85); img.hidden = false;
      try {
        await caras.cargarIA((t) => decir(est, t));
        decir(est, 'Buscando la cara…');
        const { cara, total } = await caras.caraPrincipal(canvas);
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
    $('[data-face-cam]', el)?.addEventListener('click', async () => {
      try { const c = await tomarConCamara(); if (c) await procesar(c); }
      catch { decir(est, 'No pudimos abrir la cámara. Puedes subir una foto.', 'mal'); }
    });
    $('[data-face-file]', el).addEventListener('change', async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      try { await procesar(caras.aCanvas(await caras.leerImagen(f), 1200)); } catch (err) { decir(est, err.message, 'mal'); }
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
      buscador, caras: carasForm
    };
  }
  function validar(d) {
    errorEl.hidden = true;
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    const f = form.elements, t = d.titular;
    if (!d.calidades.length) return fallo('Marca en qué calidad firma.');
    if (!t.nombre) return fallo('Escribe el nombre completo.', f.nombre);
    if (!t.documento) return fallo('Escribe el número de documento.', f.documento);
    if (!t.lugarExp) return fallo('Escribe el lugar de expedición del documento.', f.lugarExp);
    if (!t.ciudad) return fallo('Escribe la ciudad de domicilio.', f.ciudad);
    if (!t.direccion) return fallo('Escribe la dirección de domicilio.', f.direccion);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.correo)) return fallo('Revisa el correo electrónico: ahí llega la copia de la autorización.', f.correo);
    if (!t.telefono) return fallo('Escribe el teléfono o celular.', f.telefono);
    const filas = $$('[data-menor]', filasMenores);
    for (const [i, m] of d.menores.entries()) {
      if (!m.nombre) return fallo(`Escribe el nombre del menor ${i + 1}.`, $('[data-m="nombre"]', filas[i]));
      if (!m.documento) return fallo(`Escribe el documento del menor ${i + 1}.`, $('[data-m="documento"]', filas[i]));
      if (!m.lugarExp) return fallo(`Escribe el lugar de expedición del documento del menor ${i + 1}.`, $('[data-m="lugarExp"]', filas[i]));
    }
    if (d.menores.length && !d.archivos.length) return fallo('Adjunta la copia del documento que acredita la representación del menor.', $('[data-soporte]'));
    const mb = d.archivos.reduce((s, a) => s + a.size, 0) / 1048576;
    if (mb > MAX_SOPORTE_MB) return fallo(`Los documentos adjuntos pesan ${mb.toFixed(1)} MB. El máximo es ${MAX_SOPORTE_MB} MB: toma la foto con menos resolución o adjunta un PDF.`, $('[data-soporte]'));
    if (!Object.values(d.autoriza).some(Boolean)) return fallo('Marca al menos una de las casillas de lo que autoriza.');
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
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = leerFormulario();
    if (!validar(d)) return;
    btnEnviar.disabled = true; btnEnviar.textContent = 'Guardando…';
    try {
      const { archivos, ...resto } = d;
      const soportes = await Promise.all(archivos.map(async (a) => ({ nombre: a.name, tipo: a.type || 'application/octet-stream', datos: DEMO ? '' : await aBase64(a) })));
      const firmaPng = firmaComprimida();
      const res = await almacen.registrar({ ...resto, soportes, firma: firmaPng });
      mostrarOk({ ...res.registro, caras: d.caras, firma: firmaPng }, res.correoEnviado);
      actualizarCuenta();
    } catch (err) {
      console.error(err);
      fallo(err.message || 'No se pudo guardar la autorización. Intenta de nuevo.');
    } finally {
      btnEnviar.disabled = false; btnEnviar.textContent = 'Firmar y enviar autorización';
    }
  });

  let ultimo = null;
  function mostrarOk(r, correoEnviado) {
    ultimo = r;
    form.hidden = true; okEl.hidden = false;
    $('[data-ok-codigo]', okEl).textContent = r.codigo;
    if (!correoEnviado) $('.au-correo-h', okEl).textContent = 'La autorización quedó guardada, pero el correo no salió. Revisa la Bitácora y reenvía la copia desde Drive.';
    $('[data-ok-correo]', okEl).innerHTML = `<div class="au-mail-cab">
        <p><b>De:</b> Maloka &lt;${esc(RESPONSABLE.correo)}&gt;</p><p><b>Para:</b> ${esc(r.titular.correo)}</p>
        <p><b>Asunto:</b> ${esc(correoAsunto(r))}</p></div>${correoHTML(r)}`;
    okEl.focus(); window.scrollTo({ top: okEl.getBoundingClientRect().top + scrollY - 40, behavior: 'smooth' });
  }
  $('[data-ok-ver]').addEventListener('click', () => ultimo && verCopia(ultimo));
  $('[data-ok-otra]').addEventListener('click', () => {
    form.reset();
    filasMenores.innerHTML = ''; bloqueMenores.hidden = true; casillaMenores.hidden = true;
    caraTitular.cara = null; $('[data-face-img]', caraTitular).hidden = true; $('[data-face-quitar]', caraTitular).hidden = true;
    decir($('[data-face-estado]', caraTitular), '');
    actualizarBuscador(); borrarFirma(); eco();
    okEl.hidden = true; form.hidden = false; form.elements.calidad[0].focus();
    window.scrollTo({ top: 0 });
  });

  /* ---------- Copia completa firmada ---------- */
  const dlg = $('[data-dlg]'), doc = $('[data-doc]'), enlacePdf = $('[data-pdf]');
  function verCopia(r) {
    doc.innerHTML = docHTML(r);
    if (enlacePdf) { enlacePdf.hidden = !r.pdf; enlacePdf.href = r.pdf || '#'; }
    dlg.showModal(); dlg.scrollTop = 0;
  }
  // Desde la búsqueda o el listado: en la demo se arma la copia; en Google se abre el PDF firmado que quedó en Drive
  async function ver(codigo) {
    const r = (await almacen.todas()).find((v) => v.codigo === codigo);
    if (!r) return;
    if (DEMO) verCopia(r);
    else if (r.pdf) window.open(r.pdf, '_blank', 'noopener');
  }
  $('[data-cerrar]').addEventListener('click', () => dlg.close());
  $('[data-imprimir]')?.addEventListener('click', () => window.print());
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
      await caras.cargarIA(estadoBuscar);
      estadoBuscar('Buscando caras en la foto…');
      const img = await caras.leerImagen(file);
      const canvas = caras.aCanvas(img, 1600);
      const [detecciones, registros] = await Promise.all([caras.detectar(canvas), almacen.todas()]);
      fotoImg.src = img.src;
      $$('.au-caja', fotoCaja).forEach((b) => b.remove());
      carasEl.innerHTML = '';
      if (!detecciones.length) { estadoBuscar('No encontramos caras en esta foto.', 'mal'); resultado.hidden = false; resumen.textContent = ''; return; }
      const guardadas = registros.flatMap((r) => r.caras.map((c) => ({ ...c, r })));
      const resultados = caras.comparar(detecciones, guardadas);
      // En Google, las miniaturas de registro se piden solo para las caras reconocidas
      const claves = [...new Set(resultados.filter((x) => x.tipo !== 'no' && !x.mejor.miniatura).map((x) => `${x.mejor.r.codigo}|${x.mejor.quien}`))];
      const minis = claves.length ? await almacen.miniaturas(claves) : {};
      const cuentas = { ok: 0, duda: 0, no: 0 }, detalle = [];
      resultados.forEach((res, i) => {
        if (res.mejor && !res.mejor.miniatura) res.mejor = { ...res.mejor, miniatura: minis[`${res.mejor.r.codigo}|${res.mejor.quien}`] };
        const box = res.deteccion.detection.box;
        const { tipo, html } = fichaCara(i + 1, caras.recorte(canvas, box, 128), res);
        cuentas[tipo]++;
        detalle.push(`${i + 1}: ${res.tipo === 'no' ? 'sin autorización' : `${res.mejor.r.codigo} (${tipo})`}`);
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
      estadoBuscar(guardadas.some((g) => g.descriptor?.length) ? '' : 'Aún no hay autorizaciones con foto registradas: por eso nadie aparece como autorizado.');
      resultado.hidden = false;
      almacen.registrarBusqueda(`${file.name} · ${detalle.join(' · ')}`).catch(() => {});
    } catch (e) {
      console.error(e);
      estadoBuscar(`No se pudo revisar la foto. ${e.message || 'Prueba con otra imagen (JPG o PNG).'}`, 'mal');
    }
  }
  carasEl.addEventListener('click', (e) => { const b = e.target.closest('[data-ver]'); if (b) ver(b.dataset.ver); });

  /* ---------- Búsqueda por texto (pestaña 2) y listado (pestaña 3) ---------- */
  const filas = $('[data-filas]'), vacio = $('[data-vacio]'), filtro = $('[data-filtro]');
  const textoInput = $('[data-buscar-texto]'), textoEstado = $('[data-texto-estado]');
  const textoRes = $('[data-texto-resultado]'), filasTexto = $('[data-filas-texto]');
  const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const digitos = (t) => String(t || '').replace(/\D/g, '');
  // Coincide si están todas las palabras (en cualquier orden) o, si se escribió un número, si el documento lo contiene
  // sin importar puntos, espacios o guiones (1.020.304.050 = 1020304050).
  function coincide(r, consulta) {
    const q = sinTildes(consulta.trim());
    if (!q) return true;
    const texto = sinTildes([r.codigo, r.titular.nombre, r.titular.documento, r.titular.correo,
      ...r.menores.flatMap((m) => [m.nombre, m.documento])].join(' '));
    if (q.split(/\s+/).every((p) => texto.includes(p))) return true;
    const n = digitos(q);
    return n.length >= 4 && n.length === q.replace(/[\s.,-]/g, '').length
      && [r.titular.documento, ...r.menores.map((m) => m.documento)].some((d) => digitos(d).includes(n));
  }
  function filaHTML(r) {
    const est = estado(r), foto = r.caras.find((c) => c.miniatura)?.miniatura;
    const imagen = personasConImagen(r);
    return `<tr>
        <td><div class="au-persona">${foto ? `<img src="${foto}" alt="">` : `<span class="au-sin" data-mini="${r.caras.length ? esc(`${r.codigo}|${r.caras[0].quien}`) : ''}"></span>`}
          <div><b>${esc(r.titular.nombre)}</b><small>${esc(r.titular.tipoDoc)} ${esc(r.titular.documento)} · ${esc(r.titular.correo)}</small>${r.menores.length ? `<small>Menores: ${r.menores.map((m) => `${esc(m.nombre)} (${esc(m.tipoDoc)} ${esc(m.documento)})`).join(', ')}</small>` : ''}${r.registradaPor ? `<small>Registró: ${esc(r.registradaPor)}</small>` : ''}</div></div></td>
        <td><b>${esc(r.codigo)}</b></td>
        <td>${r.creado ? esc(fecha(r.creado)) : ''}</td>
        <td>${imagen.length ? imagen.map(esc).join('<br>') : '<i>Nadie: no autorizó uso de imagen</i>'}</td>
        <td><span class="au-est au-est--${est}">${ESTADO_TXT[est]}</span>${r.revocadaPor ? `<small>${esc(r.revocadaPor)}</small>` : ''}</td>
        <td><div class="au-acc"><button type="button" data-ver="${esc(r.codigo)}">${DEMO ? 'Ver' : 'Ver PDF'}</button>${r.revocada ? '' : `<button type="button" data-revocar="${esc(r.codigo)}">Revocar</button>`}</div></td>
      </tr>`;
  }
  // En Google las miniaturas no vienen con el listado: se piden solo las de las filas que se ven
  const minisPedidas = {};
  async function completarFotos(tbody) {
    const huecos = $$('[data-mini]', tbody).filter((el) => el.dataset.mini);
    const faltan = [...new Set(huecos.map((el) => el.dataset.mini))].filter((k) => !(k in minisPedidas)).slice(0, 50);
    if (faltan.length) {
      try { Object.assign(minisPedidas, Object.fromEntries(faltan.map((k) => [k, ''])), await almacen.miniaturas(faltan)); } catch { /* sin fotos */ }
    }
    huecos.forEach((el) => {
      const src = minisPedidas[el.dataset.mini];
      if (src && el.isConnected) { const img = new Image(); img.src = src; img.alt = ''; el.replaceWith(img); }
    });
  }
  async function pintarLista() {
    let todas;
    try { todas = await almacen.todas(); }
    catch (e) { vacio.hidden = false; vacio.textContent = `No se pudieron cargar las autorizaciones: ${e.message}`; return; }
    const lista = todas.filter((r) => coincide(r, filtro.value)).reverse();
    filas.innerHTML = lista.map(filaHTML).join('');
    if (!DEMO) completarFotos(filas);
    vacio.hidden = lista.length > 0;
    vacio.textContent = todas.length ? 'Ninguna autorización coincide con la búsqueda.' : 'Todavía no hay autorizaciones. Registra la primera en la pestaña 1.';
  }
  let turnoTexto = 0;
  async function buscarTexto() {
    const q = textoInput.value.trim(), turno = ++turnoTexto;
    if (q.length < 3) { textoRes.hidden = true; decir(textoEstado, q ? 'Escribe al menos 3 letras o números.' : ''); return; }
    decir(textoEstado, 'Buscando…');
    let todas;
    try { todas = await almacen.todas(); }
    catch (e) { decir(textoEstado, `No se pudieron cargar las autorizaciones: ${e.message}`, 'mal'); return; }
    if (turno !== turnoTexto) return; // llegó otra búsqueda mientras tanto
    const lista = todas.filter((r) => coincide(r, q)).reverse();
    filasTexto.innerHTML = lista.map(filaHTML).join('');
    if (!DEMO) completarFotos(filasTexto);
    textoRes.hidden = !lista.length;
    if (!lista.length) decir(textoEstado, `No hay ninguna autorización para «${q}». Si la persona aparece en una foto, no se puede usar su imagen.`, 'mal');
    else decir(textoEstado, lista.length === 1 ? '1 autorización encontrada.' : `${lista.length} autorizaciones encontradas.`, 'ok');
  }
  filtro.addEventListener('input', pintarLista);
  textoInput.addEventListener('input', buscarTexto);
  async function accionFila(e) {
    const b = e.target.closest('[data-ver]');
    if (b) return ver(b.dataset.ver);
    const rev = e.target.closest('[data-revocar]');
    if (!rev) return;
    const codigo = rev.dataset.revocar;
    let motivo = '';
    if (DEMO) {
      if (!confirm(`¿Revocar la autorización ${codigo}? Las huellas faciales se borran y desde hoy la imagen ya no se puede usar.`)) return;
    } else {
      motivo = prompt(`Revocar ${codigo}. Las huellas faciales se borran y la persona recibe un correo de confirmación.\n\nEscribe el motivo o cómo llegó la solicitud (por ejemplo: «Correo de la titular a info@maloka.org del 3 de diciembre»).`);
      if (!motivo) return;
    }
    rev.disabled = true;
    try { await almacen.revocar(codigo, motivo); await Promise.all([pintarLista(), buscarTexto()]); }
    catch (err) { alert(err.message); rev.disabled = false; }
  }
  filas.addEventListener('click', accionFila);
  filasTexto.addEventListener('click', accionFila);

  if (DEMO) {
    $('[data-csv]').addEventListener('click', () => {
      const enc = ['Código', 'Versión', 'Fecha', 'Calidades', 'Nombre', 'Tipo doc.', 'Documento', 'Lugar expedición', 'Ciudad', 'Dirección',
        'Correo', 'Teléfono', 'Menores', ...CASILLAS.map((c) => c.corto), 'Huella facial', 'Vence', 'Estado', 'Integridad'];
      const filasCsv = almacenDemo.leer().map((r) => {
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
      almacenDemo.borrarTodo(); actualizarCuenta(); pintarLista();
    });
  }
}
