# Avance y pendientes

Léase primero al retomar el proyecto.

## Estado al 22 de diciembre de 2026

**Publicado** en lionconsulting.com.co desde `main` ([Pull Request 1](https://github.com/lionNicolas/lion-consulting-web/pull/1)). Fases 0 a 6 ejecutadas.

## Pendientes de la firma

1. **Celulares:** completar el [protocolo](PROTOCOLO-CELULARES.md) en un iPhone y un Android.
2. **Política de datos y términos de uso:** completar y aprobar ambos borradores con un abogado. Se entregaron en Word a la firma y no están en este repositorio. Incluyen la lista de puntos por validar: NIT y dirección, registro de la marca (símbolo ®), afirmaciones del sitio y publicidad según la Ley 43 de 1990.
3. **Publicación:** autorizar la [propuesta](DESPLIEGUE.md) para publicar solo lo necesario. Requiere una cuenta administradora.

## Otras decisiones

- Confirmar que la afirmación del Gestor sobre la clave del correo («nunca llega a nuestros servidores») es exacta.
- Elegir si se mide el sitio y con qué herramienta.

## Limitaciones conocidas

- El sitio no sabe si un mensaje se envió ni si se recibió.
- No consulta disponibilidad ni confirma reuniones.
- La constancia de autorización tiene límites como prueba. Ver [Flujo comercial](FLUJO-COMERCIAL.md).
- Una de las tres fallas históricas del formulario no tiene causa demostrada. Ver [Pruebas](PRUEBAS.md).
- Los contactos se repiten en `index.html` para funcionar sin JavaScript. Una prueba avisa si los enlaces visibles difieren de la configuración, pero no revisa los datos estructurados.

## Hoja de ruta

| Etapa | Contenido | Requiere |
| --- | --- | --- |
| Siguiente | Política de datos, términos de uso, analítica sin cookies | Aprobaciones |
| Después | Recepción de solicitudes en servidor y agenda real | Servicio externo |
| Más adelante | Asistente comercial, versión en inglés, CRM | Presupuesto y contenido |
| Futuro | Portal de clientes y gestión documental | Proyecto aparte, ver [Arquitectura](ARQUITECTURA.md) |

## Registro

- **2026-12-15.** Diagnóstico, rediseño, conversación guiada, SEO, pruebas y documentación.
- **2026-12-15, fase 6.** Causa de los toques perdidos corregida y sin reintentos, autorización y datos sintéticos en el Gestor, constancia de autorización, edición sin pérdidas, carpeta publicable, borrador de política y protocolo de celulares.
- **2026-12-17.** El WhatsApp comercial del sitio y del Gestor pasa a 310 457 5442. Los teléfonos para llamadas no cambian.
- **2026-12-21.** Transformación digital dentro de «Nuestro enfoque»: Gestor de Facturas, inteligencia artificial con criterio profesional y atención digital. Prueba de la regla de los tres clics. Frase del Gestor en «¿Qué necesita hoy su empresa?».
- **2026-12-22.** Revisión contra una lista de 20 riesgos legales de sitios web. Fuentes alojadas en `assets/fonts/` (licencia SIL OFL 1.1): el sitio ya no hace solicitudes a Google. En el Gestor, contraste corregido en las notas de demostración y en la frase animada, y títulos de sección para lectores de pantalla. Borrador de términos de uso entregado en Word. Ícono para Google: `favicon.ico` en la raíz (48, 32 y 16 px) e ícono de 192 px; el Gestor también los enlaza. El sitio publicado no tenía ningún ícono.
- **2026-12-22, tarde.** La conversación guiada ya no pide el nombre. El estilo vidrio (glassmorphism), con luces solo en los colores de Lion, pasa a ser el diseño principal (`assets/css/vidrio.css`). La firma aprobó publicar el rediseño completo.
- **2026-12-22, noche.** Vidrio más transparente y sin acabado mate: paneles sin desenfoque, con reflejos, y el grabado de Lion detrás.
- **2026-12-22, noche.** Asistente de preguntas frecuentes, animaciones renovadas y enlace a Global Business Work en el pie. Publicado con el Pull Request 5. Pendiente: que la firma revise las respuestas de `config/asistente.js` (nómina y creación de empresas vienen del sitio anterior).
- **2026-12-22, noche.** El Gestor de Facturas pasa al estilo vidrio, sin cambios en su funcionamiento.
- **2026-12-22, noche.** Publicado el Gestor con vidrio (Pull Request 6). La firma lo probó en celular y reportó que se trababa: versión liviana para celulares y tabletas.
- **2026-12-22, noche.** Remodelación en negro, blanco y dorado e interacción en ambas páginas (rama `feature/remodelacion`, sin publicar). Pendiente: que la firma valide las cuentas y la retención del ejemplo del Gestor.
- **2026-12-22, noche.** Colores invertidos (base blanca, piezas negras) y revelado con `clip-path` en ambas páginas (rama `feature/colores-invertidos`, sin publicar).
- **2026-12-22, noche.** Los datos de ejemplo del Gestor dejan de decir «Demo»; la página sigue aclarando que son ficticios. «Demo» queda solo para pedir la reunión.
