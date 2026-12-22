# Pruebas

Corren en GitHub Actions (`.github/workflows/calidad.yml`) con cada Pull Request. Para correrlas en un equipo con Node 22:

```
cd tests
npm install
npx playwright install
npx playwright test
```

## Resultado de la fase 6, 15 de diciembre de 2026

**185 aprobadas, 0 fallidas, 5 omitidas**, en Chrome y Firefox de escritorio y en perfiles emulados de Pixel 7 (Chrome), iPhone 14 e iPad Mini (WebKit, el motor de Safari). Sin reintentos. Las omitidas son el recorrido con teclado en perfiles táctiles y el recorrido táctil en los de escritorio.

| Prueba obligatoria | Estado |
| --- | --- |
| 1 a 4. Apertura, menú, secciones y botones | Aprobada |
| 5 y 6. WhatsApp directo y mensajes | Aprobada: se verifica el enlace y su texto. No se envían mensajes reales |
| 7 a 10. Validación, edición, vacíos y caracteres especiales | Aprobada |
| 11 y 12. Correo y teléfono | Aprobada: se verifica el enlace, no la llamada |
| 13. Celulares | Aprobada en emulación; sin desbordes de 320 a 1920 px |
| 14 y 15. Teclado y movimiento reducido | Aprobada (teclado, en escritorio) |
| 16 y 17. Consola y enlaces internos | Aprobada |
| 18. Gestor | Aprobada: rechaza sin autorización, agrega la constancia y muestra solo datos sintéticos |
| 19. Dominio | Aprobada; `CNAME` sin cambios |
| 20. Secretos | Aprobada por patrones, más revisión del historial |
| 21. Sin JavaScript | Aprobada: contenido y contactos disponibles |
| 22. Regresiones | Aprobada: WhatsApp, autorización, copiar y editar siguen; los enlaces antiguos redirigen |
| Fase 6. Edición sin pérdidas | Aprobada: un texto editado se conserva si cambian las respuestas |
| Fase 6. Longitudes máximas | Aprobada: avisa y conserva el texto completo |
| Fase 6. Toques rápidos y repetidos | Aprobada: un doble toque avanza un solo paso |
| Fase 6. Archivos publicados | Aprobada: `docs/`, `tests/` y `tools/` no están en la carpeta publicable |
| Regla de los tres clics | Prueba automática: cada destino importante, a tres clics o menos desde la portada, en computador y celular |

## La falla intermitente del formulario

**Qué pasaba.** La página se movía entre presionar y soltar, y el clic caía en otro elemento. El registro de un iPhone emulado lo muestra: el dedo baja sobre la casilla de autorización con la página en 4058 px; 9 milisegundos después está en 4162 px, y el clic llega a la sección y no a la casilla.

| Causa | Evidencia antes | Corrección | Después |
| --- | --- | --- | --- |
| Desplazamiento suave definido en la hoja de estilos | El cambio de paso movía la página hasta 187 px y el enlace directo, hasta 4088 px. Seis fallas de formulario en 200 pruebas repetidas, en Firefox e iPhone, cuando solo se había retrasado | Se quitó de todo el sitio | 1 px o menos. Ninguna falla de formulario en 891 pruebas repetidas |
| La fuente de texto llegaba durante el toque | 30 px de movimiento y toque perdido en Chrome y Firefox de escritorio, siempre | `fuentes.js` las aplica juntas, sin dedo en pantalla y compensando la posición | 1 px o menos, toque recibido |
| Doble toque en «Continuar» | Podía saltarse un paso | Pausa de 350 ms tras cada cambio de paso | Avanza uno solo |

**Qué no está demostrado.** De las tres fallas históricas, dos coinciden con el primer mecanismo. La tercera (un clic en «Continuar» apenas abierta la página, en WebKit) ocurrió con el desplazamiento suave desactivado y no se reprodujo en 170 repeticiones. Hay una explicación probable: al abrir con `#conversacion`, WebKit puede devolver la página al ancla y deshacer el desplazamiento que hace la herramienta de pruebas. Se observó dos veces en otra prueba, con el botón fuera de la pantalla; esa prueba se corrigió. No se puede afirmar que fuera lo mismo.

Las pruebas se reparten en tres partes simultáneas y la estabilidad en tres (dos de Safari y una de Firefox): son las mismas, en menos tiempo.

**Cómo se vigila.** No hay reintentos. El trabajo `estabilidad` repite ocho veces estos recorridos en WebKit y Firefox en cada Pull Request. Si algo falla, quedan la traza, la captura y la secuencia de eventos, sin lo escrito por el visitante. Falta confirmarlo en equipos físicos: [protocolo](PROTOCOLO-CELULARES.md).


## Lighthouse (laboratorio, rango de las medianas en varias corridas)

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Sitio publicado, móvil | 85 a 98 | 96 | 96 | 100 | 1,6 a 3,2 s | 0,068 |
| Nueva versión, móvil | 94 a 100 | 100 | 100 | 100 | 1,4 a 2,5 s | 0,000 |
| Nueva versión, escritorio | 100 | 100 | 100 | 100 | 0,7 s | 0,028 a 0,034 |
| Gestor, nueva versión, móvil | 87 a 95 | 94 | 96 | 100 | 2,3 a 3,0 s | 0,071 |

El sitio publicado se midió por internet y la nueva versión en un servidor local con compresión, y los resultados cambian entre corridas, así que **no demuestran una mejora de velocidad**. Sí confirman que la nueva versión cumple los objetivos en laboratorio y mejora accesibilidad y estabilidad visual. Debe repetirse después de publicar. El INP solo se conoce con visitantes reales.

## No se pudo probar

- Equipos físicos (iPhone y Android).
- Que WhatsApp, el correo y la llamada se abran en un teléfono real y que el mensaje llegue.
- Lectores de pantalla con una persona. La revisión automática (axe) no encontró fallas, pero no los reemplaza.
- Métricas de visitantes reales.

## Revisión manual antes de publicar

Siga el [protocolo para celulares](PROTOCOLO-CELULARES.md). Después de publicar, comparta el enlace por WhatsApp y revise la imagen.
