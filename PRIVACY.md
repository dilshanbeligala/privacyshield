# PrivacyShield privacy policy

Effective: December 29, 2026 · version 1.0.0

PrivacyShield is a local-first browser extension maintained by Dilshan Beligala. Its single purpose is to help users review and redact potentially private information in screenshots and images before sharing them.

## Information processed

When you explicitly capture the visible browser tab or import, paste, or drop an image, PrivacyShield processes the image on your device. Local OCR may detect text including names, contact details, identification numbers, financial identifiers and secrets; local face detection finds face-shaped regions, not identities. No biometric identity profiles are created. The extension provides suggested regions for your review and permits manual redaction.

## Storage, use and disclosure

Images and detection results stay in the editor's memory. Captured screenshots are briefly transferred using browser session storage; the capture is removed when the editor opens it, and abandoned captures are cleared on startup or the next capture. The theme preference is saved locally. The bundled OCR and face model files are used locally; the extension has no backend, remote inference, advertising, tracking, analytics, user accounts or third-party data transfers. The developer does not receive or sell your images, text, browsing activity or other personal information. You choose whether to save or copy a redacted image; subsequent sharing is under your control.

## Browser permissions

- activeTab: temporarily access the visible tab to capture a screenshot when you invoke the extension.
- storage: transfer a captured image to the editor using session storage.

There are no broad host permissions or persistent content scripts. No remote code is loaded. The extension includes its inference models and uses local WebAssembly for OCR.

## Your controls

You can close the editor to discard its in-memory image and results and uninstall the extension to remove its local extension data. Original files remain unchanged; exports are newly rendered images. Downloaded files and clipboard contents are controlled by you and your operating system. Automated detections may miss information. Review the entire image; solid masks are recommended for secrets rather than blur or pixelation.

## Support and changes

For questions, report an issue at https://github.com/dilshanbeligala/privacyshield/issues (do not include sensitive images or information). Policy updates will be posted here alongside the corresponding release. Browser stores and GitHub have their own respective privacy policies when you visit or use their services.
