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

`.boton` (`-oro` principal, `-linea` secundario), `.texto` (acción menor), `.frases` (necesidades), `.canales` (contactos), `.opciones`, `.campo` y `.marcar` (formulario), `.estado` (seguimiento del envío).

## Estilo vidrio (glassmorphism), estilo principal desde el 22-12-2026

`assets/css/vidrio.css` se carga después de `sitio.css` y cambia solo la apariencia. Quitar esa línea de `index.html` devuelve el estilo anterior.

- **Fondo:** secciones oscuras con luces en dorado, dorado oscuro y blanco suave (solo colores de Lion). Detrás de los paneles va el grabado guilloché: es lo que deja ver la transparencia. Luces y grabado se desvanecen en los bordes de cada sección. Todo es fijo, sin animación.
- **Paneles:** cristal limpio, no esmerilado: casi sin relleno ni desenfoque, con reflejo diagonal, borde claro y brillo superior. Solo la cabecera, el menú y la barra del celular desenfocan, porque el contenido pasa por debajo y el texto debe leerse. Esquinas de 22 px; botones en píldora.
- **Texto:** el gris sobre vidrio es `#d0cdc2`, más claro que el de base, para conservar el contraste sobre las luces.
- **Respaldo:** sin soporte de desenfoque, o con `prefers-reduced-transparency`, los paneles son sólidos (`#1a1916`).
- **Gestor de Facturas:** conserva su estilo claro.

## Movimiento

| Elemento | Comportamiento |
| --- | --- |
| Grabado | Dos tejidos giran en sentidos opuestos; se detienen fuera de pantalla |
| Luz | Sigue el cursor en equipos con mouse |
| Titular | Los tres renglones suben una vez |
| Secciones | `.revela` aparece al llegar; las líneas se trazan de izquierda a derecha |
| Formulario | Cada paso entra desde el lado hacia el que se avanza |

Con `prefers-reduced-motion` no hay animaciones. Sin JavaScript nada queda oculto.

## Voz

De usted, frases cortas, desde lo que vive la empresa. Sin urgencias, cifras sin soporte, promesas de resultado ni catálogo de servicios.
