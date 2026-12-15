# Flujo comercial

Visitante → elige una necesidad o un canal → conversación → reunión → diagnóstico → propuesta.

## Dos caminos

**Directo.** WhatsApp, correo y dos teléfonos, sin formulario.

**Conversación guiada.** Tres pasos y una revisión:

1. Necesidad (obligatoria) y descripción libre.
2. Empresa, tipo de organización y situación (todo opcional).
3. Nombre, medio preferido, teléfono o correo, reunión opcional y autorización de datos.
4. Mensaje editable. Se envía por WhatsApp o correo, o se copia.

Las seis frases de «¿Qué necesita hoy su empresa?» abren la conversación con la necesidad ya marcada.

## Estados del envío

| Estado | Significado |
| --- | --- |
| Solicitud preparada | El texto está listo. Nadie lo ha recibido |
| WhatsApp o correo abierto | El visitante pulsó el botón |
| Mensaje pendiente de envío por usted | El sitio no puede saber si lo envió, y por eso no lo afirma |

## Reuniones

El visitante indica modalidad, fecha y franja como **preferencia**. Ningún texto confirma un horario. Para integrar Google Calendar u Outlook se necesita un servidor o una página de reservas contratada; el punto de entrada es el bloque `reunion` de `conversacion.js`.

## Configuración

Todo está en `config/sitio.js`. Para un mensaje de WhatsApp distinto por sección, agregue una clave en `mensajes` y úsela en el enlace: `data-wa="clave"`.

## Asistente con IA

**Evaluación:** para la primera versión, el formulario guiado basta. Ordena la necesidad, entrega un resumen al asesor y no tiene costo ni riesgo de respuestas equivocadas.

Cuando se justifique, el asistente llenaría los mismos campos de `Lion.mensajes.componer()`, de modo que el resumen y el envío no cambian. Reglas: se presenta como asistente virtual, no da conceptos contables, tributarios, jurídicos ni financieros, no cotiza, no promete resultados y siempre ofrece pasar a un asesor.

## Analítica

No hay ninguna herramienta activa. El sitio ya emite estos eventos:

| Evento | Cuándo | Datos |
| --- | --- | --- |
| `pagina_vista` | Al conectar un proveedor | — |
| `contacto_clic`, `reunion_clic` | Botones hacia contacto | `origen` |
| `whatsapp_clic`, `correo_clic`, `llamada_clic` | Canales directos | `origen` |
| `necesidad_elegida` | Frase pulsada | `necesidad` |
| `formulario_inicio`, `formulario_avance` | Recorrido | `paso` |
| `formulario_completo` | Llega a la revisión | `necesidad`, `medio`, `reunion` |
| `reunion_preparada` | Revisión con reunión | `modalidad` |
| `canal_abierto`, `mensaje_copiado` | Último paso | `canal` |
| `formulario_abandono` | Sale sin completar | `paso` |

`analitica.js` descarta cualquier dato fuera de una lista corta de códigos. Nombres, teléfonos, correos y mensajes no pasan.

**Intención no es contacto.** Todos estos eventos son intención. El contacto real se cuenta en el WhatsApp y el correo de la firma.

| Pregunta | Cómo medirla |
| --- | --- |
| Conversión | `canal_abierto` + canales directos, sobre visitas |
| Contacto real | Mensajes recibidos (registro interno), sobre intenciones |
| Fuente y campañas | Enlaces con `utm_source` y `utm_campaign`, leídos por la herramienta |
| Canal preferido | `medio` en `formulario_completo` |
| Necesidades frecuentes | `necesidad` |

**Herramienta sugerida:** Plausible o similar sin cookies. Es de pago y requiere aprobación. Google Analytics no cobra, pero usa cookies y exige aviso y consentimiento. Para conectar una: cree `assets/js/analitica-proveedor.js` con `Lion.analitica.conectar(function (evento, datos) { … })` y autorice su dominio en la Content-Security-Policy.
