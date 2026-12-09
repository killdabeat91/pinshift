(() => {
  const HANDSHAKE_ATTR = 'data-__gs_ch';
  const STATE_KEY = 'gs_state';

  function createRandomChannel() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `__gs_ev_${crypto.randomUUID()}`;
    }
    return `__gs_ev_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
  }

  let channelName = null;
  let lastState = null;
  let isFetchingStorage = false;

  function establishChannel() {
    const root = document.documentElement;
    if (!root) return null;

    const existing = root.getAttribute(HANDSHAKE_ATTR);
    if (existing) {
      channelName = existing;
      root.removeAttribute(HANDSHAKE_ATTR);
      return channelName;
    }

    channelName = createRandomChannel();
    root.setAttribute(HANDSHAKE_ATTR, channelName);

    window.addEventListener(
      `${channelName}:ready`,
      () => {
        if (lastState) dispatchToPage(lastState);
        else if (!isFetchingStorage) syncFromStorage();
      },
      { once: true }
    );

    return channelName;
  }

  function finiteOr(val, fallback) {
    if (val === null || val === undefined || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function dispatchToPage(state) {
    if (!channelName || !state) return;
    window.dispatchEvent(
      new CustomEvent(channelName, {
        detail: {
          enabled: Boolean(state.enabled),
          lat: finiteOr(state.lat, 10.7769),
          lng: finiteOr(state.lng, 106.7009),
          jitter: state.jitter !== false
        }
      })
    );
  }

  function syncFromStorage() {
    if (!chrome.runtime?.id) return;
    isFetchingStorage = true;
    try {
      chrome.storage.local.get([STATE_KEY], (res) => {
        isFetchingStorage = false;
        if (chrome.runtime.lastError) return;
        const st = res?.[STATE_KEY] || { enabled: false, lat: 10.7769, lng: 106.7009, jitter: true };
        lastState = {
          enabled: Boolean(st.enabled),
          lat: finiteOr(st.lat, 10.7769),
          lng: finiteOr(st.lng, 106.7009),
          jitter: st.jitter !== false
        };
        dispatchToPage(lastState);
      });
    } catch {
      isFetchingStorage = false;
      // Ignore invalidated extension context on stale tabs
    }
  }

  establishChannel();
  syncFromStorage();

  try {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && Object.prototype.hasOwnProperty.call(changes, STATE_KEY)) {
        syncFromStorage();
      }
    });
  } catch {
    // Ignore invalidated context
  }
})();
