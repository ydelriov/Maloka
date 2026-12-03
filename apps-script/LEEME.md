# Autorizaciones de imagen: instalación en Google (Sheets + Drive + correo)

Esto conecta el formulario de `/autorizaciones/` con la cuenta de Google de Maloka. Sin servidores ni pagos:

- **Google Sheets** guarda una fila por autorización (hoja *Autorizaciones*), las huellas faciales (hoja oculta *Caras*)
  y el registro de quién hizo qué (hoja *Bitácora*).
- **Google Drive** guarda la copia firmada en PDF y los soportes de representación de menores, en una carpeta por año.
- **El correo** sale desde la cuenta que instala, con el resumen y el PDF adjunto. Las respuestas llegan a
  info@maloka.org.
- **La auditoría** (buscar por foto, listado y revocar) es una página de Google que solo abre con cuentas @maloka.org.

Toma unos 15 minutos. Hazlo desde un computador con la cuenta de Maloka.

---

## 0. Antes de empezar: ¿con qué cuenta?

Usa una cuenta **institucional** de Maloka (por ejemplo `comunicaciones@maloka.org`), no una personal. Esa cuenta queda
como dueña del sistema: los correos salen a su nombre y, si la persona se va de Maloka, el sistema sigue funcionando.

## 1. Crea la carpeta en Drive

1. En Google Drive, idealmente dentro de una **unidad compartida** del área, crea la carpeta
   **«Autorizaciones de imagen»**.
2. Ábrela y copia su **ID**: es la parte final de la dirección.
   `https://drive.google.com/drive/folders/`**`1AbC…xYz`** ← esto
3. Compártela **solo** con las personas que harán auditorías (como lectores). Tiene datos sensibles: documentos,
   menores de edad, firmas y huellas faciales. Nunca la compartas con «cualquier persona con el enlace».

## 2. Crea la hoja de cálculo

1. Dentro de esa carpeta: **Nuevo › Hojas de cálculo de Google**. Llámala **«Autorizaciones de imagen»**.
2. En la hoja: **Extensiones › Apps Script**. Se abre el editor. Arriba a la izquierda, cambia «Proyecto sin título» por
   **«Autorizaciones de imagen»**.

## 3. Pega los archivos

En el editor de Apps Script, a la izquierda, en **Archivos**:

| Archivo en el editor | Cómo crearlo | Qué pegar (de esta carpeta `apps-script/`) |
|---|---|---|
| `Codigo.gs` | Cambia el nombre de `Código.gs` (o `Code.gs`) que ya existe | Todo `Codigo.gs` |
| `Compartido.gs` | **+ › Secuencia de comandos**, nombre `Compartido` | Todo `Compartido.gs` |
| `Auditoria.html` | **+ › HTML**, nombre `Auditoria` (sin `.html`) | Todo `Auditoria.html` |
| `CompartidoCliente.html` | **+ › HTML**, nombre `CompartidoCliente` | Todo `CompartidoCliente.html` |
| `appsscript.json` | **⚙ Configuración del proyecto › marca «Mostrar el archivo de manifiesto "appsscript.json"»** y vuelve al editor | Todo `appsscript.json` |

Borra lo que traiga cada archivo antes de pegar. Los nombres tienen que quedar exactamente así (`Auditoria`, sin tilde).

## 4. Configura y prueba los permisos

1. En `Codigo.gs`, al comienzo, en `CONFIG`, cambia `PEGA_AQUI_EL_ID_DE_LA_CARPETA` por el ID del paso 1.
   Revisa también `RESPONDER_A` (a dónde responden las personas).
2. Guarda (💾 o Ctrl + S).
3. Arriba, en la lista de funciones, elige **`instalar`** y pulsa **▶ Ejecutar**.
4. Google pide permisos: **Revisar permisos › elige la cuenta › Permitir**. Pide acceso a la hoja, a Drive, a enviar
   correos y a ver el correo de quien abre la auditoría.
5. Abajo, en el **Registro de ejecución**, debe salir «Listo». En la hoja aparecen las pestañas *Autorizaciones* y
   *Bitácora* (*Caras* queda oculta).

## 5. Publica dos veces: formulario y auditoría

Es el mismo código publicado dos veces, con distinto acceso. Para cada una: **Implementar › Nueva implementación ›
⚙ › Aplicación web**.

| | Descripción | Ejecutar como | Quién tiene acceso |
|---|---|---|---|
| **A** | Formulario público | **Yo** | **Cualquier usuario** |
| **B** | Auditoría | **Yo** | **Cualquier usuario de Maloka** (el dominio) |

Cada una entrega una **URL que termina en `/exec`**:

- **URL A (formulario):** envíasela a quien mantiene la página para que la ponga en `src/data/autorizaciones.json` y la
  publique. Desde ese momento, el formulario guarda en esta hoja y envía los correos de verdad.
- **URL B (auditoría):** es la que usa el equipo. Guárdala en favoritos. Si alguien de fuera de Maloka la abre, solo ve un
  aviso.

> Si en «Quién tiene acceso» no aparece **Cualquier usuario**, la consola de administración de Google Workspace lo tiene
> bloqueado. Pídele al administrador que permita compartir aplicaciones web de Apps Script fuera del dominio.

## 6. Prueba completa (5 minutos)

1. Abre el formulario, marca «Visitante», llena tus datos con **tu correo**, agrega tu foto, marca las casillas y firma.
2. Revisa:
   - la fila nueva en *Autorizaciones* (y en *Bitácora*);
   - el PDF en la carpeta del año, con el texto completo, las [X] y **tu firma visible**;
   - el correo en tu bandeja, con el resumen y el PDF adjunto (revisa también Spam).
3. Abre la **URL B**, carga una foto donde salgas y comprueba que aparezcas en verde.
4. En *Autorizaciones*, pulsa **Revocar** en tu prueba: el estado cambia a «Revocada» en la página y en la hoja, y te
   llega el correo de confirmación.

---

## Cuando cambie el código

Pega los archivos nuevos y luego **Implementar › Gestionar implementaciones › ✏️ (en cada una) › Versión: Nueva versión
› Implementar**. Así las URL **no cambian**. Si en cambio haces «Nueva implementación», sale otra URL y el formulario
dejaría de funcionar.

`Compartido.gs` y `CompartidoCliente.html` se generan con `npm run apps-script` desde `src/lib/autorizacion-texto.js` y
`src/lib/autorizacion-doc.js`, para que el texto legal, la copia en PDF y el correo sean idénticos en la página y aquí.
**Si jurídica cambia el texto**, se cambia en `autorizacion-texto.js` (subiendo `VERSION`), se regenera y se vuelven a
pegar los dos archivos.

## Qué guarda cada hoja

- **Autorizaciones:** una fila por autorización. *Estado* se calcula solo (Vigente, Vencida a los 10 años o Revocada).
  *Registro firmado (JSON)* es exactamente lo que se firmó, e *Integridad SHA-256* es su huella digital: si alguien
  edita los datos firmados, la huella deja de coincidir. Para comprobar una fila: en el editor, ejecuta
  `verificarIntegridad('MLK-2026-00001')`.
- **Caras** (oculta): una fila por cara, con la huella facial (128 números) y una miniatura. Al revocar se borran.
- **Bitácora:** cada autorización firmada, cada búsqueda por foto (quién buscó y qué encontró) y cada revocatoria.

Quien pueda **editar** la hoja ve todo, incluidas las huellas faciales. Dale permiso de edición solo a quien administre
el sistema. El equipo de auditoría no necesita la hoja: usa la URL B.

## Límites

- **Correos:** Google Workspace permite unos 1.500 al día por cuenta.
- **Adjuntos:** hasta 8 MB por autorización (soportes de menores).
- **Contra abuso:** máximo 5 autorizaciones por correo en una hora y 30 por minuto en total, más un campo trampa para
  robots. Se ajustan en `CONFIG`.

## Pendientes antes de usarlo con el público

- **Jurídica:** validar la casilla de la huella facial para el buscador. No está en el *Texto unificado v1.1*.
- **Reconocimiento facial alojado en Maloka:** hoy la auditoría carga `caras.js`, `face-api.esm.js` y los modelos desde
  `https://ydelriov.github.io/Maloka/autorizaciones/`. Para producción, copia esa carpeta (`public/autorizaciones/` del
  repositorio) a un sitio de Maloka y cambia `CONFIG.URL_CARAS`.
- **Formulario en maloka.org:** la página puede incrustarse en WordPress (iframe) o publicarse en un subdominio. Solo
  necesita la URL A.
