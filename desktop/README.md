# Creative School Hub Desktop

- **Windows 10/11 x64**. Run `Creative-School-Hub-Windows-x64-Setup.exe` and open **Creative School Hub** from Start.
- **Debian / Ubuntu x64**. Open the `.deb` with your package installer, or run `sudo apt install ./Creative-School-Hub-Linux-amd64.deb` in the download folder. Open **Creative School Hub** in the Applications menu.

Both installers are unsigned. The release provides SHA-256 checksums. The app opens the Creative School Hub site automatically and uses your existing account. It needs internet. Browser-only drafts remain in their original browser profile.

Build the Debian package from the repository root with `bash desktop/scripts/build-deb.sh`. On Windows, run `npx --yes electron-builder@26.18.0 --win nsis --x64 --publish never` from `desktop`. The tagged GitHub workflow builds both installers and publishes them with checksums.
