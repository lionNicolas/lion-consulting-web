# Publicación: situación actual y propuesta

## Hoy

GitHub Pages publica **todo** el contenido de la raíz de `main`. Al fusionar este trabajo sin cambiar nada, quedarían visibles en el dominio `docs/`, `tests/`, `tools/` y `README.md`. No contienen datos personales de clientes ni claves, pero no aportan nada al visitante.

## Propuesta

Publicar solo la carpeta que arma `tools/preparar-publicacion.sh`, que funciona con una lista de lo permitido: `index.html`, `gestor/index.html`, `config/sitio.js`, `assets/`, `robots.txt`, `sitemap.xml`, `CNAME` y `.nojekyll`. Las pruebas ya corren contra esa carpeta, de modo que está comprobado que basta.

No tiene costo. **No está activada:** el flujo propuesto está en [`propuestas/publicar.yml`](propuestas/publicar.yml), fuera de `.github/workflows/`, y no se ejecuta.

> Excluir un archivo del dominio no lo hace privado. Mientras el repositorio sea público, cualquiera puede leerlo en GitHub.

## Cómo activarla (requiere autorización y una cuenta administradora del repositorio)

El orden importa, para que el sitio no se caiga ni publique de más:

1. En una rama, mueva `docs/propuestas/publicar.yml` a `.github/workflows/publicar.yml` e inclúyalo en el PR.
2. En **Settings → Pages → Source**, cambie *Deploy from a branch* por *GitHub Actions*. El sitio actual sigue en línea.
3. Verifique que el campo *Custom domain* siga en `lionconsulting.com.co` y *Enforce HTTPS* activo. Con este método, el dominio se toma de ahí y no del archivo `CNAME`.
4. Fusione el PR. La publicación corre sola; revísela en **Actions → Publicar**.
5. Compruebe que `https://lionconsulting.com.co/` abre y que `https://lionconsulting.com.co/docs/AVANCE.md` responde 404.

Si prefieren no cambiar el método todavía, basta fusionar el PR: el sitio funciona igual, con los archivos técnicos visibles.

## Revertir

- **Contenido:** botón **Revert** en el PR fusionado y fusionar el PR que se crea. La versión anterior al rediseño es `49f0d61`.
- **Método de publicación:** en **Settings → Pages**, vuelva a *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
- El caché de GitHub puede tardar unos diez minutos.

## Ver la nueva página sin publicarla

**En el computador:** descomprima `revision-lion.zip` y abra `index.html`. También puede descargar el archivo desde el PR: **Checks → Calidad → sitio-para-revision** (requiere sesión de GitHub).

**En celulares, por la misma red Wi-Fi:** desde la carpeta del proyecto en Windows:

```powershell
powershell -ExecutionPolicy Bypass -File tools/servidor.ps1 -Red
```

La ventana muestra la dirección que debe escribir en el celular. Si Windows pregunta, permita el acceso solo en **redes privadas**. Cierre con Ctrl+C al terminar. Hágalo en una red de confianza: mientras esté abierto, los equipos de esa red pueden leer los archivos del proyecto.

Los enlaces de WhatsApp, correo y teléfono de la versión de revisión son los reales.
