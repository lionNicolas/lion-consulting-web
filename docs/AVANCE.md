# Avance y pendientes

Léase primero al retomar el proyecto.

## Estado al 15 de diciembre de 2026

Rama `feature/lion-commercial-redesign`, [Pull Request 1](https://github.com/lionNicolas/lion-consulting-web/pull/1). **Sin fusionar ni publicar.** Fases 0 a 6 ejecutadas.

## Antes de publicar

1. **Celulares:** completar el [protocolo](PROTOCOLO-CELULARES.md) en un iPhone y un Android.
2. **Política de datos:** completar y aprobar el borrador con un abogado. Se entregó en Word a la firma y no está en este repositorio.
3. **Publicación:** autorizar la [propuesta](DESPLIEGUE.md) para publicar solo lo necesario. Requiere una cuenta administradora.
4. **Aprobar y fusionar** el Pull Request.

## Otras decisiones

- Confirmar que la afirmación del Gestor sobre la clave del correo («nunca llega a nuestros servidores») es exacta.
- Elegir si se mide el sitio y con qué herramienta.

## Limitaciones conocidas

- El sitio no sabe si un mensaje se envió ni si se recibió.
- No consulta disponibilidad ni confirma reuniones.
- Las fuentes dependen de Google Fonts. Alojarlas en `assets/fonts/` mejora la privacidad.
- La constancia de autorización tiene límites como prueba. Ver [Flujo comercial](FLUJO-COMERCIAL.md).
- Una de las tres fallas históricas del formulario no tiene causa demostrada. Ver [Pruebas](PRUEBAS.md).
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
- **2026-12-15, fase 6.** Causa de los toques perdidos corregida y sin reintentos, autorización y datos sintéticos en el Gestor, constancia de autorización, edición sin pérdidas, carpeta publicable, borrador de política y protocolo de celulares.
- **2026-12-17.** El WhatsApp comercial del sitio y del Gestor pasa a 310 457 5442. Los teléfonos para llamadas no cambian.
- **2026-12-21.** Transformación digital dentro de «Nuestro enfoque»: Gestor de Facturas, inteligencia artificial con criterio profesional y atención digital. Prueba de la regla de los tres clics. Frase del Gestor en «¿Qué necesita hoy su empresa?».
