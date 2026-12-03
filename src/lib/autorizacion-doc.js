// Copia firmada y correo de la autorización. Funciones puras (sin DOM): las usa la página y también Google Apps
// Script, que genera con ellas el PDF que guarda en Drive y el correo que envía. Para Apps Script se copian a
// apps-script/Compartido.gs con `npm run apps-script`; por eso aquí no se usa Intl ni nada del navegador.
// En la copia se usan tablas para el diseño porque el conversor de HTML a PDF de Google no entiende flex.

import { RESPONSABLE, CALIDADES, CASILLAS, SECCIONES, CASILLA_BUSCADOR, VIGENCIA_ANIOS, TITULO } from './autorizacion-texto.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dos = (n) => String(n).padStart(2, '0');

export function esc(t) {
  return String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
export function fecha(iso) {
  const d = new Date(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}
export function hora(iso) {
  const d = new Date(iso), h = d.getHours();
  return `${h % 12 || 12}:${dos(d.getMinutes())} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}
export const fechaHora = (iso) => `${fecha(iso)}, ${hora(iso)}`;
export function fechaCorta(iso) {
  const d = new Date(iso);
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function estado(r) {
  if (r.revocada) return 'revocada';
  if (new Date(r.vence) < new Date()) return 'vencida';
  return 'vigente';
}
export const ESTADO_TXT = { vigente: 'Vigente', revocada: 'Revocada', vencida: 'Vencida' };

// ¿Autorizó el uso de imagen de esta persona? quien = 'titular' o 'menor-N'
export const imagenAutorizada = (r, quien) => (quien === 'titular' ? !!r.autoriza.imagen : !!r.autoriza.menores);

/* ---------- Copia completa firmada (PDF) ---------- */
export const DOC_CSS = `
.au-doc { padding: 40px; font-family: Montserrat, Arial, sans-serif; font-size: 13px; line-height: 1.5; color: #231B2B; background: #fff; }
.au-doc h2 { margin: 0 0 4px; font-size: 20px; line-height: 1.25; }
.au-doc h3 { margin: 18px 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: .02em; }
.au-doc p { margin: 0 0 8px; }
.au-doc ul, .au-doc ol { margin: 0 0 8px; padding-left: 20px; }
.au-doc li { margin-bottom: 4px; }
.au-doc .au-lista-x { list-style: none; padding-left: 0; }
.au-doc table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 12px; }
.au-doc th, .au-doc td { padding: 6px 8px; border: 1px solid #D9D2E1; text-align: left; vertical-align: top; }
.au-doc th { background: #F4F1EC; }
.au-doc table.au-doc-cab, .au-doc table.au-doc-cab td, .au-doc table.au-doc-firma, .au-doc table.au-doc-firma td { border: 0; padding: 0; background: none; }
.au-doc table.au-doc-cab { border-bottom: 2px solid #231B2B; margin-bottom: 16px; }
.au-doc table.au-doc-cab td { padding-bottom: 14px; vertical-align: top; }
.au-doc .au-doc-cod { width: 150px; text-align: right; font-size: 18px; font-weight: 700; white-space: nowrap; }
.au-doc .au-est { display: inline-block; padding: 3px 10px; font-size: 12px; font-weight: 700; }
.au-doc .au-est--vigente { background: #9FE8C8; } .au-doc .au-est--revocada { background: #F4A39A; } .au-doc .au-est--vencida { background: #D9D2E1; }
.au-doc table.au-doc-firma { width: auto; margin-top: 20px; }
.au-doc table.au-doc-firma td { padding-right: 32px; vertical-align: bottom; font-size: 12px; }
.au-doc .au-doc-firma-img { display: block; width: 260px; height: 87px; border-bottom: 1.5px solid #231B2B; }
.au-doc .au-doc-selfie { display: block; width: 90px; height: 90px; }
.au-doc .au-x { display: inline-block; width: 26px; font-weight: 700; }
.au-doc .au-doc-extra { padding: 8px 10px; border: 1px dashed #8C8496; }
.au-doc .au-doc-pie { margin-top: 24px; padding-top: 12px; border-top: 1px solid #D9D2E1; font-size: 11px; color: #4F4955; word-break: break-all; }
.au-doc .au-doc-revocada { padding: 10px 14px; margin-bottom: 16px; background: #F4A39A; font-weight: 700; }
`;

const x = (si) => `<span class="au-x">[${si ? 'X' : '&nbsp;&nbsp;'}]</span>`;
const seccion = (n) => SECCIONES.find((s) => s.n === n);
const bloque = (n) => `<h3>${n}. ${esc(seccion(n).titulo)}</h3>${seccion(n).html}`;

export function docHTML(r) {
  const t = r.titular, est = estado(r);
  const menores = r.menores || [], caras = r.caras || [], soporte = r.soporte || [];
  return `<div class="au-doc">
    ${r.revocada ? `<p class="au-doc-revocada">Autorización revocada el ${esc(fechaHora(r.revocada))}. Desde esa fecha no se puede usar la imagen.</p>` : ''}
    <table class="au-doc-cab"><tr>
      <td><h2>${esc(TITULO)}</h2><div>${esc(r.version)}</div></td>
      <td class="au-doc-cod">${esc(r.codigo)}<br><span class="au-est au-est--${est}">${ESTADO_TXT[est]}</span></td>
    </tr></table>
    ${bloque(1)}
    <h3>2. Identificación del titular y/o representante legal</h3>
    <p>Calidad(es) en la(s) que suscribe esta autorización:</p>
    <ul class="au-lista-x">${CALIDADES.map((c) => `<li>${x(r.calidades.includes(c))} ${esc(c)}</li>`).join('')}</ul>
    <table>
      <tr><th>Nombre completo</th><td>${esc(t.nombre)}</td></tr>
      <tr><th>Tipo y N° de documento</th><td>${esc(t.tipoDoc)} ${esc(t.documento)}</td></tr>
      <tr><th>Lugar de expedición</th><td>${esc(t.lugarExp)}</td></tr>
      <tr><th>Ciudad y dirección de domicilio</th><td>${esc(t.ciudad)}, ${esc(t.direccion)}</td></tr>
      <tr><th>Correo electrónico</th><td>${esc(t.correo)}</td></tr>
      <tr><th>Teléfono / Celular</th><td>${esc(t.telefono)}</td></tr>
      <tr><th>Fecha de autorización</th><td>${esc(fechaCorta(r.creado))}</td></tr>
    </table>
    ${menores.length ? `
      <p><b>En representación de Niños, Niñas o Adolescentes (NNA):</b> obrando en ejercicio de la patria potestad y/o representación legal, adjunto copia del documento que acredita dicha calidad respecto de:</p>
      <table>
        <tr><th>Nombre completo del(la) menor</th><th>Documento y número</th><th>Lugar de expedición</th><th>Parentesco / calidad</th></tr>
        ${menores.map((m) => `<tr><td>${esc(m.nombre)}</td><td>${esc(m.tipoDoc)} ${esc(m.documento)}</td><td>${esc(m.lugarExp)}</td><td>${esc(m.parentesco)}</td></tr>`).join('')}
      </table>
      <p>Soporte adjunto: ${soporte.map(esc).join(', ') || '—'}</p>` : ''}
    ${[3, 4, 5, 6, 7, 8].map(bloque).join('')}
    <h3>9. Declaración de aceptación independiente y firma</h3>
    <p>Para garantizar que su consentimiento sea libre e independiente frente a cada finalidad, el titular marcó expresamente las casillas que autoriza:</p>
    <ul class="au-lista-x">${CASILLAS.map((c) => `<li>${x(r.autoriza[c.id])} ${esc(c.texto)}</li>`).join('')}</ul>
    ${r.buscador ? `<p class="au-doc-extra">${x(true)} ${esc(CASILLA_BUSCADOR)}</p>` : ''}
    <p>En constancia de lo anterior, firmo el presente documento:</p>
    <table class="au-doc-firma"><tr>
      <td><img class="au-doc-firma-img" src="${r.firma}" alt="Firma"><b>${esc(t.nombre)}</b><br>${esc(t.tipoDoc)} ${esc(t.documento)}</td>
      ${caras.filter((c) => c.miniatura).map((c) => `<td><img class="au-doc-selfie" src="${c.miniatura}" alt="Foto de ${esc(c.nombre)}">${esc(c.nombre)}</td>`).join('')}
    </tr></table>
    <p class="au-doc-pie">Firmado electrónicamente el ${esc(fechaHora(r.creado))} · Uso de imagen vigente hasta el ${esc(fecha(r.vence))}<br>
    ${r.integridad ? `Huella de integridad (SHA-256): ${esc(r.integridad)}<br>Si alguien cambia un dato de este registro, la huella deja de coincidir.` : ''}</p>
  </div>`;
}

/* ---------- Correo: resumen + copia en PDF adjunta (estilos en línea para que se vea igual en Gmail y Outlook) ---------- */
export function correoAsunto(r) {
  return `Copia de tu autorización en Maloka · ${r.codigo}`;
}
export function correoHTML(r) {
  const t = r.titular, menores = r.menores || [];
  const casillas = CASILLAS.filter((c) => !c.soloMenores || menores.length);
  const fila = (k, v) => `<tr><td style="padding:6px 12px 6px 0;border-bottom:1px solid #ECE6F2;font-weight:700;vertical-align:top;width:40%">${k}</td><td style="padding:6px 0;border-bottom:1px solid #ECE6F2;vertical-align:top">${v}</td></tr>`;
  const marca = (si) => `<td style="padding:3px 10px 3px 0;white-space:nowrap;vertical-align:top;font-weight:700;color:${si ? '#0E7A45' : '#C62828'}">${si ? '✓ Sí' : '✗ No'}</td>`;
  return `<div style="font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.55;color:#231B2B;max-width:600px">
    <div style="padding:20px 24px">
      <p style="margin:0 0 12px">Hola, ${esc(t.nombre.split(' ')[0])}:</p>
      <p style="margin:0 0 12px">Gracias por diligenciar la autorización única de Maloka (firmada el ${esc(fechaHora(r.creado))}). Este es el resumen de lo que autorizaste; la copia completa firmada va adjunta en PDF.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:8px">
        ${fila('Código', esc(r.codigo))}
        ${fila('Firmaste como', r.calidades.map(esc).join('<br>'))}
        ${fila('Titular', `${esc(t.nombre)} · ${esc(t.tipoDoc)} ${esc(t.documento)}`)}
        ${menores.length ? fila('Menores que representas', menores.map((m) => `${esc(m.nombre)} (${esc(m.tipoDoc)} ${esc(m.documento)}), ${esc(m.parentesco.toLowerCase())}`).join('<br>')) : ''}
        ${fila('Vigencia del uso de imagen', `${VIGENCIA_ANIOS} años, hasta el ${esc(fecha(r.vence))}`)}
      </table>
      <p style="margin:18px 0 8px;font-weight:700">Lo que autorizaste</p>
      <table style="border-collapse:collapse;font-size:14px;margin-bottom:8px">
        ${casillas.map((c) => `<tr>${marca(r.autoriza[c.id])}<td style="padding:3px 0">${esc(c.corto)}</td></tr>`).join('')}
        ${r.buscador ? `<tr>${marca(true)}<td style="padding:3px 0">Huella facial para encontrar esta autorización en las fotos</td></tr>` : ''}
      </table>
      <p style="margin:18px 0 8px;font-weight:700">Tus derechos</p>
      <p style="margin:0 0 12px">Puedes conocer, actualizar o rectificar tus datos, pedir prueba de esta autorización y revocarla cuando quieras escribiendo a <b>${esc(RESPONSABLE.correo)}</b> con tu código <b>${esc(r.codigo)}</b>. La revocatoria aplica hacia el futuro y no afecta el material ya publicado.</p>
      <p style="margin:0">📎 <b>Autorizacion-${esc(r.codigo)}.pdf</b> (copia completa firmada)</p>
    </div>
    <div style="padding:14px 24px;border-top:1px solid #ECE6F2;font-size:12px;color:#4F4955">${esc(RESPONSABLE.razon)} · NIT ${esc(RESPONSABLE.nit)} · ${esc(RESPONSABLE.direccion)} · ${esc(RESPONSABLE.telefono)}<br>Política de tratamiento de datos PL02-GTI en ${esc(RESPONSABLE.web)}</div>
  </div>`;
}

/* ---------- Resultado de la búsqueda por foto (lo usan la demo y la auditoría) ---------- */
// resultado: { mejor: { r, quien, nombre, miniatura }, d, tipo } de comparar() en caras.js. Devuelve el tipo final
// ('ok' | 'duda' | 'no') y el HTML de la ficha. Una cara reconocida queda en rojo si la autorización está revocada,
// vencida o si quien firmó no autorizó el uso de esa imagen.
export function fichaCara(n, enFoto, { mejor, d, tipo }) {
  const encontrada = tipo !== 'no';
  if (!encontrada) {
    return { tipo: 'no', html: `<span class="au-cara-n">${n}</span><div class="au-cara-fotos"><img src="${enFoto}" alt="Cara ${n} en la foto"></div>
      <div><h3>Sin autorización encontrada</h3><p class="au-cara-est">No usar esta imagen hasta tener la autorización.</p>
      ${mejor && d < 0.7 ? `<p>Se parece un poco a ${esc(mejor.nombre)} (${esc(mejor.r.codigo)}), pero no lo suficiente.</p>` : ''}</div>` };
  }
  const r = mejor.r, est = estado(r), esMenor = mejor.quien !== 'titular';
  let final = tipo, txt;
  if (est === 'revocada') { final = 'no'; txt = 'Autorización revocada: no usar'; }
  else if (est === 'vencida') { final = 'no'; txt = `Autorización vencida el ${fecha(r.vence)}: no usar`; }
  else if (!imagenAutorizada(r, mejor.quien)) { final = 'no'; txt = 'Firmó, pero no autorizó el uso de su imagen: no usar'; }
  else txt = tipo === 'ok' ? 'Imagen autorizada' : 'Posible coincidencia: confirma que es la misma persona';
  return { tipo: final, html: `<span class="au-cara-n">${n}</span>
    <div class="au-cara-fotos"><img src="${enFoto}" alt="Cara ${n} en la foto">${mejor.miniatura ? `<img src="${mejor.miniatura}" alt="Foto de registro de ${esc(mejor.nombre)}">` : ''}</div>
    <div><h3>${esc(mejor.nombre)}${esMenor ? ' <small>(menor)</small>' : ''}</h3><p class="au-cara-est">${esc(txt)}</p>
    <p>${esc(r.codigo)} · firmada el ${esc(fecha(r.creado))}${esMenor ? ` por ${esc(r.titular.nombre)}` : ''}<br>Vigente hasta el ${esc(fecha(r.vence))}</p>
    <button type="button" class="btn btn--enlace" data-ver="${esc(r.codigo)}">Ver autorización</button></div>` };
}
export function resumenCaras(cuentas) {
  const n = cuentas.ok + cuentas.duda + cuentas.no;
  return `${n} ${n === 1 ? 'persona' : 'personas'} en la foto: ${cuentas.ok} ${cuentas.ok === 1 ? 'autorizada' : 'autorizadas'}`
    + (cuentas.duda ? `, ${cuentas.duda} por confirmar` : '') + (cuentas.no ? `, ${cuentas.no} sin autorización` : '') + '.';
}
// Quiénes tienen la imagen autorizada en una autorización (para el listado)
export function personasConImagen(r) {
  const p = [];
  if (r.autoriza.imagen) p.push(r.titular.nombre);
  if (r.autoriza.menores) (r.menores || []).forEach((m) => p.push(`${m.nombre} (menor)`));
  return p;
}
