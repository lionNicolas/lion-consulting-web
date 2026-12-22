#!/usr/bin/env bash
# Copia a una carpeta solo lo que el sitio necesita. Lo que no esté en esta lista no se publica.
# Uso, desde la raíz (Git Bash o Linux): bash tools/preparar-publicacion.sh [carpeta]
set -euo pipefail
cd "$(dirname "$0")/.."
DESTINO="${1:-_sitio}"
PUBLICOS=(
  index.html favicon.ico icono-192.png apple-touch-icon.png robots.txt sitemap.xml CNAME .nojekyll
  config/sitio.js config/asistente.js
  assets/css assets/js assets/images assets/brand assets/fonts
  gestor/index.html
)
rm -rf "./$DESTINO"
for p in "${PUBLICOS[@]}"; do
  mkdir -p "$DESTINO/$(dirname "$p")"
  cp -R "$p" "$DESTINO/$p"
done
# Esas carpetas ya no se publican: no hay por qué anunciarlas
sed -i '/^Disallow:/d' "$DESTINO/robots.txt"
echo "Sitio preparado en $DESTINO: $(find "$DESTINO" -type f | wc -l | tr -d ' ') archivos"
