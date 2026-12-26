# Creative School Hub Desktop

Portable desktop app for Windows 10/11 x64 and Linux x64. Download the archive for your system, extract all files to one folder, and open **Creative School Hub.exe** (Windows) or **Creative School Hub** (Linux). On first launch, enter the HTTPS address of the Creative School Hub site you already use. It is stored locally and can be changed from the application menu. Sign in to the same account to access server-side projects. Browser-only drafts do not transfer to the desktop profile.

The app uses Electron with Chromium sandboxing, no Node.js access for the website, and top-level navigation restricted to the chosen HTTPS origin. It needs an internet connection. Keep the Electron version current when rebuilding. The portable archives are unsigned. Verify their SHA-256 sums against the release before running.

Build from the repository root:

```sh
npx --yes --package @electron/packager@20.3.1 electron-packager desktop 'Creative School Hub' --electron-version=45.8.2 --platform=win32,linux --arch=x64 --out=work/desktop-dist
```
