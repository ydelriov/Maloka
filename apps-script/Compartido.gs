// ARCHIVO GENERADO con `npm run apps-script` desde src/lib/autorizacion-texto.js y src/lib/autorizacion-doc.js.
// No lo edites aquí: cambia esos archivos y vuelve a generarlo.

// ===== src/lib/autorizacion-texto.js =====
// Texto de la «Autorización única para el tratamiento de datos personales, biometría, videovigilancia y uso de
// derechos de imagen» (Texto unificado v1.1), tal como lo entregó Maloka. Se usa en el formulario y en la copia
// firmada. Si jurídica cambia el texto, se cambia aquí y se sube VERSION.

const VERSION = 'Texto unificado v1.1';
const VIGENCIA_ANIOS = 10;

const TITULO = 'Autorización única para el tratamiento de datos personales, biometría, videovigilancia y uso de derechos de imagen';

const RESPONSABLE = {
  razon: 'Corporación Maloka de Ciencia, Tecnología e Innovación',
  nit: '830040745-0',
  direccion: 'CR 68D 24A 51, Bogotá D.C., Colombia',
  telefono: '601-4272707',
  correo: 'info@maloka.org',
  web: 'https://maloka.org/',
  politica: 'PL02-GTI Política régimen general de protección de datos personales y bases de datos'
};

const CALIDADES = [
  'Empleado(a) / Colaborador(a)',
  'Aspirante en proceso de selección',
  'Visitante / Usuario(a) / Participante en actividades',
  'Padre, Madre o Representante Legal de Menor(es) de Edad',
  'Contratista / Proveedor(a)'
];
const CALIDAD_REPRESENTANTE = CALIDADES[3];

// Sección 9: casillas independientes. «corto» es la versión para el correo y las tablas.
const CASILLAS = [
  { id: 'general', corto: 'Tratamiento general de datos personales',
    texto: 'Autorizo el tratamiento general de mis datos personales (y los específicos aplicables a mi rol de empleado, aspirante, visitante o contratista) conforme a la Política PL02-GTI.' },
  { id: 'sensibles', corto: 'Datos sensibles (salud SG-SST, videovigilancia y, si es empleado, biometría de ingreso)',
    texto: 'Autorizo el tratamiento de mis datos sensibles, incluyendo datos de salud en el marco del SG-SST, videovigilancia (CCTV) y, en caso de ser empleado(a), el uso de huella dactilar y reconocimiento facial para el control de ingreso, entendiendo su carácter facultativo.' },
  { id: 'imagen', corto: 'Uso de mi imagen, voz y registros audiovisuales (cláusula 7)',
    texto: 'Autorizo el uso de mis derechos de imagen, voz y registros audiovisuales en los términos de la cláusula 7.' },
  { id: 'menores', corto: 'Datos e imagen del(los) menor(es) que represento', soloMenores: true,
    texto: 'Autorizo (en calidad de padre/madre o representante legal) el tratamiento de datos personales y el uso de imagen, voz y registros audiovisuales del(la) menor de edad identificado(a) en la sección 2.' }
];

// Secciones 1 y 3 a 8, en HTML (solo <p>, <ul>, <ol>, <b>, <i>).
const SECCIONES = [
  { n: 1, titulo: 'Identificación del responsable del tratamiento (aviso de privacidad)', html: `
<p>La <b>CORPORACIÓN MALOKA DE CIENCIA, TECNOLOGÍA E INNOVACIÓN</b> (en adelante <b>Maloka</b>), entidad privada sin ánimo de lucro constituida bajo las leyes de la República de Colombia, en su calidad de <b>Responsable del Tratamiento de Datos Personales</b>, pone a su disposición el presente documento en cumplimiento de la Constitución Política de Colombia, la Ley Estatutaria 1581 de 2012, el Decreto 1377 de 2013 (compilado en el Decreto Único Reglamentario 1074 de 2015), el Decreto 1072 de 2015, la Ley 23 de 1982, la Decisión Andina 351 de 1993 y demás normas que las modifiquen, adicionen o sustituyan.</p>
<ul>
<li><b>Razón Social:</b> Corporación Maloka de Ciencia, Tecnología e Innovación</li>
<li><b>NIT:</b> 830040745-0</li>
<li><b>Domicilio y Dirección:</b> CR 68D 24A 51, Bogotá D.C., Colombia</li>
<li><b>Teléfono:</b> 601-4272707</li>
<li><b>Correo electrónico para consultas y reclamos:</b> info@maloka.org</li>
<li><b>Sitio web:</b> https://maloka.org/</li>
<li><b>Política de Tratamiento de Datos Personales:</b> <i>PL02-GTI Política régimen general de protección de datos personales y bases de datos</i>, disponible para consulta permanente en https://maloka.org/</li>
</ul>` },
  { n: 3, titulo: 'Objeto de la autorización', html: `
<p>Obrando en mi propio nombre y representación y/o en calidad de representante legal del(la) menor de edad arriba identificado(a), declaro que otorgo mi consentimiento <b>previo, expreso, libre e informado</b> a <b>Maloka</b> para que recolecte, almacene, use, circule, actualice, transmita, transfiera, suprima y, en general, realice el tratamiento de los datos personales suministrados en este documento o recolectados durante mi vinculación, visita o participación en sus instalaciones y actividades, conforme a las finalidades descritas a continuación.</p>` },
  { n: 4, titulo: 'Finalidades del tratamiento de datos personales', html: `
<p><b>4.1. Finalidades Generales (Aplicables a todos los Titulares)</b></p>
<ul>
<li>Gestionar, controlar y dar respuesta a solicitudes, consultas, peticiones, quejas y reclamos (PQRS) relacionados con los servicios y actividades de Maloka</li>
<li>Adelantar trámites administrativos, operativos, contables, tributarios y contractuales necesarios para el cumplimiento de obligaciones legales de la Corporación</li>
<li>Realizar campañas, actividades de divulgación científica, cultural y educativa, cursos, talleres y eventos presenciales o virtuales, así como informar sobre programas organizados por <b>Maloka</b> o por entidades aliadas a nivel nacional e internacional</li>
<li>Aplicar encuestas, elaborar estudios, análisis estadísticos, mediciones de impacto y evaluaciones de calidad de los servicios prestados</li>
<li>Actualizar, depurar, validar y homogenizar bases de datos, incluyendo la transmisión o transferencia nacional o internacional de información a encargados, proveedores, contratistas o aliados operativos bajo acuerdos de confidencialidad y seguridad</li>
<li>Presentar reportes e informes exigidos por autoridades administrativas, judiciales o de control</li>
</ul>
<p><b>4.2. Finalidades Específicas para Empleados, Colaboradores y Aspirantes</b></p>
<ul>
<li>Adelantar procesos de reclutamiento, evaluación y selección de personal, garantizando el principio de acceso restringido a las hojas de vida y soportes</li>
<li>Ejecutar la relación laboral y gestionar la nómina, pagos, prestaciones sociales, cadena presupuestal y emisión de certificados laborales, tributarios y de ingresos y retenciones</li>
<li>Realizar las <b>afiliaciones, novedades, aportes y trámites ante el Sistema General de Seguridad Social Integral</b> (EPS, ARL, Fondos de Pensiones y Cesantías, Cajas de Compensación Familiar) y demás entidades parafiscales o de previsión, incluyendo los datos de beneficiarios y menores de edad a cargo cuando sea necesario para cumplir obligaciones legales</li>
<li>Implementar, gestionar y hacer seguimiento al <b>Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST)</b>, realizar exámenes médicos ocupacionales, gestionar incapacidades, promover programas de bienestar laboral y atender situaciones de emergencia, recordando que conforme al artículo 2.2.4.6.10 del Decreto 1072 de 2015, el(la) colaborador(a) tiene el deber de procurar el cuidado integral de su salud y suministrar información clara, veraz y completa sobre su estado de salud</li>
<li>Dar cumplimiento a los deberes, derechos y controles previstos en la modalidad de teletrabajo o trabajo en casa y en el Reglamento Interno de Trabajo</li>
<li>Publicar y administrar el directorio corporativo interno para facilitar la comunicación entre colaboradores</li>
<li>Gestionar información personal de contacto (como número celular o correo alterno) para implementar medidas de seguridad informática, tales como mecanismos de doble factor de autenticación (2FA), y proteger el acceso a cuentas y recursos digitales de <b>Maloka</b></li>
</ul>
<p><b>4.3. Finalidades Específicas para Visitantes y Participantes en Actividades</b></p>
<ul>
<li>Registrar, verificar y controlar el ingreso, permanencia y salida de las instalaciones de <b>Maloka</b> en Bogotá, garantizando condiciones óptimas de seguridad y atención de emergencias</li>
<li>Ejecutar estrategias pedagógicas, científicas, culturales y de apropiación social de la ciencia, la tecnología y la innovación dirigidas a la ciudadanía, niños, niñas, adolescentes y sus familias</li>
</ul>
<p><b>4.4. Finalidades Específicas para Proveedores y Contratistas</b></p>
<ul>
<li>Adelantar procesos de selección, contratación, ejecución, seguimiento y liquidación contractual</li>
<li>Gestionar la cadena presupuestal, pagos, facturación, contabilidad, emisión de certificados tributarios y certificaciones contractuales, y mantener el archivo digital de cada contrato</li>
<li>Implementar controles de seguridad informática (como doble factor de autenticación) cuando requieran acceso a plataformas o recursos digitales de <b>Maloka</b></li>
</ul>` },
  { n: 5, titulo: 'Control de acceso biométrico (empleados) y videovigilancia (CCTV)', html: `
<p><b>5.1. Control de Acceso Biométrico (Exclusivo para Empleados)</b> En mi calidad de <b>empleado(a) / colaborador(a)</b>, declaro haber sido informado(a) de que <b>Maloka</b> utiliza sistemas biométricos de <b>lectura de huella dactilar y reconocimiento facial</b> exclusivamente para el control de ingreso, salida y registro de acceso físico de los empleados a sus instalaciones. Estos datos biométricos tienen carácter sensible y serán tratados únicamente con fines de seguridad física, control de acceso laboral y prevención de suplantación o fraude interno o externo.</p>
<p><b>5.2. Sistemas de Videovigilancia (CCTV)</b> Declaro haber sido informado(a) de que <b>Maloka</b> cuenta con sistemas de videovigilancia (CCTV) y monitoreo dentro y en el perímetro de sus instalaciones en Bogotá. Las imágenes y videos captados por dichos sistemas serán tratados exclusivamente con las siguientes finalidades:</p>
<ul>
<li>Contribuir a la seguridad física e integridad de los visitantes, colaboradores y, de manera especial, de los niños, niñas y adolescentes que asisten al centro interactivo</li>
<li>Proteger los bienes, equipos tecnológicos, exhibiciones e infraestructura de la Corporación</li>
<li>Servir como mecanismo de identificación, control de seguridad, soporte probatorio ante incidentes y prevención de fraude interno o externo</li>
</ul>` },
  { n: 6, titulo: 'Autorización especial para datos sensibles y de menores de edad (NNA)', html: `
<p>En cumplimiento de los artículos 6 y 7 de la Ley 1581 de 2012 y del Decreto 1074 de 2015, <b>Maloka</b> informa que:</p>
<ol>
<li><b>Datos Sensibles:</b> Los datos relativos al estado de salud (recolectados para el SG-SST y atención de emergencias), los datos biométricos (huella dactilar y reconocimiento facial para el ingreso de empleados, así como registros de videovigilancia CCTV) y las fotografías o registros audiovisuales tienen la naturaleza de <b>datos sensibles</b>. El titular tiene derecho a optar por no responder preguntas o no suministrar datos sensibles, salvo cuando exista un deber legal o contractual específico (como el reporte de condiciones de salud en el marco del SG-SST).</li>
<li><b>Derechos de Niños, Niñas y Adolescentes:</b> El tratamiento de datos personales de menores de edad responde y respeta el <b>interés superior</b> de los niños, niñas y adolescentes, asegurando el respeto de sus derechos fundamentales, su honra, dignidad e intimidad, y garantizando que, de acuerdo con su madurez, se haya escuchado su opinión respecto del tratamiento de sus datos y registros audiovisuales.</li>
</ol>` },
  { n: 7, titulo: 'Autorización para el uso de derechos de imagen, voz y registros audiovisuales (adultos y menores de edad)', html: `
<p>De manera libre, expresa, previa e informada, autorizo a <b>Maloka</b> para la fijación, captación, reproducción, edición, utilización, divulgación y difusión de mi imagen y voz —y/o la del(la) menor de edad que represento— bajo las siguientes condiciones:</p>
<ul>
<li><b>7.1. Definición de Imagen:</b> Se entiende por imagen el nombre, seudónimo, voz, firma, iniciales, figura, fisonomía corporal o facial, testimonios, frases, declaraciones y cualquier otro elemento que permita la identificación personal.</li>
<li><b>7.2. Alcance y Derechos Patrimoniales:</b> Autorizo a <b>Maloka</b>, directamente o a través de terceros vinculados contractualmente, para ejercer los derechos patrimoniales de autor y derechos conexos derivados del material fotográfico, sonoro o audiovisual (análogo o digital) en que aparezca mi imagen o la del(la) menor. Esto incluye su reproducción, comunicación pública, puesta a disposición, emisión, transmisión, retransmisión, traducción, doblaje, subtitulación, adaptación, transformación, distribución y divulgación en medios impresos, electrónicos, digitales, redes sociales y en Internet, sin limitación de soporte técnico, con fines organizacionales, pedagógicos, científicos, culturales, estadísticos, de sistematización, informativos, promocionales y/o comerciales propios del objeto social de <b>Maloka</b>.</li>
<li><b>7.3. Reglas Especiales para Menores de Edad:</b> Cuando el material involucre a niños, niñas o adolescentes en el marco de observaciones pedagógicas, encuestas, entrevistas o actividades de divulgación científica y cultural, <b>Maloka</b> garantizará estrictamente el respeto a su honra, buen nombre, dignidad y derechos fundamentales.</li>
<li><b>7.4. Gratuidad, Territorio y Vigencia:</b> La presente autorización de uso de imagen y voz se otorga a título <b>gratuito</b>, por lo que no genera contraprestación económica ni da lugar a reclamaciones presentes o futuras por dicho concepto. Se concede sin limitación territorial (ámbito mundial) y tendrá una vigencia de <b>diez (10) años</b>, sin perjuicio del derecho del titular o representante legal —o del menor una vez alcance la mayoría de edad— a solicitar su revocatoria mediante comunicación escrita enviada a info@Maloka.org. La revocatoria surtirá efectos hacia el futuro y no afectará los materiales ya producidos, editados o divulgados con anterioridad.</li>
<li><b>7.5. Reserva de Derechos Morales:</b> Esta autorización no implica la cesión de los derechos morales de autor consagrados en el artículo 6 Bis del Convenio de Berna, el artículo 30 de la Ley 23 de 1982 y el artículo 11 de la Decisión Andina 351 de 1993, los cuales son irrenunciables, imprescriptibles, inembargables e inalienables.</li>
</ul>` },
  { n: 8, titulo: 'Derechos del titular, canales de atención y conservación de datos', html: `
<p>Como titular de los datos personales (o representante legal del titular), le asisten los derechos previstos en el artículo 8 de la Ley 1581 de 2012, consistentes en:</p>
<ol>
<li>Conocer, actualizar y rectificar sus datos personales frente a <b>Maloka</b></li>
<li>Solicitar prueba de la autorización otorgada, salvo cuando expresamente se exceptúe como requisito para el tratamiento</li>
<li>Ser informado, previa solicitud, respecto del uso que se le ha dado a sus datos personales</li>
<li>Presentar ante la <b>Superintendencia de Industria y Comercio (SIC)</b> quejas por infracciones a lo dispuesto en la Ley 1581 de 2012, previo agotamiento del trámite de consulta o reclamo ante <b>Maloka</b></li>
<li>Revocar la autorización y/o solicitar la supresión del dato cuando en el tratamiento no se respeten los principios, derechos y garantías constitucionales y legales, o cuando no exista un deber legal o contractual que imponga permanecer en la base de datos</li>
<li>Acceder en forma gratuita a sus datos personales que hayan sido objeto de tratamiento</li>
</ol>
<p>Para ejercer estos derechos, podrá dirigir sus consultas o reclamos al correo electrónico <b>info@maloka.org</b> o consultar la Política <b>PL02-GTI</b> en https://maloka.org/. Los datos personales se conservarán durante el tiempo necesario para cumplir las finalidades descritas, mientras subsista el vínculo laboral, contractual o legal correspondiente, o hasta que el titular solicite su revocatoria o supresión cuando ello sea legalmente procedente.</p>` }
];

// Casilla adicional de la demo para la búsqueda por reconocimiento facial. NO está en el texto v1.1:
// jurídica debe validarla o incluir esta finalidad en el documento.
const CASILLA_BUSCADOR = 'Autorizo a Maloka a guardar una huella facial (de mi rostro y/o del menor que represento) con el único fin de encontrar esta autorización cuando aparezcamos en una fotografía. Es un dato sensible, es facultativo y puedo pedir que se borre en cualquier momento.';

// ===== src/lib/autorizacion-doc.js =====
// Copia firmada y correo de la autorización. Funciones puras (sin DOM): las usa la página y también Google Apps
// Script, que genera con ellas el PDF que guarda en Drive y el correo que envía. Para Apps Script se copian a
// apps-script/Compartido.gs con `npm run apps-script`; por eso aquí no se usa Intl ni nada del navegador.
// En la copia se usan tablas para el diseño porque el conversor de HTML a PDF de Google no entiende flex.


const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dos = (n) => String(n).padStart(2, '0');

function esc(t) {
  return String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function fecha(iso) {
  const d = new Date(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}
function hora(iso) {
  const d = new Date(iso), h = d.getHours();
  return `${h % 12 || 12}:${dos(d.getMinutes())} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}
const fechaHora = (iso) => `${fecha(iso)}, ${hora(iso)}`;
function fechaCorta(iso) {
  const d = new Date(iso);
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function estado(r) {
  if (r.revocada) return 'revocada';
  if (new Date(r.vence) < new Date()) return 'vencida';
  return 'vigente';
}
const ESTADO_TXT = { vigente: 'Vigente', revocada: 'Revocada', vencida: 'Vencida' };

// ¿Autorizó el uso de imagen de esta persona? quien = 'titular' o 'menor-N'
const imagenAutorizada = (r, quien) => (quien === 'titular' ? !!r.autoriza.imagen : !!r.autoriza.menores);

/* ---------- Copia completa firmada (PDF) ---------- */
const DOC_CSS = `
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

function docHTML(r) {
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
function correoAsunto(r) {
  return `Copia de tu autorización en Maloka · ${r.codigo}`;
}
function correoHTML(r) {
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
function fichaCara(n, enFoto, { mejor, d, tipo }) {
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
function resumenCaras(cuentas) {
  const n = cuentas.ok + cuentas.duda + cuentas.no;
  return `${n} ${n === 1 ? 'persona' : 'personas'} en la foto: ${cuentas.ok} ${cuentas.ok === 1 ? 'autorizada' : 'autorizadas'}`
    + (cuentas.duda ? `, ${cuentas.duda} por confirmar` : '') + (cuentas.no ? `, ${cuentas.no} sin autorización` : '') + '.';
}
// Quiénes tienen la imagen autorizada en una autorización (para el listado)
function personasConImagen(r) {
  const p = [];
  if (r.autoriza.imagen) p.push(r.titular.nombre);
  if (r.autoriza.menores) (r.menores || []).forEach((m) => p.push(`${m.nombre} (menor)`));
  return p;
}
