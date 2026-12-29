# Paso de pruebas.maloka.org a maloka.org

Pendientes para el día del traslado. **No hacer nada de esto antes.**

## 1. Cambiar `pruebas.maloka.org` por el dominio real

Conteo del 29 de diciembre de 2026 (textos, enlaces e imágenes; hay que repetirlo el día del traslado):

| Dónde | Menciones | En cuántos |
|---|---|---|
| Páginas | 426 | 50 |
| Noticias | 665 | 141 |
| Plantillas de Elementor (encabezado, pie, etc.) | 59 | 10 |
| Eventos | 0 | 0 |

- Hacer copia de seguridad completa antes.
- Usar una herramienta que respete los datos de WordPress y Elementor (la de «Reemplazar URL» de Elementor, WP-CLI `search-replace` o la del plugin de migración). No reemplazar a mano en la base de datos.
- Incluir la forma escapada que usa Elementor: `https:\/\/pruebas.maloka.org`.
- Definir antes si el dominio final lleva `www` o no, y usar siempre el mismo.
- Revisar también los ajustes de WordPress (dirección del sitio), los menús y los campos de ACF.
- Al terminar: regenerar el CSS de Elementor, vaciar la caché y volver a buscar `pruebas.maloka.org` hasta que dé cero.

Noticias donde el público **lee** «pruebas.maloka.org» en el texto: «Menjurjes y pociones» y «5eninnovación: soluciones urbanas».

## 2. Direcciones que cambian

- Las noticias del sitio actual están en `/noticias/nombre/` y en pruebas en `/año/mes/día/nombre/`. Igualar la estructura o crear redirecciones, para no romper Google ni los enlaces compartidos.
- Las páginas viejas (por ejemplo `/programas-proyectos/...` y `/horarios-y-tarifas`) necesitan redirección a su página nueva.

## 3. Enlaces que aún van al sitio actual

Dejarán de funcionar si la página no existe en el sitio nuevo:

- Pie de página: Contacto, Contratación, ESAL y Tratamiento de datos.
- Noticias: Trivia de la semana.
- Ven en grupo: Requisitos, términos y condiciones.
- Recursos educativos: «Conoce el proyecto» (Del museo al aula y Maloka Airbus).

## 4. Contenido por validar

- Mapa del Inicio: lista real de departamentos y número 18; quitar el aviso «por validar».
