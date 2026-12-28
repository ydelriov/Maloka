# Autorizaciones de imagen: instalación en Google (Sheets + Drive + correo)

Es una **aplicación interna de Google**: una sola dirección que solo abre con cuentas **@maloka.org**. La usa el equipo
de comunicaciones con la persona fotografiada, que lee y firma en el celular o tableta del equipo. No depende de
GitHub ni de la página web, no tiene servidores propios ni pagos.

Dentro de la aplicación hay tres pestañas:

1. **Firmar autorización:** el texto completo de la *Autorización única v1.1*, las casillas, la firma y la foto
   opcional para el buscador. Al firmar, la persona recibe en su correo el resumen y la copia en PDF.
2. **Buscar:** por nombre o número de cédula (con o sin puntos), o cargando una foto: cada cara sale en verde
   (autorizada), amarillo (revisar) o rojo (no usar). El reconocimiento facial corre en el navegador.
3. **Autorizaciones:** el listado, con el PDF firmado y el botón para revocar.

Dónde queda todo:

- **Google Sheets:** una fila por autorización (hoja *Autorizaciones*), las huellas faciales (hoja oculta *Caras*) y
  quién hizo qué (hoja *Bitácora*).
- **Google Drive:** la copia firmada en PDF y los soportes de representación de menores, en una carpeta por año.
- **Correo:** sale desde la cuenta que instala, con el PDF adjunto. Las respuestas llegan a info@maloka.org.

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
3. Compártela **solo** con quien administre el sistema. Tiene datos sensibles: documentos, menores de edad, firmas y
   huellas faciales. Nunca la compartas con «cualquier persona con el enlace». Para ver los PDF desde la aplicación, el
   equipo de comunicaciones necesita permiso de lector.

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
| `App.html` | **+ › HTML**, nombre `App` (sin `.html`) | Todo `App.html` |
| `appsscript.json` | **⚙ Configuración del proyecto › marca «Mostrar el archivo de manifiesto "appsscript.json"»** y vuelve al editor | Todo `appsscript.json` |

Borra lo que traiga cada archivo antes de pegar. `App.html` es largo (unos 115 KB): usa Ctrl + A y Ctrl + V.

> **¿Ya lo habías instalado antes?** Borra los archivos `Auditoria` y `CompartidoCliente` (⋮ › Eliminar). Ya no se usan.

## 4. Configura y prueba los permisos

1. En `Codigo.gs`, al comienzo, en `CONFIG`, cambia `PEGA_AQUI_EL_ID_DE_LA_CARPETA` por el ID del paso 1.
   Revisa también `RESPONDER_A` (a dónde responden las personas).
2. Guarda (💾 o Ctrl + S).
3. Arriba, en la lista de funciones, elige **`instalar`** y pulsa **▶ Ejecutar**.
4. Google pide permisos: **Revisar permisos › elige la cuenta › Permitir**. Pide acceso a la hoja, a Drive, a enviar
   correos y a ver el correo de quien abre la aplicación.
5. Abajo, en el **Registro de ejecución**, debe salir «Listo». En la hoja aparecen las pestañas *Autorizaciones* y
   *Bitácora* (*Caras* queda oculta).

## 5. Publica la aplicación (una sola vez)

**Implementar › Nueva implementación › ⚙ › Aplicación web**:

| Descripción | Ejecutar como | Quién tiene acceso |
|---|---|---|
| Autorizaciones de imagen | **Yo** | **Cualquier usuario de Maloka** (el dominio) |

Pulsa **Implementar** y copia la **URL que termina en `/exec`**. Esa es la aplicación: compártela con el equipo de
comunicaciones, guárdala en favoritos o ponla como enlace en la intranet. Si alguien de fuera de Maloka la abre, Google no
lo deja entrar.

> **¿Ya tenías implementaciones de antes (formulario público y auditoría)?** No crees una nueva: ve a **Implementar ›
> Gestionar implementaciones**, edita la que tiene acceso **Cualquier usuario de Maloka** (✏️ › Versión: **Nueva
> versión** › Implementar) y sigue usando su misma URL. La que tenía acceso **Cualquier usuario** (pública) ya no sirve:
> selecciónala y pulsa **Archivar**.

## 6. Prueba completa (5 minutos)

1. Abre la URL. Arriba a la derecha debe aparecer tu correo @maloka.org.
2. En **1 · Firmar autorización**, marca «Visitante», llena tus datos con **tu correo**, agrega tu foto, marca las
   casillas y firma.
3. Revisa:
   - la fila nueva en *Autorizaciones*, con tu correo en *Registrada por*, y en *Bitácora*;
   - el PDF en la carpeta del año, con el texto completo, las [X] y **tu firma visible**;
   - el correo en tu bandeja, con el resumen y el PDF adjunto (revisa también Spam).
4. En **2 · Buscar**, escribe tu cédula y comprueba que aparezca tu autorización. Luego carga una foto donde salgas y
   comprueba que aparezcas en verde.
5. En **3 · Autorizaciones**, pulsa **Revocar** en tu prueba: el estado cambia a «Revocada» en la aplicación y en la hoja,
   y te llega el correo de confirmación.

---

## Cuando cambie el código

Pega los archivos nuevos y luego **Implementar › Gestionar implementaciones › ✏️ › Versión: Nueva versión ›
Implementar**. Así la URL **no cambia**. Si en cambio haces «Nueva implementación», sale otra URL.

`Compartido.gs` y `App.html` se generan con `npm run apps-script` desde el repositorio: la aplicación es la misma página
de la demo (`src/components/autorizaciones/App.astro` y `src/lib/autorizaciones.js`) en modo «google», y el texto legal,
la copia en PDF y el correo salen de `src/lib/autorizacion-texto.js` y `src/lib/autorizacion-doc.js`.
**Si jurídica cambia el texto**, se cambia en `autorizacion-texto.js` (subiendo `VERSION`), se regenera y se vuelven a
pegar `Compartido.gs` y `App.html`.

## Qué guarda cada hoja

- **Autorizaciones:** una fila por autorización. *Registrada por* es la cuenta del equipo que la tomó. *Estado* se
  calcula solo (Vigente, Vencida a los 10 años o Revocada). *Registro firmado (JSON)* es exactamente lo que se firmó, e
  *Integridad SHA-256* es su huella digital: si alguien edita los datos firmados, la huella deja de coincidir. Para
  comprobar una fila: en el editor, ejecuta `verificarIntegridad('MLK-2026-00001')`.
- **Caras** (oculta): una fila por cara, con la huella facial (128 números) y una miniatura. Al revocar se borran.
- **Bitácora:** cada autorización firmada, cada búsqueda por foto (quién buscó y qué encontró) y cada revocatoria.

Quien pueda **editar** la hoja ve todo, incluidas las huellas faciales. Dale permiso de edición solo a quien administre
el sistema. El equipo de comunicaciones no necesita la hoja: usa la aplicación.

## Límites

- **Correos:** Google Workspace permite unos 1.500 al día por cuenta.
- **Adjuntos:** hasta 8 MB por autorización (soportes de menores). Se ajusta en `CONFIG.MAX_ADJUNTOS_MB`.
- **Cámara:** dentro de Google, el botón **«Tomar o subir foto»** abre la cámara del celular o tableta, o deja elegir
  una foto de la galería.
- **Reconocimiento facial:** la librería face-api.js (licencia MIT) y sus modelos se cargan desde jsDelivr, un CDN
  gratuito. La primera vez tarda unos segundos (unos 12 MB); después el navegador los guarda. Las fotos no salen del
  dispositivo: solo se guarda la huella facial de quien lo autoriza.

## Pendiente antes de usarlo

- **Jurídica:** validar la casilla de la huella facial para el buscador. No está en el *Texto unificado v1.1*.
