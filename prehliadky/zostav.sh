#!/bin/sh
# Zostaví samostatné priečinky na nahratie na web: dist/<projekt>/ (index.html + data.js + engine + knižnica)
cd "$(dirname "$0")" || exit 1
for d in */data.js; do p=$(dirname "$d"); mkdir -p "dist/$p"; cp -r lib engine.js ui.css "$p"/* "dist/$p/"; done
echo "Hotovo: dist/"
