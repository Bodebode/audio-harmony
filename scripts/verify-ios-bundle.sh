#!/bin/sh
# Run after `npm run build && npx cap sync ios`, or automatically in Xcode.
# Optional argument: the public directory inside the built App.app.
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
BUNDLE=${1:-"$ROOT/ios/App/App/public"}
FAILED=0

fail() {
  echo "error: AlkePlay bundle verification: $*" >&2
  FAILED=1
}

for FILE in songs/Irorun.mp3 songs/Igbagbo-Mi.mp3 lovable-uploads/irorun-artwork.jpg lovable-uploads/igbagbo-mi-artwork.jpg; do
  SOURCE="$ROOT/public/$FILE"
  if [ ! -s "$SOURCE" ]; then
    fail "Missing or empty source file: public/$FILE. Update your local project first."
    continue
  fi
  for DIRECTORY in "$ROOT/dist" "$ROOT/ios/App/App/public" "$BUNDLE"; do
    if [ ! -s "$DIRECTORY/$FILE" ]; then
      fail "Missing or empty file: $DIRECTORY/$FILE"
    elif ! cmp -s "$SOURCE" "$DIRECTORY/$FILE"; then
      fail "Outdated or different file: $DIRECTORY/$FILE"
    fi
  done
done

# A correct media copy alone is insufficient: old JavaScript may use CDN URLs.
for DIRECTORY in "$ROOT/dist" "$ROOT/ios/App/App/public" "$BUNDLE"; do
  if [ ! -s "$DIRECTORY/index.html" ]; then
    fail "Missing web entry point: $DIRECTORY/index.html"
  fi
  for URL in /songs/Irorun.mp3 /songs/Igbagbo-Mi.mp3 /lovable-uploads/irorun-artwork.jpg /lovable-uploads/igbagbo-mi-artwork.jpg; do
    if ! grep -F -l -- "$URL" "$DIRECTORY"/assets/*.js >/dev/null 2>&1; then
      fail "Compiled app does not reference bundled media: $URL in $DIRECTORY/assets"
    fi
  done
done

if [ "$FAILED" -ne 0 ]; then
  echo "error: Stop before uploading. Run npm run build, then npx cap sync ios, then npm run verify:ios-bundle. Create a NEW archive after the check passes." >&2
  exit 1
fi
echo "AlkePlay bundle verification PASSED: both new songs and covers match the source, and compiled app references are local."