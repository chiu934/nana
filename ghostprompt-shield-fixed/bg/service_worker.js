chrome.runtime.onInstalled.addListener(() => {
  console.log("GhostPrompt Shield installed");
});

const DEFAULTS = {
  gatewayURL: "http://127.0.0.1:5140/v1/chat.completions",
  model: "gpt-4o-mini",
  saveToDisk: false
};

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "getSettings") {
    chrome.storage.local.get(["gatewayURL","model","saveToDisk"], s => {
      sendResponse({ ...DEFAULTS, ...s });
    });
    return true;
  }
  if (msg?.type === "setSettings") {
    chrome.storage.local.set(msg.payload || {}, () => sendResponse({ ok: true }));
    return true;
  }
  if (msg?.type === "openPanel") {
    chrome.action.openPopup();
    sendResponse({ok:true});
    return true;
  }
});