# Sitio web de Lion Consulting

Página comercial de Lion Consulting S.A.S. en <https://lionconsulting.com.co>. Es un sitio estático (HTML, CSS y JavaScript sin dependencias ni compilación) publicado con GitHub Pages desde la rama `main`.

## Qué hay aquí

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página comercial: estructura y textos |
| `config/sitio.js` | WhatsApp, correo, teléfonos, opciones del formulario y política de datos |
| `config/asistente.js` | Preguntas y respuestas del asistente |
| `assets/css/` | `base.css` (sistema de diseño) y `sitio.css` (secciones) |
| `assets/js/` | Navegación, movimiento, mensajes, conversación guiada y analítica |
| `assets/brand/`, `assets/images/` | Escudo oficial, iconos e imágenes |
| `gestor/` | Página del Gestor de Facturas. Independiente: no comparte código con el sitio |
| `tests/`, `.github/workflows/` | Pruebas automáticas |
| `tools/` | Preparar la publicación y la versión de revisión, servidor local y generadores de imágenes |
| `docs/` | Documentación del proyecto |

`CNAME` y `.nojekyll` sostienen el dominio y la publicación. No deben borrarse.

## Ver el sitio en su equipo

Puede abrir `index.html` con doble clic. Para verlo como en internet, en Windows:

```powershell
powershell -ExecutionPolicy Bypass -File tools/servidor.ps1
```

Luego abra <http://localhost:4173>. Para verlo en un celular de la misma red, agregue `-Red`. Ver [Publicación](docs/DESPLIEGUE.md).

## Cambios frecuentes

- **Teléfonos, correo o WhatsApp:** edite `config/sitio.js` y los mismos datos en `index.html` (enlaces que funcionan sin JavaScript y datos para buscadores). Si los enlaces visibles de WhatsApp, correo o teléfono no coinciden, manda `config/sitio.js`. El Gestor tiene su propio número en `gestor/index.html`.
- **Textos:** edite `index.html`.
- **Política de datos:** cuando esté aprobada, escriba su dirección en `politicaDatos` y en `POLITICA_DATOS` de `gestor/index.html`. Los enlaces aparecen solos.

## Publicar y revertir

1. Trabaje en una rama y abra un Pull Request. Las pruebas corren solas.
2. Al fusionar en `main`, GitHub Pages publica en uno o dos minutos. El caché puede tardar diez minutos más.
3. Para revertir, use el botón **Revert** del Pull Request fusionado y fusione el PR que se crea.

## Documentación

[Diagnóstico inicial](docs/DIAGNOSTICO.md) · [Arquitectura y decisiones](docs/ARQUITECTURA.md) · [Sistema de diseño](docs/DISENO.md) · [Flujo comercial](docs/FLUJO-COMERCIAL.md) · [Pruebas](docs/PRUEBAS.md) · [Protocolo para celulares](docs/PROTOCOLO-CELULARES.md) · [Publicación](docs/DESPLIEGUE.md) · [Avance y pendientes](docs/AVANCE.md)
