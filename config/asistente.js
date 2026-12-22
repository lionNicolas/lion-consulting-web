/* Preguntas y respuestas del asistente. Para cambiar lo que responde, edite solo este archivo.
   Todo lo que se escriba aquí es público. Publique únicamente información confirmada por la firma.

   Cada tema tiene:
   - id: código corto, en minúsculas y con guion bajo.
   - pregunta: texto del botón y de la pregunta que se muestra.
   - claves: palabras que lo activan, sin tildes. Una palabra de cinco letras o más cubre las que
     empiezan igual ("tribut" cubre tributo y tributaria); las más cortas deben coincidir completas.
     Una frase ("flujo de caja") o una combinación ("revisor+oblig") pesa más que una palabra suelta.
   - general (opcional): solo responde si ningún otro tema coincide.
   - respuesta: uno o varios párrafos. {whatsapp}, {correo} y {telefonos} se toman de config/sitio.js.
   - enlaces (opcional): { texto, href } o una acción: "reunion", "conversacion" o "whatsapp".
   - sigue (opcional): temas que se ofrecen después. */
window.Lion.asistente = {
  saludo: "Hola. Soy el asistente automático de Lion Consulting y respondo preguntas frecuentes sobre la firma. ¿Qué le gustaría saber?",
  inicio: ["servicios", "costo", "reunion", "gestor", "contacto"],
  sinRespuesta: "No tengo una respuesta confirmada para eso, y prefiero no adivinar. Un asesor de la firma puede ayudarle.",
  variosTemas: "Puedo contarle sobre estos temas. ¿Cuál le interesa?",
  sinDatos: "Un consejo: aquí no hace falta que escriba teléfonos, correos ni documentos.",

  temas: [
    {
      id: "servicios", general: true, pregunta: "¿Qué servicios ofrecen?",
      claves: ["servicio", "ofrec", "hacen", "dedican", "portafolio", "asesoria", "consultoria", "ayudar"],
      respuesta: ["Acompañamos a empresas en cuatro frentes: asesoría financiera y contable, asesoría tributaria, revisoría fiscal y auditoría externa, y nómina y recursos humanos.", "¿Sobre cuál quiere saber más?"],
      sigue: ["financiera", "tributaria", "revisoria", "nomina"]
    },
    {
      id: "financiera", pregunta: "Asesoría financiera y contable",
      claves: ["financ", "contab", "contador", "presupuest", "flujo de caja", "estados financieros", "indicador", "tesoreria", "cobranza", "cartera", "niif", "balance"],
      respuesta: ["Incluye el análisis de estados financieros, presupuestos, indicadores, flujo de caja, tesorería y el trabajo de contador público.", "El alcance se define según lo que necesite su empresa."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["costo", "tributaria"]
    },
    {
      id: "tributaria", pregunta: "Asesoría tributaria",
      claves: ["tribut", "impuesto", "renta", "iva", "ica", "retefuente", "retencion", "dian", "declaracion", "declarar", "regimen simple", "exogena", "rut", "planeacion", "fiscal"],
      respuesta: ["Acompañamos la planeación tributaria, el diagnóstico de riesgos, las declaraciones de impuestos nacionales, distritales y municipales, y los temas de tributación internacional.", "Cada caso se valida frente a la norma vigente y la doctrina de la DIAN, por eso aquí no doy conceptos tributarios."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["costo", "reunion"]
    },
    {
      id: "revisoria", pregunta: "Revisoría fiscal y auditoría",
      claves: ["revisor", "revisoria", "revisoria fiscal", "revisor fiscal", "auditor", "auditar", "dictamen", "control interno", "auditoria externa"],
      respuesta: ["Prestamos revisoría fiscal, con supervisión financiera y contable, control de cumplimiento legal, informes y dictámenes; y auditoría externa a la contabilidad, los impuestos, la nómina y el control interno.", "El alcance se define para cada cliente, conforme a la normativa aplicable."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["obligado_revisor", "costo"]
    },
    {
      id: "obligado_revisor", pregunta: "¿Mi empresa debe tener revisor fiscal?",
      claves: ["revisor+oblig", "revisor+debo", "revisor+debe", "revisor+necesit", "revisor+tener", "revisoria+oblig"],
      respuesta: ["Por regla general, deben tenerlo las sociedades anónimas, las comanditas por acciones y las sucursales de compañías extranjeras (artículo 203 del Código de Comercio), y toda sociedad comercial, incluidas las SAS, que al 31 de diciembre del año anterior tengan activos brutos de 5.000 salarios mínimos o más, o ingresos brutos de 3.000 salarios mínimos o más (Ley 43 de 1990, artículo 13).", "Hay más casos y excepciones. Es información general: un asesor debe confirmarlo para su empresa."],
      enlaces: [{ texto: "Preguntarle a un asesor", accion: "whatsapp" }], sigue: ["revisoria", "costo"]
    },
    {
      id: "nomina", pregunta: "Nómina y recursos humanos",
      claves: ["nomina", "recursos humanos", "talento", "emplead", "trabajador", "seguridad social", "parafiscal", "liquidacion", "contratacion", "laboral"],
      respuesta: ["Apoyamos la liquidación de nómina, las afiliaciones y aportes a seguridad social, los contratos y la gestión del talento humano."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["costo", "servicios"]
    },
    {
      id: "crear_empresa", pregunta: "¿Ayudan a crear una empresa?",
      claves: ["crear+empresa", "constitu+empresa", "constituir", "constitucion", "camara de comercio", "emprend", "abrir+empresa", "montar+empresa", "registrar+empresa", "crear+sas"],
      respuesta: ["Sí. Acompañamos la constitución: estatutos, Cámara de Comercio, RUT y RIT, solicitud de facturación e inscripción de libros."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["costo", "tributaria"]
    },
    {
      id: "clientes", pregunta: "¿Con qué empresas trabajan?",
      claves: ["tipo de empresa", "tipos de empresa", "que empresas", "pequena", "pyme", "persona natural", "fundacion", "sin animo", "propiedad horizontal", "conjunto residencial", "edificio", "extranjera", "sucursal", "sector", "clientes"],
      respuesta: ["Atendemos sociedades comerciales, personas naturales con negocio, entidades sin ánimo de lucro, propiedad horizontal, empresas extranjeras o sucursales, y emprendimientos por constituir."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["servicios", "costo"]
    },
    {
      id: "costo", pregunta: "¿Cuánto cuesta?",
      claves: ["cuesta", "cuestan", "costo", "costos", "precio", "tarifa", "valor", "cobra", "cobran", "cotiza", "honorario", "cuanto vale", "planes", "paquete", "barato", "caro"],
      respuesta: ["No publicamos tarifas ni paquetes, porque cada empresa es distinta. Primero entendemos su caso y después le enviamos una propuesta con un alcance definido."],
      enlaces: [{ texto: "Pedir una propuesta", accion: "conversacion" }], sigue: ["proceso", "reunion"]
    },
    {
      id: "proceso", pregunta: "¿Cómo trabajan?",
      claves: ["proceso", "como trabajan", "pasos", "metodolog", "como funciona", "como empiezo", "empezar", "enfoque"],
      respuesta: ["En cuatro pasos: conversación, diagnóstico, propuesta y acompañamiento. Primero entendemos; después proponemos."],
      enlaces: [{ texto: "Ver nuestro enfoque", href: "#enfoque" }], sigue: ["costo", "reunion"]
    },
    {
      id: "reunion", pregunta: "¿Cómo pido una reunión?",
      claves: ["reunion", "cita", "agend", "reunir", "videollamada", "virtual", "presencial", "visita"],
      respuesta: ["Puede ser virtual o presencial. Indique la fecha y la franja que prefiere; la reunión queda en firme cuando un asesor le confirme el horario."],
      enlaces: [{ texto: "Solicitar una reunión", accion: "reunion" }], sigue: ["ubicacion", "contacto"]
    },
    {
      id: "contacto", pregunta: "Quiero hablar con una persona",
      claves: ["contact", "telefono", "llamar", "whatsapp", "correo", "email", "un asesor", "asesores", "humano", "numero", "celular", "hablar+persona", "hablar+alguien", "hablar con", "escribir"],
      respuesta: ["Con gusto. Escriba por WhatsApp al {whatsapp} o al correo {correo}. También puede llamar a {telefonos}."],
      enlaces: [{ texto: "Abrir WhatsApp", accion: "whatsapp" }, { texto: "Ver todos los contactos", href: "#contacto" }], sigue: ["horario", "reunion"]
    },
    {
      id: "ubicacion", pregunta: "¿Dónde están?",
      claves: ["donde", "ubica", "direccion", "oficina", "bogota", "ciudad", "sede", "queda", "medellin", "cali", "otras ciudades"],
      respuesta: ["Estamos en Bogotá, Colombia, y también atendemos de forma virtual. Si necesita la dirección para una reunión presencial, un asesor se la confirma."],
      enlaces: [{ texto: "Preguntar por WhatsApp", accion: "whatsapp" }], sigue: ["reunion", "contacto"]
    },
    {
      id: "horario", pregunta: "¿Cuál es el horario?",
      claves: ["horario", "hora", "horas", "abren", "cierran", "sabado", "domingo", "festivo", "atienden hoy"],
      respuesta: ["No tengo un horario confirmado para darle. Puede escribir por WhatsApp en cualquier momento y un asesor le responderá cuando esté disponible."],
      enlaces: [{ texto: "Escribir por WhatsApp", accion: "whatsapp" }], sigue: ["contacto", "reunion"]
    },
    {
      id: "gestor", pregunta: "¿Qué es el Gestor de Facturas?",
      claves: ["gestor", "factura", "sap", "software", "programa", "xml", "automatiz", "digitar", "proveedor", "gestor de facturas", "world office", "sap business one"],
      respuesta: ["Es nuestra herramienta para las facturas de proveedores: lee las facturas electrónicas que llegan al correo y deja el registro contable listo para World Office o SAP Business One.", "Puede pedir una demo en línea de 30 minutos. La cotización depende del número de empresas."],
      enlaces: [{ texto: "Conocer el Gestor", href: "gestor/index.html" }, { texto: "Pedir una demo", href: "gestor/index.html#demo" }], sigue: ["contacto", "servicios"]
    },
    {
      id: "ia", pregunta: "¿Usan inteligencia artificial?",
      claves: ["inteligencia artificial", "ia", "robot", "bot", "chatgpt", "eres una persona", "es una persona", "eres un robot", "tecnolog"],
      respuesta: ["La firma usa inteligencia artificial como apoyo en el análisis. Cada recomendación la revisa y respalda un profesional.", "Yo soy más sencillo: un asistente automático con respuestas preparadas por la firma. No soy una persona."],
      sigue: ["contacto", "gestor"]
    },
    {
      id: "datos", pregunta: "¿Qué pasa con mis datos?",
      claves: ["datos", "privacidad", "confidencial", "segur", "habeas data", "informacion personal", "guardan", "proteccion de datos"],
      respuesta: ["Este chat funciona dentro de su navegador: lo que escribe no se envía ni se guarda, y se borra al cerrar la página.", "Si llena el formulario, nada sale hasta que usted lo envíe por WhatsApp o correo. Para conocer, actualizar o suprimir sus datos, escriba a {correo}."],
      sigue: ["contacto", "servicios"]
    },
    {
      id: "consulta_tecnica", pregunta: "Tengo una consulta sobre mi caso",
      claves: ["debo+pagar", "pagar+impuesto", "pagar+renta", "pagar+iva", "cuando+vence", "cuando+declar", "vencimiento", "plazo", "sancion", "multa", "requerimiento", "me llego", "embargo", "calendario tributario", "fecha limite", "deuda", "extemporane", "mi caso"],
      respuesta: ["Eso depende de su caso y de la norma vigente, y una respuesta automática podría equivocarse. Lo indicado es que lo revise un profesional.", "Si tiene un plazo cerca o recibió una comunicación de la DIAN, escriba hoy mismo."],
      enlaces: [{ texto: "Escribir a un asesor", accion: "whatsapp" }], sigue: ["contacto", "tributaria"]
    }
  ],

  // Cortesías: no son temas y no se ofrecen como botón
  cortesias: [
    { claves: ["hola", "buenos dias", "buenas tardes", "buenas noches", "buenas", "saludos"], respuesta: "Hola. ¿En qué le puedo ayudar?" },
    { claves: ["gracias", "muy amable", "listo", "perfecto"], respuesta: "Con gusto. Si le surge otra pregunta, aquí estoy." },
    { claves: ["adios", "chao", "hasta luego"], respuesta: "Hasta pronto. Gracias por su visita." }
  ]
};
