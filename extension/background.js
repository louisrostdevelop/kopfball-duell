// Klick aufs Symbol: Spiel in einem neuen Tab öffnen
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});
