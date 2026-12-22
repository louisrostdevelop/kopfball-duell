// Herkünfte der Browser-Erweiterung, die über captcha.html ein Captcha-Token holen dürfen (js/bridge/captcha.js).
// Chrome: "chrome-extension://<ID>"; die erste ID hat der Chrome Web Store beim Hochladen vergeben und bleibt fest.
// Dazu die feste Dev-ID aus tools/build-extension.mjs --dev (öffentlicher Schlüssel DEV_KEY), für Tests und lokales Laden.
export const EXTENSION_ORIGINS = ["chrome-extension://liihkeloeefcolaciibkddnimdhnnbom", "chrome-extension://kfkmbajaijoebgjfcfcmodaadmlpdlhh"];
