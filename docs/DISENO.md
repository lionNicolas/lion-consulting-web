# Sistema de diseño

## Idea

El motivo gráfico es el **guilloché**: el tejido de líneas finas con el que se graban los títulos valores y el papel de seguridad. Habla de precisión y respaldo en el lenguaje del mundo financiero. En la portada rodea el escudo oficial, que no se modifica. En «Nuestro enfoque», las mismas líneas empiezan enredadas y terminan paralelas: lo que hace la firma con la información de una empresa.

Los dibujos se generan con `tools/generar-trazos.pl`. Los iconos y la imagen para compartir, con `tools/generar-imagenes.ps1`.

## Variables (`assets/css/base.css`)

| Uso | Variable | Valor |
| --- | --- | --- |
| Fondo oscuro | `--negro` | `#080807` |
| Fondo claro | `--crema` | `#f6f5f1` |
| Acento sobre negro | `--oro` | `#c9aa52` |
| Acento sobre claro | `--oro-tinta` | `#7c6418` (el dorado corporativo no alcanza contraste en texto sobre claro) |
| Texto secundario | `--gris`, `--gris-sobre-negro` | `#5f5e57`, `#b3b0a5` |

- **Tipografía:** Bricolage Grotesque 400 en titulares y Hanken Grotesk en textos. Escala `--t-xl`, `--t-l`, `--t-m`, `--t-s`.
- **Espacio:** `--aire` entre secciones y `--borde` a los lados. Ambos se adaptan al ancho.
- **Forma:** la define el estilo vidrio (abajo): paneles con esquinas de 22 px y botones en píldora. `sitio.css` conserva la versión anterior, de esquinas de 3 px y sin tarjetas.

## Componentes

`.boton` (`-oro` principal, `-linea` secundario), `.texto` (acción menor), `.frases` (necesidades), `.canales` (contactos), `.opciones`, `.campo` y `.marcar` (formulario), `.asistente` y `.globo` (preguntas frecuentes), `.estado` (seguimiento del envío).

## Estilo vidrio (glassmorphism), estilo principal desde el 22-12-2026

`assets/css/vidrio.css` se carga después de `sitio.css` y cambia solo la apariencia. Quitar esa línea de `index.html` devuelve el estilo anterior.

- **Fondo:** secciones oscuras con luces en dorado, dorado oscuro y blanco suave (solo colores de Lion). Detrás de los paneles va el grabado guilloché: es lo que deja ver la transparencia. Luces y grabado se desvanecen en los bordes de cada sección. Todo es fijo, sin animación.
- **Paneles:** cristal limpio, no esmerilado: casi sin relleno ni desenfoque, con reflejo diagonal, borde claro y brillo superior. Solo la cabecera, el menú y la barra del celular desenfocan, porque el contenido pasa por debajo y el texto debe leerse. Esquinas de 22 px; botones en píldora.
- **Texto:** el gris sobre vidrio es `#d0cdc2`, más claro que el de base, para conservar el contraste sobre las luces.
- **Respaldo:** sin soporte de desenfoque, o con `prefers-reduced-transparency`, los paneles son sólidos (`#1a1916`).
- **Celulares y tabletas:** `assets/css/movil.css` (y el bloque final de `gestor-vidrio.css`) conserva el cristal sin filtros, desenfoques, máscaras ni giros continuos, y usa `guilloche-liviano.svg`. Al agregar efectos, no los ponga ahí sin medir: son los que traban el desplazamiento.
- **Gestor de Facturas:** el mismo vidrio, en `assets/css/gestor-vidrio.css`. Conserva su propia tipografía condensada y sus animaciones. Quitar la línea que lo carga en `gestor/index.html` devuelve el estilo claro.

## Remodelación: tres colores por sección (22-12-2026)

`assets/css/paleta.css` se carga de última y reparte blanco, negro y dorado: portada blanca con una ventana negra, Nosotros en negro, franja dorada, Necesidades y Enfoque en blanco, Transformación digital en un panel negro con tarjetas doradas, Contacto en negro con el formulario blanco y pie blanco. El botón principal es negro con letra dorada sobre blanco, y dorado sobre negro. En el Gestor, `assets/css/gestor-claro.css` hace lo mismo: base blanca, piezas negras y dorado como acento.

**Revelado con `clip-path`.** Se usa donde una pieza negra aparece sobre blanco: la ventana de la portada crece hasta llenar la pantalla y se une con Nosotros; el panel digital y Contacto se abren al entrar; en el Gestor, la calculadora y Seguridad. Lo maneja el navegador con `animation-timeline`, sin JavaScript. Sin soporte, con movimiento reducido o en pantallas de menos de 600 px de alto, la ventana queda quieta. Las secciones que contienen un revelado usan `overflow:clip`: con `hidden`, la animación mediría contra la sección y no contra la pantalla.

## Interacción

| Dónde | Qué puede hacer el visitante |
| --- | --- |
| Portada | Mover el cursor inclina el escudo; al tocarlo, el grabado gira |
| Nosotros | Abrir cada tarjeta para ver qué abarca |
| Necesidades | Con mouse o teclado, ver el primer paso de cada frase |
| Enfoque | Deslizar un control, o tocar un paso, para ordenar las líneas (`hebras.js`) |
| Gestor | Leer facturas de ejemplo, cambiar cuentas y calcular el tiempo de digitación (`gestor-interactivo.js`) |

La prueba del Gestor usa datos ficticios y no se conecta al producto. La calculadora solo multiplica lo que indica la persona: no promete ahorro.

## Movimiento

| Elemento | Comportamiento |
| --- | --- |
| Portada | Los renglones suben, el grabado se abre girando y una luz cruza el escudo cada 9 s. Los dos tejidos giran en sentidos opuestos y se detienen fuera de pantalla |
| Luz | Con mouse, sigue el cursor en la portada y dentro de cada tarjeta |
| Titulares y tarjetas | Los titulares se descubren de izquierda a derecha; las tarjetas entran en cascada y un reflejo las cruza una vez |
| Líneas de «Nuestro enfoque» | Llegan enredadas, un frente las ordena, una luz recorre cada una y llega a los cuatro pasos. Dura 5 s, queda quieta y se repite al volver. Con mouse se apartan al paso del cursor |
| Fondo | En pantallas grandes, el grabado se desplaza más lento que el contenido (navegadores compatibles) |
| Formulario | Los campos entran uno tras otro; la opción elegida se ilumina |
| Menú y asistente | Enlaces y mensajes entran uno tras otro |

Todo está en `animaciones.css`, `movimiento.js` y `hebras.js`.

Con `prefers-reduced-motion` no hay animaciones. Sin JavaScript nada queda oculto.

## Voz

De usted, frases cortas, desde lo que vive la empresa. Sin urgencias, cifras sin soporte, promesas de resultado ni catálogo de servicios.
