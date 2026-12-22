# Flujo comercial

Visitante → elige una necesidad o un canal → conversación → reunión → diagnóstico → propuesta.

**Regla de los tres clics.** Todo destino importante (secciones, incluida la transformación digital dentro de «Nuestro enfoque», WhatsApp, correo, teléfonos, conversación guiada, Gestor y su demo) está a tres clics o menos desde la portada. Abrir el menú del celular cuenta como un clic; desplazarse no cuenta. La prueba `tests/clics.spec.js` lo verifica en cada cambio.

## Dos caminos

**Directo.** WhatsApp, correo y dos teléfonos, sin formulario.

**Conversación guiada.** Tres pasos y una revisión:

1. Necesidad (obligatoria) y descripción libre.
2. Empresa, tipo de organización y situación (todo opcional).
3. Medio preferido, teléfono o correo, reunión opcional y autorización de datos. No se pide el nombre: el mensaje saluda con el nombre de la empresa, si lo escribió.
4. Mensaje editable. Se envía por WhatsApp o correo, o se copia. Si el visitante edita el texto y luego cambia sus respuestas, se conserva su versión y se le ofrece la nueva.

Seis frases de «¿Qué necesita hoy su empresa?» abren la conversación con la necesidad ya marcada. una séptima, que nombra el Gestor de Facturas subrayado en dorado, lleva a la página del Gestor de Facturas.

### Asistente de preguntas frecuentes

El botón flotante abre un chat con respuestas preparadas en `config/asistente.js`. Reconoce palabras clave, no usa inteligencia artificial y **no envía ni guarda lo que se escribe**. Si no tiene respuesta lo dice, y ofrece llevar la pregunta a WhatsApp; ahí sí sale, cuando el visitante la envía. No da conceptos sobre casos particulares.

Para cambiar una respuesta edite ese archivo; el encabezado explica cada campo. La firma debe revisar los textos, en especial el de la obligación de tener revisor fiscal.

## Estados del envío

| Estado | Significado |
| --- | --- |
| Solicitud preparada | El texto está listo. Nadie lo ha recibido |
| WhatsApp o correo abierto | El visitante pulsó el botón |
| Mensaje pendiente de envío por usted | El sitio no puede saber si lo envió, y por eso no lo afirma |

## Autorización de datos

El formulario y el Gestor exigen una casilla, desmarcada al inicio. El mensaje termina con una constancia: versión del texto aceptado, fecha y hora de Colombia. Al cambiar el texto de una casilla, cambie su versión en `config/sitio.js` (`autorizacion`) o en `gestor/index.html` (`AUTORIZACION_VERSION`), y conserve el texto anterior.

**Límites como prueba:**

- La hora sale del equipo del visitante y el mensaje puede editarse antes de enviarlo.
- Solo existe si el visitante envía el mensaje. El sitio no guarda copia.
- Quien escribe directo por WhatsApp, correo o teléfono no pasa por la casilla.

**Recomendación:** conserve el mensaje recibido y, en la primera respuesta, pida confirmar la autorización por el mismo canal. El alcance probatorio debe validarlo un abogado.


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
| `asistente_abierto`, `asistente_sin_respuesta` | Uso del asistente. Nunca incluye lo escrito | |
| `asistente_tema` | Tema respondido | `tema` (código) |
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
