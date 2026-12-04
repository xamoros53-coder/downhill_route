#!/usr/bin/env bash
# Copia (NO mueve ni borra nada) tus recursos del proyecto antiguo a la estructura nueva.
# Uso, desde esta carpeta:   bash reorganizar.sh /ruta/a/tu/proyecto/antiguo
set -euo pipefail
OLD="${1:?Indica la carpeta del proyecto antiguo (la que contiene el index.html viejo)}"
cp_si() {
  if [ -d "$OLD/$1" ]; then mkdir -p "$2"; cp -R "$OLD/$1/." "$2/"; echo "  ok   $1/  ->  $2/"
  elif [ -f "$OLD/$1" ]; then mkdir -p "$(dirname "$2")"; cp "$OLD/$1" "$2"; echo "  ok   $1  ->  $2"
  else echo "  FALTA $1 (se omite)"; fi
}

cp_si lib                      lib
cp_si icons                    icons
cp_si manifest.webmanifest     manifest.webmanifest
cp_si generador/salida         data        # datos precalculados: antes generador/salida
mkdir -p tools/generador
if [ -d "$OLD/generador" ]; then
  for f in "$OLD"/generador/*; do
    [ "$(basename "$f")" = "salida" ] && continue
    cp -R "$f" tools/generador/ && echo "  ok   generador/$(basename "$f")  ->  tools/generador/"
  done
fi
echo
echo "Hecho. Pendiente a mano:"
echo "  1) En tools/generador/ (generar.py), cambia la carpeta de salida a ../../data"
echo "  2) Prueba:  python3 -m http.server 8000   y abre http://localhost:8000"
