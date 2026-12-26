#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

output=work/desktop-installers
arch="${1:?Choose arm64 or x64}"
case "$arch" in
  arm64|x64) ;;
  *) exit 2 ;;
esac

app='Creative School Hub'
npx --yes --package @electron/packager@20.3.1 electron-packager desktop "$app" \
  --electron-version=45.8.2 --platform=darwin --arch="$arch" --out="$output" --overwrite

stage="$output/dmg-$arch"
mkdir -p "$stage"
ditto "$output/$app-darwin-$arch/$app.app" "$stage/$app.app"
ln -sfn /Applications "$stage/Applications"

installer="$output/Creative-School-Hub-macOS-$arch.dmg"
hdiutil create -ov -volname "$app" -srcfolder "$stage" -format UDZO "$installer"
hdiutil verify "$installer"
