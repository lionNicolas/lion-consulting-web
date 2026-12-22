# Diagnóstico inicial (fase 0)

> Describe el sitio **antes** del rediseño. Lo resuelto después se indica en «Datos de ejemplo» y en [AVANCE.md](AVANCE.md).

Estado revisado: `main` en `49f0d61`, 15 de diciembre de 2026. Es la referencia para comparar o revertir.

## Qué había

- Dos páginas autónomas (`index.html` y `gestor/index.html`), sin dependencias ni pruebas.
- Cuatro commits. Sin ramas ni Pull Requests.
- Publicación con GitHub Pages desde `main`, dominio activo y HTTPS obligatorio.
- `gestor/index.html` es la **página de venta** del Gestor de Facturas, con un formulario de demo por WhatsApp. No es la aplicación: no procesa facturas ni tiene acceso de usuarios.

## Hallazgos comerciales

- La página era un catálogo: cuatro servicios y unos veinte subservicios desplegables antes de llegar al contacto.
- Ofrecía «cotización» antes de conocer la empresa.
- Teléfonos y correo eran texto sin enlace: en el celular no se podía tocar para llamar.
- Sin WhatsApp directo: había que llenar el formulario primero.
- En celulares el menú desaparecía sin alternativa.

## Hallazgos técnicos

- Sin URL canónica, Open Graph, favicon, `robots.txt`, `sitemap.xml` ni datos estructurados.
- Estilos, textos y lógica en un solo archivo; el número de WhatsApp repetido en dos páginas.
- Sin política de seguridad de contenido.

## Seguridad y datos

- **Sin credenciales expuestas** en los archivos ni en el historial de Git.
- Las facturas, NIT y empresas del Gestor están rotulados como datos de ejemplo. La firma confirmó que eran ficticios.
- El número de WhatsApp comercial y los teléfonos de dos personas son públicos por decisión previa del sitio.

## Datos de ejemplo del Gestor y su historial

La firma confirmó el 15 de diciembre de 2026 que las empresas, los NIT y las facturas de ejemplo eran ficticios. En la fase 6 se reemplazaron todos por «Proveedor Demo», `DEMO-001` y `000.000.000-0`.

Los anteriores siguen en el historial público desde el commit `15457cb`. Como eran ficticios, no hace falta limpiarlo.

## Riesgos abiertos

| Riesgo | Responsable |
| --- | --- |
| No hay política de tratamiento de datos publicada, aunque los formularios citan la Ley 1581 de 2012 | Lion Consulting, con revisión jurídica |
| El formulario del Gestor pedía nombre y celular **sin** casilla de autorización | Resuelto en la fase 6 |
| El Gestor afirma que la clave del correo «nunca llega a nuestros servidores». Debe poder sustentarse | Lion Consulting |
| Las fuentes se cargan desde Google, que recibe la dirección IP del visitante | Corregido el 22-12-2026: se alojan en el sitio |

Las mediciones de antes y después están en [PRUEBAS.md](PRUEBAS.md).
