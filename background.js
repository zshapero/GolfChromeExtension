// Service worker: routes product detections from content scripts to the side
// panel and remembers the last detection per tab so the panel can rehydrate
// when the user opens it after the page already loaded.

const tabState = new Map();

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => { /* older Chrome */ });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return;

  if (msg.type === 'GOLF_PRODUCT_DETECTED' && sender.tab) {
    tabState.set(sender.tab.id, msg.payload);
    chrome.runtime
      .sendMessage({
        type: 'GOLF_SIDEPANEL_UPDATE',
        payload: msg.payload,
        tabId: sender.tab.id
      })
      .catch(() => { /* panel closed */ });
    return;
  }

  if (msg.type === 'GOLF_REQUEST_CURRENT') {
    chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab) {
        sendResponse({ payload: null });
        return;
      }
      const cached = tabState.get(tab.id);
      if (cached) {
        sendResponse({ payload: cached, tabId: tab.id });
        return;
      }
      chrome.tabs.sendMessage(tab.id, { type: 'GOLF_REQUEST_DETECTION' }, (resp) => {
        if (chrome.runtime.lastError) {
          sendResponse({ payload: null, tabId: tab.id });
          return;
        }
        if (resp) tabState.set(tab.id, resp);
        sendResponse({ payload: resp || null, tabId: tab.id });
      });
    });
    return true; // async sendResponse
  }
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
  const cached = tabState.get(tabId) || null;
  chrome.runtime
    .sendMessage({ type: 'GOLF_SIDEPANEL_UPDATE', payload: cached, tabId })
    .catch(() => {});
});

chrome.tabs.onRemoved.addListener((tabId) => {
  tabState.delete(tabId);
});
