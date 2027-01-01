#!/bin/sh
# Installe Spotinik pour ce compte seulement : rien hors du dossier personnel, pas besoin de sudo.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
bin="${XDG_BIN_HOME:-$HOME/.local/bin}"
share="${XDG_DATA_HOME:-$HOME/.local/share}"
mkdir -p "$bin" "$share/applications" "$share/icons/hicolor/256x256/apps"
install -m 755 "$here/spotinik" "$bin/spotinik"
install -m 644 "$here/spotinik.png" "$share/icons/hicolor/256x256/apps/spotinik.png"
sed "s|^Exec=.*|Exec=$bin/spotinik|" "$here/spotinik.desktop" > "$share/applications/spotinik.desktop"
command -v update-desktop-database > /dev/null && update-desktop-database "$share/applications" || true
echo "Spotinik installé. Il demande Google Chrome (ou Chromium, Brave, Edge) pour s'ouvrir."
