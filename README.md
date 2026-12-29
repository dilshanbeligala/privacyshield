# PrivacyShield

**Review private information before you share.** A local-first Chromium Manifest V3 extension for screenshot and image redaction. Built for Chrome and Edge using React, Vite, Tesseract.js, a packaged Tiny Face Detector model and Canvas. No server, tracking, external APIs, accounts or paid services.

![PrivacyShield editor showing a fictional account profile and six redacted regions](docs/privacyshield-editor.jpg)

[Privacy policy](PRIVACY.md) · [Support / issues](https://github.com/dilshanbeligala/privacyshield/issues)

## Install for free (manual)
1. Obtain the extension ZIP from [GitHub Actions](https://github.com/dilshanbeligala/privacyshield/actions) (latest successful workflow, **extension** artifact; extract the outer artifact and then the extension ZIP), or build it as described below. A direct ZIP may also be provided separately.
2. Extract it to a permanent folder. The folder must contain `manifest.json`.
3. Chrome: open `chrome://extensions`; Edge: open `edge://extensions`. Turn on Developer mode and select **Load unpacked**, then the extracted folder. Pin PrivacyShield from the Extensions menu.
4. Click the icon → **Capture visible tab** or **Open editor / import image**. Use Alt+Shift+P for capture if assigned (see browser extension keyboard shortcuts). No Chrome Web Store or Edge Add-ons listing is claimed.

## Workflow
- On-demand visible tab capture, image import, paste or drag-and-drop. PNG/JPEG/WebP/BMP/GIF supported (static frame); 32 MB and 32 MP bounds.
- **Scan for private data** runs local English OCR and face localization. Patterns include emails, Sri Lankan phones, contextual international phone numbers, legacy/modern Sri Lankan NICs, Luhn-valid cards, labeled bank accounts and passport numbers, API/token patterns, and contextual secrets.
- Text boxes come from actual OCR word coordinates. The packaged Tiny Face Detector runs on the device; it identifies face-shaped regions, not identities. Automatic masks default to solid.
- Inspect original/redacted views, review every region and toggle masks individually; drag a manual mask or add one with adjustable position/size. Choose solid, blur or pixelation. Undo/redo. Light/dark modes. Keyboard shortcuts.
- Download PNG/JPEG or copy PNG. Exports are painted on a **new raster canvas**, not a reversible overlay, and re-encoded rather than copying original EXIF/GPS metadata. Your original file remains unchanged.
- **Solid masks are the recommended way to redact secrets.** Blur or pixelation can retain recoverable information. Review warnings appear when a scan has not completed, coverage is absent, or regions are disabled/visually obfuscated.

## Local-first and privacy
Only `activeTab` and `storage` permissions are requested. Capture happens only on the user's action; the visible viewport is transferred via transient extension session storage, removed when opened, and stale captures are cleared on the next capture/startup. No content scripts or broad host permissions. The editor processes images in memory. Only the theme preference is saved across sessions; no automatic history. All OCR worker code, English data, face inference code and weights are shipped in the extension. No remote code, telemetry, backend or network permissions. CSP restricts connections to the extension itself. The editor never visits URLs or sends OCR text to services.

Manual installation grants the extension permission to capture the active page when invoked. Do not import highly sensitive documents unless you understand the tool and environment. OCR and face detection are imperfect, especially with small, rotated, multilingual or low-quality text; bank and passport detection are contextual and format-based, not authenticity verification. **No match does not prove safety.** Review the whole image and all masks. Browser captures do not include the full scrollable page or system desktop. Clipboard permission/support can vary by browser. Manual masks work offline even if recognition fails.

## Development
Requires Node.js 22+ and zip:
```sh
npm ci
npm test
npm run build
```
The output is `dist/` (load unpacked), and `release/PrivacyShield-1.0.0.zip`. Models are copied from pinned npm packages by the build script, not loaded from the internet at runtime. The initial build requires npm network access.
```sh
npx playwright install chromium
npm run test:e2e
```
The browser smoke test loads the actual unpacked extension, runs OCR and the packaged face model, checks review controls, re-encoding/download, themes, and absence of remote requests. Set CHROMIUM_PATH to a compatible custom browser if required.
`npm run dev` only provides the editor for development; tab capture requires the actual installed extension.

## Dependencies and references
- [Chrome extension activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0); English language data from @tesseract.js-data/eng.
- [Face API](https://github.com/vladmandic/face-api) (MIT); Tiny Face Detector model packaged by the dependency. Only detection is invoked.
- [React](https://react.dev/), [Vite](https://vite.dev/), [Lucide](https://lucide.dev/). Bundled dependency license notices are included in the generated distribution.
