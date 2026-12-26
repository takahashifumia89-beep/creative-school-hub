#!/usr/bin/env bash
set -euo pipefail
umask 022
cd "$(dirname "$0")/../.."

app='Creative School Hub'
version="$(node -p "require('./desktop/package.json').version")"
package='creative-school-hub'
output='work/desktop-installers'
assembly="$output/linux-package"
install_dir="$assembly/opt/$package"

npx --yes --package @electron/packager@20.3.1 electron-packager desktop "$app" --electron-version=45.8.2 --platform=linux --arch=x64 --out="$output" --overwrite
install -d "$install_dir" "$assembly/DEBIAN" "$assembly/usr/bin" "$assembly/usr/share/applications" "$assembly/usr/share/icons/hicolor/512x512/apps"
cp -a "$output/$app-linux-x64/." "$install_dir/"
chmod 4755 "$install_dir/chrome-sandbox"
install -m 644 desktop/icon.png "$assembly/usr/share/icons/hicolor/512x512/apps/$package.png"
ln -sfn "/opt/$package/$app" "$assembly/usr/bin/$package"

cat > "$assembly/DEBIAN/control" <<CONTROL
Package: $package
Version: $version
Section: graphics
Priority: optional
Architecture: amd64
Maintainer: Creative School Hub
Depends: libgtk-3-0t64 | libgtk-3-0, libnss3, libasound2t64 | libasound2, libgbm1, libxss1
Description: Creative School Hub desktop studio
 Create designs, drawings, and media projects in your online workspace.
CONTROL

cat > "$assembly/usr/share/applications/$package.desktop" <<ENTRY
[Desktop Entry]
Name=$app
Exec=/usr/bin/$package
Icon=$package
Type=Application
Categories=Graphics;Education;
Terminal=false
StartupWMClass=$app
ENTRY

chmod -R a+rX "$assembly"
dpkg-deb -Zgzip -z3 --root-owner-group --build "$assembly" "$output/Creative-School-Hub-Linux-amd64.deb"
dpkg-deb --info "$output/Creative-School-Hub-Linux-amd64.deb"
