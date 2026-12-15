# Avance y pendientes

Léase primero al retomar el proyecto.

## Estado al 15 de diciembre de 2026

Rama `feature/lion-commercial-redesign`, [Pull Request 1](https://github.com/lionNicolas/lion-consulting-web/pull/1). **Sin fusionar ni publicar.** Fases 0 a 5 ejecutadas.

## Decisiones que necesita tomar la firma

1. Aprobar y fusionar el Pull Request.
2. Entregar la política de tratamiento de datos aprobada (se activa en `config/sitio.js`).
3. Autorizar la casilla de datos en el formulario del Gestor, hoy ausente.
4. Elegir si se mide el sitio y con qué herramienta.
5. Confirmar que los datos de ejemplo del Gestor son ficticios.

## Limitaciones conocidas

- El sitio no sabe si un mensaje se envió ni si se recibió.
- No consulta disponibilidad ni confirma reuniones.
- Las fuentes dependen de Google Fonts. Alojarlas en `assets/fonts/` mejora la privacidad.
- Una prueba del formulario falla de forma esporádica sin causa confirmada. Ver [Pruebas](PRUEBAS.md).
- Los contactos se repiten en `index.html` para funcionar sin JavaScript. Una prueba avisa si los enlaces visibles difieren de la configuración, pero no revisa los datos estructurados.

## Hoja de ruta

| Etapa | Contenido | Requiere |
| --- | --- | --- |
| Siguiente | Política de datos, fuentes propias, analítica sin cookies | Aprobaciones |
| Después | Recepción de solicitudes en servidor y agenda real | Servicio externo |
| Más adelante | Asistente comercial, versión en inglés, CRM | Presupuesto y contenido |
| Futuro | Portal de clientes y gestión documental | Proyecto aparte, ver [Arquitectura](ARQUITECTURA.md) |

## Registro

- **2026-12-15.** Diagnóstico, rediseño, conversación guiada, SEO, pruebas y documentación.
