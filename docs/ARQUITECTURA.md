# Arquitectura y decisiones

## Cómo funciona

`index.html` contiene todo el texto y funciona sin JavaScript. Los scripts se cargan con `defer`, en este orden, y comparten el objeto `window.Lion`:

1. `config/sitio.js`: datos comerciales. `config/asistente.js`: preguntas y respuestas del asistente.
2. `analitica.js`: reparte eventos a los proveedores conectados (hoy ninguno).
3. `mensajes.js`: valida, limpia y redacta. No toca la página.
4. `navegacion.js`: cabecera, menú, barra móvil y contactos desde la configuración.
5. `movimiento.js`: revelado y luz que sigue el cursor. `hebras.js`: líneas de «Nuestro enfoque».
6. `conversacion.js`: formulario de tres pasos, revisión y envío.
7. `asistente.js`: preguntas frecuentes.

## Decisiones

| Decisión | Motivo |
| --- | --- |
| Sitio estático, sin framework | Una página con un formulario no lo necesita. Cero costo, sin compilación y compatible con GitHub Pages |
| Scripts clásicos y no módulos ES | El sitio se puede revisar abriendo `index.html` con doble clic; los módulos no cargan desde `file://` |
| Sin carpeta `components/` | Sin compilación, los componentes serían fragmentos cargados por JavaScript, peor para buscadores y velocidad |
| Grabado en SVG girado con CSS | Pesa menos de 10 KB y lo mueve la tarjeta gráfica. No hace falta WebGL |
| Gestor fuera del menú, enlazado en el pie | Es la página de un producto, no un acceso de clientes |
| Sin «Acceso a clientes» | No existe todavía un portal que lo justifique |
| Asistente con respuestas preparadas, sin IA | Funciona sin servidor ni costo, no envía lo que se escribe y solo dice lo que la firma confirmó. Uno con IA exige servidor (abajo) |
| Pruebas en GitHub Actions | Gratis en repositorios públicos; no exige instalar nada en el equipo |
| Fuentes alojadas en `assets/fonts/` | Mismas letras de antes (Bricolage Grotesque y Hanken Grotesk, licencia SIL OFL 1.1), solo alfabeto latino. Los visitantes no se conectan a Google |

## Seguridad

- **Content-Security-Policy** en la página: solo scripts propios, sin conexiones a terceros desde JavaScript (`connect-src` limitado al propio sitio) y sin envío de formularios.
- Los textos del visitante se insertan con `value` o `textContent`, nunca con `innerHTML`, y se codifican en los enlaces.
- Las respuestas no se guardan en el navegador, no pasan por servidores de la firma y no llegan a la analítica. Salen solo cuando el visitante envía el mensaje desde su WhatsApp o correo.
- El repositorio es público y Pages sirve todos sus archivos, incluidos `docs/` y `tests/`. `robots.txt` pide no indexarlos, pero no los protege.
- Una ruta que no está en el menú tampoco está protegida.

## Lo que necesitará servidor

Portal de clientes, gestión documental, CRM y asistente con IA no pueden vivir en GitHub Pages. Arquitectura sugerida para cuando se aprueben:

- **Portal:** subdominio aparte (por ejemplo `portal.lionconsulting.com.co`) con autenticación administrada y segundo factor, base de datos con permisos por cliente, archivos cifrados y registro de accesos.
- **Recepción de solicitudes:** una función en servidor que valide, limite abusos y entregue a correo o CRM. Se conecta en `conversacion.js`, en lugar de `alEnviar`, y exige ampliar `connect-src` en la política de seguridad. Solo con ella se podrá confirmar una recepción.
- **Asistente con IA:** la clave del proveedor vive en el servidor, nunca en JavaScript. Ver [Flujo comercial](FLUJO-COMERCIAL.md).
- **Inglés:** carpeta `en/` con su propio `index.html`, etiquetas `hreflang` y los textos de `config/` por idioma.
