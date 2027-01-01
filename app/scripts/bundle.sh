#!/bin/sh
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# SPOTINIK_RELEASE=1 : version à distribuer, sans Client ID intégré, rangée à part du build personnel.
RELEASE="${SPOTINIK_RELEASE:-}"
# SPOTINIK_TARGET=aarch64-apple-darwin : compile pour une autre puce que celle de la machine (CI sur Mac Intel).
TARGET="${SPOTINIK_TARGET:-}"
APP="$ROOT/dist/${RELEASE:+release/}Spotinik.app"
VERSION="$(sed -n 's/^version = "\(.*\)"/\1/p' "$ROOT/Cargo.toml" | head -1)"

cd "$ROOT"
# Le Client ID Spotify à intégrer se met dans .env (hors dépôt) ; sans lui, l'app le demande au premier lancement.
if [ -n "$RELEASE" ]; then unset SPOTIFY_CLIENT_ID; elif [ -f "$ROOT/.env" ]; then set -a; . "$ROOT/.env"; set +a; fi
if [ -n "$TARGET" ]; then
  cargo build --release --target "$TARGET"
  BINARY="$ROOT/target/$TARGET/release/spotinik"
  ARCH="$(echo "$TARGET" | cut -d- -f1 | sed 's/aarch64/arm64/')"
else
  cargo build --release
  BINARY="$ROOT/target/release/spotinik"
  ARCH="$(uname -m)"
fi

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$ROOT/assets/Spotinik.icns" "$APP/Contents/Resources/Spotinik.icns"
cp "$BINARY" "$APP/Contents/MacOS/spotinik"
cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Spotinik</string>
  <key>CFBundleDisplayName</key><string>Spotinik</string>
  <key>CFBundleIdentifier</key><string>top.eyver.spotinik</string>
  <key>CFBundleExecutable</key><string>spotinik</string>
  <key>CFBundleIconFile</key><string>Spotinik</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.music</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSAudioCaptureUsageDescription</key><string>Spotinik capte le son de son lecteur pour lui appliquer vos effets (égaliseur, graves, réverbération) et le rejouer aussitôt. Rien n'est enregistré.</string>
</dict>
</plist>
PLIST
# Sans certificat, la signature change à chaque compilation : macOS prend l'app pour une nouvelle et redemande
# le trousseau et l'accès au son. Un certificat Apple garde la même identité d'une version à l'autre.
IDENTITY="${SPOTINIK_SIGN_IDENTITY:-}"
if [ -z "$IDENTITY" ] && [ -z "$RELEASE" ]; then
  IDENTITY="$(security find-identity -v -p codesigning | sed -n 's/^ *[0-9]*) \([0-9A-F]\{40\}\) "Apple Development.*/\1/p' | head -1)"
fi
codesign --force --sign "${IDENTITY:--}" "$APP"
# Le Dock garde l'icône en mémoire par chemin : sans cela, un paquet recréé reste avec l'icône générique.
touch "$APP"
[ -n "$RELEASE" ] || /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP"
if [ -n "$RELEASE" ]; then
  ARCHIVE="$ROOT/dist/release/Spotinik-$VERSION-macos-$ARCH.zip"
  rm -f "$ARCHIVE"
  ditto -c -k --keepParent "$APP" "$ARCHIVE"
  echo "$ARCHIVE"
else
  echo "$APP"
fi
