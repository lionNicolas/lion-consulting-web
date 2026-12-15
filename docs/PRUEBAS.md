# Pruebas

Corren en GitHub Actions (`.github/workflows/calidad.yml`) con cada Pull Request. Para correrlas en un equipo con Node 22:

```
cd tests
npm install
npx playwright install
npx playwright test
```

## Resultado del 15 de diciembre de 2026

**92 aprobadas, 0 fallidas, 3 omitidas**, en Chrome y Firefox de escritorio y en perfiles emulados de Pixel 7 (Chrome), iPhone 14 e iPad Mini (WebKit, el motor de Safari). Las 3 omitidas son el recorrido con teclado en los perfiles de celular y tableta.

| Prueba obligatoria | Estado |
| --- | --- |
| 1 a 4. Apertura, menú, secciones y botones | Aprobada |
| 5 y 6. WhatsApp directo y mensajes | Aprobada: se verifica el enlace y su texto. No se envían mensajes reales |
| 7 a 10. Validación, edición, vacíos y caracteres especiales | Aprobada |
| 11 y 12. Correo y teléfono | Aprobada: se verifica el enlace, no la llamada |
| 13. Celulares | Aprobada en emulación; sin desbordes de 320 a 1920 px |
| 14 y 15. Teclado y movimiento reducido | Aprobada (teclado, en escritorio) |
| 16 y 17. Consola y enlaces internos | Aprobada |
| 18. Gestor | Aprobada; archivo idéntico al de `main` |
| 19. Dominio | Aprobada; `CNAME` sin cambios |
| 20. Secretos | Aprobada por patrones, más revisión del historial |
| 21. Sin JavaScript | Aprobada: contenido y contactos disponibles |
| 22. Regresiones | Aprobada: WhatsApp, autorización, copiar y editar siguen; los enlaces antiguos redirigen |

**Inestabilidad conocida, sin causa confirmada.** En tres corridas completas falló una sola prueba, distinta cada vez (una en Firefox, dos en WebKit), porque un clic automatizado en el formulario no tuvo efecto. Se quitó el desplazamiento suave en esas pruebas, pero la tercera falla ocurrió después. No se reprodujo en 680 intentos del mismo clic en WebKit y Firefox ni en 240 recorridos del formulario. Cada prueba se reintenta una vez en GitHub y, si pasa al segundo intento, el reporte la marca como *flaky*. Si se vuelve frecuente, debe investigarse. En la revisión manual conviene probar el formulario en un iPhone.

## Lighthouse (laboratorio, rango de las medianas en varias corridas)

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Sitio publicado, móvil | 85 a 98 | 96 | 96 | 100 | 1,6 a 3,2 s | 0,068 |
| Nueva versión, móvil | 98 a 100 | 100 | 100 | 100 | 1,4 a 2,5 s | 0,000 |
| Nueva versión, escritorio | 100 | 100 | 100 | 100 | 0,7 s | 0,028 |

El sitio publicado se midió por internet y la nueva versión en un servidor local con compresión, y los resultados cambian entre corridas, así que **no demuestran una mejora de velocidad**. Sí confirman que la nueva versión cumple los objetivos en laboratorio y mejora accesibilidad y estabilidad visual. Debe repetirse después de publicar. El INP solo se conoce con visitantes reales.

## No se pudo probar

- Equipos físicos (iPhone y Android).
- Que WhatsApp, el correo y la llamada se abran en un teléfono real y que el mensaje llegue.
- Lectores de pantalla con una persona. La revisión automática (axe) no encontró fallas, pero no los reemplaza.
- Métricas de visitantes reales.

## Revisión manual antes de publicar

1. Desde un celular, toque WhatsApp, correo y los dos teléfonos.
2. Complete la conversación, envíela y confirme que llega al 320 853 1175.
3. Después de publicar, comparta el enlace por WhatsApp y revise la imagen.
