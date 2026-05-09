(function () {
  const parsers = window.__golfGearParsers || {};
  const host = location.hostname;
  const parser =
    parsers[host] ||
    parsers[host.replace(/^www\./, '')] ||
    parsers['www.' + host.replace(/^www\./, '')];

  if (!parser) return;

  let lastSig = '';

  function sig(p) {
    return JSON.stringify({
      url: location.href,
      isProduct: !!(p && p.isProductPage),
      name: p && p.fullName
    });
  }

  function detect() {
    let result;
    try {
      result = parser();
    } catch (e) {
      result = { isProductPage: false, error: e && e.message };
    }
    if (!result) result = { isProductPage: false };
    result.url = location.href;
    result.detectedAt = Date.now();
    return result;
  }

  function broadcast() {
    const result = detect();
    const s = sig(result);
    if (s === lastSig) return;
    lastSig = s;
    chrome.runtime
      .sendMessage({ type: 'GOLF_PRODUCT_DETECTED', payload: result })
      .catch(() => { /* side panel may be closed */ });
  }

  // Initial detection.
  broadcast();

  // SPAs and lazy-rendered DOM: re-detect on mutation, debounced.
  let mutTimer;
  const obs = new MutationObserver(() => {
    clearTimeout(mutTimer);
    mutTimer = setTimeout(broadcast, 600);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  // History API navigation.
  const fire = () => setTimeout(broadcast, 400);
  const _ps = history.pushState;
  history.pushState = function () { _ps.apply(this, arguments); fire(); };
  const _rs = history.replaceState;
  history.replaceState = function () { _rs.apply(this, arguments); fire(); };
  window.addEventListener('popstate', fire);

  // Direct request from background/side panel.
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === 'GOLF_REQUEST_DETECTION') {
      sendResponse(detect());
      return true;
    }
  });
})();
