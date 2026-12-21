// Herkünfte der Browser-Erweiterung, die über captcha.html ein Captcha-Token holen dürfen (js/bridge/captcha.js).
// Chrome: "chrome-extension://<ID>", die ID steht nach dem ersten Hochladen im Chrome Web Store fest.
// Platzhalter: Großbuchstaben kommen in echten IDs (a-p) nicht vor, passt also auf keine echte Herkunft.
// Dazu die feste Dev-ID aus tools/build-extension.mjs --dev (öffentlicher Schlüssel DEV_KEY), für Tests und lokales Laden.
export const EXTENSION_ORIGINS = ["chrome-extension://STORE-ID-FOLGT", "chrome-extension://kfkmbajaijoebgjfcfcmodaadmlpdlhh"];
