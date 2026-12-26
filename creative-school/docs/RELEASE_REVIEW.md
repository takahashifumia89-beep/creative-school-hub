# Workspace release review

| Area | Change and verification |
| --- | --- |
| Navigation | Removed the public Programming link. A signed-in visitor opens the dashboard from the landing page. Spark uses the common shell when signed in and keeps its guest creator route. |
| Learning | Added eight design modules and 32 practices in the course library, plus six web-development track links. Web lessons include reference links, editable notes, example analysis and separate sandbox drafts. |
| Studios | Added a floating assistant, local checkpoints for named projects, a design cover template, light presets in 3D, photo looks and PNG frame export in video. Painting includes pressure-aware strokes, erasing, shapes, history and PNG export. Painting drafts and checkpoints are device-local. |
| Database | Account, ownership and project values remain parameters with D1 `.prepare(...).bind(...)`. Public gallery column choices and account export use explicit static statements. `npm run audit:sql` checks SQL arguments before build. Migration exceptions are scoped to schema code. This check covers accidental dynamic SQL, not all vulnerabilities. |
| Desktop | Portable Electron builds for Windows x64 and Linux x64. Site scripts run in a sandboxed renderer with no Node integration. Setup uses an HTTPS origin chosen by the user. Delivery includes checksums and bundled upstream licenses. |

## Remaining limits

- Desktop binaries are unsigned. Windows execution should be verified on an actual Windows laptop. macOS is outside this release.
- The desktop client uses the same online account and needs internet. Local source media and drafts remain in the profile where they were created.
- Web previews isolate learner code. They transpile TypeScript and JSX, and do not replace the full TypeScript type checker.
- SQL checks are static and local. They do not constitute a production penetration test or certify the whole service.
