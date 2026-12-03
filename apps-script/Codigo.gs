/**
 * Autorizaciones de imagen · Maloka — Google Apps Script (va dentro de la hoja de cálculo).
 *
 * Qué hace:
 *  · doPost: recibe la autorización del formulario público (GitHub Pages o maloka.org), la valida, la guarda en
 *    Google Sheets, crea la copia firmada en PDF y guarda los soportes en Drive, y envía el correo con el resumen
 *    y el PDF adjunto.
 *  · doGet: la página de auditoría (buscar por foto, listado, revocar). Solo abre con cuentas del dominio de Maloka.
 *
 * Archivos del proyecto: Codigo.gs (este), Compartido.gs y CompartidoCliente.html (generados con
 * `npm run apps-script`), Auditoria.html y appsscript.json. Instalación paso a paso en LEEME.md.
 */

/* ======================= CONFIGURACIÓN: revisa estos valores ======================= */
const CONFIG = {
  // ID de la carpeta de Drive donde se guardan los PDF y los soportes. Es la parte final de la URL de la carpeta:
  // https://drive.google.com/drive/folders/ESTE_ES_EL_ID
  CARPETA_ID: 'PEGA_AQUI_EL_ID_DE_LA_CARPETA',
  // Solo las cuentas de este dominio pueden abrir la auditoría
  DOMINIO: 'maloka.org',
  // Nombre que aparece como remitente y dirección a la que responden las personas
  REMITENTE: 'Maloka',
  RESPONDER_A: 'info@maloka.org',
  // Reconocimiento facial que usa la auditoría (face-api.js y sus modelos viven al lado de este archivo)
  URL_CARAS: 'https://ydelriov.github.io/Maloka/autorizaciones/caras.js',
  // Al revocar, ¿se le envía un correo de confirmación a la persona?
  AVISAR_REVOCATORIA: true,
  // Límites contra abuso del formulario público
  MAX_ADJUNTOS_MB: 8,
  MAX_POR_CORREO_POR_HORA: 5,
  MAX_POR_MINUTO: 30
};
/* ==================================================================================== */

const HOJAS = { AUT: 'Autorizaciones', CARAS: 'Caras', BIT: 'Bitácora' };
const COLUMNAS = [
  'Código', 'Fecha de firma', 'Versión del texto', 'Calidades', 'Nombre', 'Tipo doc.', 'Documento', 'Lugar de expedición',
  'Ciudad', 'Dirección', 'Correo', 'Teléfono', 'Menores', 'Autoriza datos generales', 'Autoriza datos sensibles',
  'Autoriza imagen propia', 'Autoriza imagen de menores', 'Huella facial para buscador', 'Vence', 'Estado',
  'Revocada el', 'Revocada por', 'Copia firmada (PDF)', 'Soportes', 'Integridad SHA-256', 'Registro firmado (JSON)'
];
const COLUMNAS_CARAS = ['Código', 'Quién', 'Nombre', 'Huella facial', 'Miniatura'];
const COLUMNAS_BIT = ['Fecha', 'Usuario', 'Acción', 'Detalle'];
const c = (nombre) => COLUMNAS.indexOf(nombre) + 1;            // número de columna
const letra = (n) => (n > 26 ? String.fromCharCode(64 + Math.floor((n - 1) / 26)) : '') + String.fromCharCode(65 + ((n - 1) % 26));

/* ---------- Instalación: ejecútala una vez desde el editor (botón ▶ con «instalar» elegido) ---------- */
function instalar() {
  const ss = SpreadsheetApp.getActive();
  prepararHoja(ss, HOJAS.AUT, COLUMNAS);
  prepararHoja(ss, HOJAS.CARAS, COLUMNAS_CARAS).hideSheet();
  prepararHoja(ss, HOJAS.BIT, COLUMNAS_BIT);
  const hoja1 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (hoja1 && hoja1.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(hoja1);
  const carpeta = carpetaRaiz();
  // Toca los servicios para que Google pida todos los permisos de una vez
  MailApp.getRemainingDailyQuota();
  Logger.log('Listo. Hoja: %s · Carpeta: %s · Correos disponibles hoy: %s', ss.getUrl(), carpeta.getUrl(), MailApp.getRemainingDailyQuota());
}
function prepararHoja(ss, nombre, encabezados) {
  const h = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
  if (h.getLastRow() === 0) {
    h.appendRow(encabezados);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, encabezados.length).setFontWeight('bold').setBackground('#231B2B').setFontColor('#FFFFFF');
  }
  return h;
}

/* ---------- Formulario público ---------- */
function doPost(e) {
  try {
    const crudo = (e && e.postData && e.postData.contents) || '';
    if (crudo.length > (CONFIG.MAX_ADJUNTOS_MB * 1.4 + 1) * 1048576) throw aviso('La autorización con sus adjuntos es demasiado grande.');
    let d;
    try { d = JSON.parse(crudo); } catch (err) { throw aviso('Solicitud no válida.'); }
    if (!d || d.accion !== 'registrar') throw aviso('Solicitud no válida.');
    return json(registrar(d));
  } catch (err) {
    if (!err.paraUsuario) console.error(err && err.stack || err);
    return json({ ok: false, error: err.paraUsuario ? err.message : 'No pudimos guardar la autorización. Intenta de nuevo en unos minutos.' });
  }
}
function aviso(msg) { const e = new Error(msg); e.paraUsuario = true; return e; }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function registrar(d) {
  if (d.web) throw aviso('No se pudo enviar la autorización.'); // trampa para robots
  const v = validar(d);
  limitar(v.titular.correo);

  const ahora = new Date();
  const vence = new Date(ahora); vence.setFullYear(vence.getFullYear() + VIGENCIA_ANIOS);
  const carpetaAnio = subcarpeta(carpetaRaiz(), String(ahora.getFullYear()));
  let r, pdf, fila;

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const codigo = siguienteCodigo(ahora.getFullYear());
    const soportes = v.soportes.map((s, i) => subcarpeta(carpetaAnio, 'Soportes')
      .createFile(Utilities.newBlob(Utilities.base64Decode(s.datos), s.tipo, `${codigo} - soporte ${i + 1} - ${s.nombre}`)));
    r = {
      codigo, version: VERSION, creado: ahora.toISOString(), vence: vence.toISOString(),
      calidades: v.calidades, titular: v.titular, menores: v.menores, soporte: v.soportes.map((s) => s.nombre),
      autoriza: v.autoriza, buscador: v.buscador, firma: v.firma, revocada: null
    };
    // La huella de integridad se calcula sobre el JSON exacto que queda en la hoja: se puede verificar después.
    const registroJSON = JSON.stringify(r);
    r.integridad = sha256(registroJSON);
    pdf = carpetaAnio.createFile(crearPDF(Object.assign({}, r, { caras: v.caras })));

    const h = SpreadsheetApp.getActive().getSheetByName(HOJAS.AUT);
    const t = r.titular;
    h.appendRow([
      codigo, ahora, VERSION, r.calidades.join('\n'), t.nombre, t.tipoDoc, t.documento, t.lugarExp, t.ciudad, t.direccion,
      t.correo, t.telefono, r.menores.map((m) => `${m.nombre} (${m.tipoDoc} ${m.documento}, ${m.parentesco})`).join('\n'),
      siNo(r.autoriza.general), siNo(r.autoriza.sensibles), siNo(r.autoriza.imagen), siNo(r.autoriza.menores),
      siNo(v.caras.length > 0), vence, '', '', '', pdf.getUrl(), soportes.map((s) => s.getUrl()).join('\n'), r.integridad, registroJSON
    ]);
    fila = h.getLastRow();
    const L = (n) => letra(c(n)) + fila;
    h.getRange(fila, c('Estado')).setFormula(`=IF(${L('Revocada el')}<>"","Revocada",IF(${L('Vence')}<TODAY(),"Vencida","Vigente"))`);
    // Teléfono y documento como texto, para no perder ceros ni volverlos números
    h.getRange(fila, c('Documento')).setNumberFormat('@').setValue(t.documento);
    h.getRange(fila, c('Teléfono')).setNumberFormat('@').setValue(t.telefono);

    if (v.caras.length) {
      const hc = SpreadsheetApp.getActive().getSheetByName(HOJAS.CARAS);
      hc.getRange(hc.getLastRow() + 1, 1, v.caras.length, COLUMNAS_CARAS.length)
        .setValues(v.caras.map((cara) => [codigo, cara.quien, cara.nombre, JSON.stringify(cara.descriptor), cara.miniatura]));
    }
    bitacora('Formulario público', 'Autorización firmada', `${codigo} · ${t.nombre}`);
  } finally {
    lock.releaseLock();
  }

  let correoEnviado = true;
  try { enviarCopia(r, pdf); }
  catch (err) {
    correoEnviado = false;
    console.error(err);
    bitacora('Sistema', 'Correo no enviado', `${r.codigo} · ${r.titular.correo} · ${err.message}`);
  }
  // Lo que necesita la página para mostrar la confirmación y la copia (sin la firma, que ya tiene)
  const { firma, ...registro } = r;
  return { ok: true, correoEnviado, registro };
}

function validar(d) {
  const texto = (x, max = 200) => String(x == null ? '' : x).trim().slice(0, max);
  const exigir = (x, msg) => { if (!x) throw aviso(msg); return x; };
  const calidades = Array.isArray(d.calidades) ? d.calidades.filter((x) => CALIDADES.includes(x)) : [];
  exigir(calidades.length, 'Marca en qué calidad firmas.');

  const t = d.titular || {};
  const titular = {
    nombre: exigir(texto(t.nombre), 'Falta el nombre completo.'),
    tipoDoc: ['C.C.', 'C.E.', 'Pasaporte'].includes(t.tipoDoc) ? t.tipoDoc : exigir('', 'Tipo de documento no válido.'),
    documento: exigir(texto(t.documento, 30), 'Falta el número de documento.'),
    lugarExp: exigir(texto(t.lugarExp), 'Falta el lugar de expedición.'),
    ciudad: exigir(texto(t.ciudad), 'Falta la ciudad de domicilio.'),
    direccion: exigir(texto(t.direccion), 'Falta la dirección de domicilio.'),
    correo: exigir(texto(t.correo, 120).toLowerCase(), 'Falta el correo electrónico.'),
    telefono: exigir(texto(t.telefono, 30), 'Falta el teléfono.')
  };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(titular.correo)) throw aviso('Revisa el correo electrónico.');

  const representa = calidades.includes(CALIDAD_REPRESENTANTE);
  const menores = (representa && Array.isArray(d.menores) ? d.menores : []).slice(0, 10).map((m, i) => ({
    nombre: exigir(texto(m.nombre), `Falta el nombre del menor ${i + 1}.`),
    tipoDoc: ['T.I.', 'R.C.'].includes(m.tipoDoc) ? m.tipoDoc : 'T.I.',
    documento: exigir(texto(m.documento, 30), `Falta el documento del menor ${i + 1}.`),
    lugarExp: exigir(texto(m.lugarExp), `Falta el lugar de expedición del documento del menor ${i + 1}.`),
    parentesco: ['Madre', 'Padre', 'Representante legal'].includes(m.parentesco) ? m.parentesco : 'Representante legal'
  }));
  if (representa && !menores.length) throw aviso('Agrega al menos un menor de edad.');

  const soportes = (menores.length && Array.isArray(d.soportes) ? d.soportes : []).slice(0, 5).map((s) => ({
    nombre: texto(s.nombre, 120).replace(/[\\/:*?"<>|]/g, '_') || 'soporte',
    tipo: /^(image\/[\w.+-]+|application\/pdf)$/.test(s.tipo) ? s.tipo : exigir('', 'Los soportes deben ser fotos o PDF.'),
    datos: String(s.datos || '')
  }));
  if (menores.length && !soportes.length) throw aviso('Adjunta la copia del documento que acredita la representación del menor.');
  const mb = soportes.reduce((n, s) => n + s.datos.length * 0.75, 0) / 1048576;
  if (mb > CONFIG.MAX_ADJUNTOS_MB) throw aviso(`Los adjuntos superan ${CONFIG.MAX_ADJUNTOS_MB} MB.`);

  const autoriza = {};
  CASILLAS.forEach((cas) => { autoriza[cas.id] = d.autoriza && d.autoriza[cas.id] === true; });
  if (!menores.length) autoriza.menores = false;
  if (!Object.keys(autoriza).some((k) => autoriza[k])) throw aviso('Marca al menos una de las casillas de lo que autorizas.');
  if (menores.length && !autoriza.menores) throw aviso('Marca la casilla que autoriza el tratamiento de datos e imagen de los menores.');

  // Huellas faciales: solo con la casilla del buscador marcada. El nombre lo pone el servidor, no el navegador.
  const buscador = d.buscador === true;
  const nombreDe = (quien) => {
    const m = /^menor-(\d+)$/.exec(quien);
    return quien === 'titular' ? titular.nombre : m && menores[Number(m[1])] ? menores[Number(m[1])].nombre : null;
  };
  const caras = (buscador && Array.isArray(d.caras) ? d.caras : []).slice(0, 11).filter((cara) => nombreDe(cara.quien)).map((cara) => {
    const nombre = nombreDe(cara.quien);
    const ok = Array.isArray(cara.descriptor) && cara.descriptor.length === 128 && cara.descriptor.every((n) => typeof n === 'number' && isFinite(n))
      && typeof cara.miniatura === 'string' && cara.miniatura.indexOf('data:image/jpeg;base64,') === 0 && cara.miniatura.length < 45000;
    if (!ok) throw aviso('Una de las fotos no es válida. Quítala y vuelve a tomarla.');
    return { quien: cara.quien, nombre, descriptor: cara.descriptor.map((n) => Math.round(n * 1e4) / 1e4), miniatura: cara.miniatura };
  });

  const firma = String(d.firma || '');
  if (firma.indexOf('data:image/png;base64,') !== 0 || firma.length > 200000) throw aviso('Falta la firma.');

  return { calidades, titular, menores, soportes, autoriza, buscador: caras.length > 0, caras, firma };
}

// Límites del formulario público: por correo y en total por minuto
function limitar(correo) {
  const cache = CacheService.getScriptCache();
  const contar = (clave, max, segundos, msg) => {
    const n = Number(cache.get(clave) || 0) + 1;
    if (n > max) throw aviso(msg);
    cache.put(clave, String(n), segundos);
  };
  contar('min:' + Math.floor(Date.now() / 60000), CONFIG.MAX_POR_MINUTO, 120, 'Hay muchas autorizaciones llegando al tiempo. Intenta de nuevo en un minuto.');
  contar('correo:' + sha256(correo).slice(0, 32), CONFIG.MAX_POR_CORREO_POR_HORA, 3600, 'Ya recibimos varias autorizaciones con este correo en la última hora. Intenta más tarde.');
}

function siguienteCodigo(anio) {
  const props = PropertiesService.getScriptProperties();
  const clave = 'contador-' + anio;
  const n = Number(props.getProperty(clave) || 0) + 1;
  props.setProperty(clave, String(n));
  return `MLK-${anio}-${String(n).padStart(5, '0')}`;
}

function crearPDF(r) {
  const html = `<html><head><meta charset="utf-8"><style>body{margin:0}${DOC_CSS}</style></head><body>${docHTML(r)}</body></html>`;
  const nombre = `${r.codigo} - ${r.titular.nombre}`.replace(/[\\/:*?"<>|]/g, '_');
  return Utilities.newBlob(html, 'text/html', nombre + '.html').getAs('application/pdf').setName(nombre + '.pdf');
}

function enviarCopia(r, pdf) {
  MailApp.sendEmail({
    to: r.titular.correo,
    subject: correoAsunto(r),
    htmlBody: correoHTML(r),
    name: CONFIG.REMITENTE,
    replyTo: CONFIG.RESPONDER_A,
    attachments: [pdf.getBlob().setName(`Autorizacion-${r.codigo}.pdf`)]
  });
}

/* ---------- Auditoría (solo cuentas del dominio) ---------- */
function doGet() {
  const usuario = usuarioEquipo();
  if (!usuario) {
    return HtmlService.createHtmlOutput(`<div style="font-family:Arial,sans-serif;max-width:520px;margin:64px auto;padding:0 16px;color:#231B2B">
      <h1 style="font-size:24px">Autorizaciones de imagen</h1>
      <p>Esta página es solo para el equipo de Maloka. Ábrela con tu cuenta @${CONFIG.DOMINIO}.</p></div>`)
      .setTitle('Autorizaciones de imagen · Maloka');
  }
  const t = HtmlService.createTemplateFromFile('Auditoria');
  t.usuario = usuario;
  t.urlCaras = CONFIG.URL_CARAS;
  t.urlHoja = SpreadsheetApp.getActive().getUrl();
  return t.evaluate()
    .setTitle('Auditoría · Autorizaciones de imagen · Maloka')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function incluir(nombre) { return HtmlService.createHtmlOutputFromFile(nombre).getContent(); }

// Con «Ejecutar como: yo», Google solo entrega el correo de quien visita si es del mismo dominio que el dueño.
function usuarioEquipo() {
  const correo = (Session.getActiveUser().getEmail() || '').toLowerCase();
  return correo.endsWith('@' + CONFIG.DOMINIO.toLowerCase()) ? correo : '';
}
function exigirEquipo() {
  const u = usuarioEquipo();
  if (!u) throw new Error('Solo el equipo de Maloka puede usar la auditoría.');
  return u;
}

// Todo lo que necesita la auditoría para buscar y listar (sin miniaturas ni firmas, que se piden aparte)
function datosAuditoria() {
  exigirEquipo();
  const ss = SpreadsheetApp.getActive();
  const filas = ss.getSheetByName(HOJAS.AUT).getDataRange().getValues().slice(1);
  const registros = filas.filter((f) => f[0]).map((f) => {
    let r = {};
    try { r = JSON.parse(f[c('Registro firmado (JSON)') - 1]); } catch (err) { /* fila editada a mano */ }
    const revocada = f[c('Revocada el') - 1];
    return {
      codigo: f[0], version: r.version, creado: r.creado, vence: r.vence, calidades: r.calidades || [],
      titular: r.titular || { nombre: f[c('Nombre') - 1], tipoDoc: f[c('Tipo doc.') - 1], documento: String(f[c('Documento') - 1]), correo: f[c('Correo') - 1] },
      menores: r.menores || [], autoriza: r.autoriza || {}, buscador: !!r.buscador,
      revocada: revocada ? new Date(revocada).toISOString() : null, revocadaPor: f[c('Revocada por') - 1] || '',
      pdf: f[c('Copia firmada (PDF)') - 1], soportes: String(f[c('Soportes') - 1] || '').split('\n').filter(String)
    };
  });
  const caras = ss.getSheetByName(HOJAS.CARAS).getDataRange().getValues().slice(1)
    .filter((f) => f[0] && f[3])
    .map((f) => ({ codigo: f[0], quien: f[1], nombre: f[2], descriptor: JSON.parse(f[3]) }));
  return { registros, caras };
}

// Miniaturas de registro de las caras encontradas. claves: ['MLK-2026-00001|titular', …]
function miniaturas(claves) {
  exigirEquipo();
  const quiero = {};
  (claves || []).slice(0, 100).forEach((k) => { quiero[k] = true; });
  const out = {};
  SpreadsheetApp.getActive().getSheetByName(HOJAS.CARAS).getDataRange().getValues().slice(1).forEach((f) => {
    const k = f[0] + '|' + f[1];
    if (quiero[k]) out[k] = f[4];
  });
  return out;
}

// Deja constancia de cada búsqueda por foto: quién buscó y qué encontró
function registrarBusqueda(detalle) {
  const u = exigirEquipo();
  bitacora(u, 'Búsqueda por foto', String(detalle || '').slice(0, 1000));
}

function revocar(codigo, motivo) {
  const u = exigirEquipo();
  motivo = String(motivo || '').trim().slice(0, 300);
  if (!motivo) throw new Error('Escribe el motivo o cómo llegó la solicitud de revocatoria.');
  const ss = SpreadsheetApp.getActive();
  const h = ss.getSheetByName(HOJAS.AUT);
  const codigos = h.getRange(2, 1, Math.max(h.getLastRow() - 1, 1), 1).getValues().map((f) => f[0]);
  const i = codigos.indexOf(codigo);
  if (i < 0) throw new Error('No encontramos esa autorización.');
  const fila = i + 2;
  if (h.getRange(fila, c('Revocada el')).getValue()) throw new Error('Esa autorización ya estaba revocada.');
  const ahora = new Date();
  h.getRange(fila, c('Revocada el')).setValue(ahora);
  h.getRange(fila, c('Revocada por')).setValue(`${u} · ${motivo}`);
  // Al revocar se borran las huellas faciales (dato sensible) y sus miniaturas
  const hc = ss.getSheetByName(HOJAS.CARAS);
  hc.getDataRange().getValues().forEach((f, j) => {
    if (j > 0 && f[0] === codigo) hc.getRange(j + 1, 4, 1, 2).setValues([['', '']]);
  });
  bitacora(u, 'Revocatoria', `${codigo} · ${motivo}`);
  if (CONFIG.AVISAR_REVOCATORIA) {
    const correo = h.getRange(fila, c('Correo')).getValue();
    const nombre = String(h.getRange(fila, c('Nombre')).getValue()).split(' ')[0];
    try {
      MailApp.sendEmail({
        to: correo, name: CONFIG.REMITENTE, replyTo: CONFIG.RESPONDER_A,
        subject: `Revocamos tu autorización de uso de imagen · ${codigo}`,
        htmlBody: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#231B2B;max-width:600px">
          <p>Hola, ${esc(nombre)}:</p>
          <p>Registramos la revocatoria de tu autorización <b>${esc(codigo)}</b> el ${esc(fechaHora(ahora.toISOString()))}. Desde hoy Maloka no usará en nuevas piezas las imágenes cubiertas por esa autorización, y borramos la huella facial asociada, si la había.</p>
          <p>Como indica la autorización, la revocatoria aplica hacia el futuro y no afecta el material producido o publicado antes de esta fecha.</p>
          <p>Si no pediste esta revocatoria o tienes preguntas, escríbenos a <b>${esc(CONFIG.RESPONDER_A)}</b>.</p></div>`
      });
    } catch (err) { bitacora('Sistema', 'Correo de revocatoria no enviado', `${codigo} · ${err.message}`); }
  }
  return { revocada: ahora.toISOString(), revocadaPor: `${u} · ${motivo}` };
}

/* ---------- Utilidades ---------- */
function carpetaRaiz() {
  if (!CONFIG.CARPETA_ID || CONFIG.CARPETA_ID.indexOf('PEGA_AQUI') === 0) throw new Error('Falta CONFIG.CARPETA_ID en Codigo.gs: pega el ID de la carpeta de Drive.');
  return DriveApp.getFolderById(CONFIG.CARPETA_ID);
}
function subcarpeta(padre, nombre) {
  const it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}
function sha256(texto) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto, Utilities.Charset.UTF_8)
    .map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
}
function siNo(x) { return x ? 'Sí' : 'No'; }
function bitacora(usuario, accion, detalle) {
  SpreadsheetApp.getActive().getSheetByName(HOJAS.BIT).appendRow([new Date(), usuario, accion, detalle]);
}

// Para comprobar a mano que una fila no se ha alterado: Extensiones › Apps Script › ejecutar con el código.
function verificarIntegridad(codigo) {
  const h = SpreadsheetApp.getActive().getSheetByName(HOJAS.AUT);
  const f = h.getDataRange().getValues().find((x) => x[0] === codigo);
  if (!f) return Logger.log('No existe %s', codigo);
  const ok = sha256(f[c('Registro firmado (JSON)') - 1]) === f[c('Integridad SHA-256') - 1];
  Logger.log(ok ? '%s: íntegra, nadie cambió los datos firmados.' : '%s: ¡ALERTA! Los datos firmados no coinciden con su huella.', codigo);
  return ok;
}
