const STATE_KEY = 'gs_state';

const DEFAULT_STATE = {
  enabled: false,
  lat: 10.7769,
  lng: 106.7009,
  locationLabel: 'Ho Chi Minh City',
  jitter: true,
  autoReload: true,
  darkMap: false,
  lang: '',
  savedPlaces: []
};

function normalizeLatLng(lat, lng) {
  if (lat === null || lat === undefined || lat === '' || lng === null || lng === undefined || lng === '') {
    return { lat: DEFAULT_STATE.lat, lng: DEFAULT_STATE.lng };
  }
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) {
    return { lat: DEFAULT_STATE.lat, lng: DEFAULT_STATE.lng };
  }
  return {
    lat: Number(Math.max(-90, Math.min(90, nLat)).toFixed(6)),
    lng: Number(Math.max(-180, Math.min(180, nLng)).toFixed(6))
  };
}

function getState() {
  return new Promise((resolve) => {
    chrome.storage.local.get([STATE_KEY], (res) => {
      const stored = res?.[STATE_KEY];
      if (!stored || typeof stored !== 'object') {
        resolve({ ...DEFAULT_STATE });
        return;
      }
      const coords = normalizeLatLng(stored.lat, stored.lng);
      resolve({
        ...DEFAULT_STATE,
        ...stored,
        lat: coords.lat,
        lng: coords.lng,
        enabled: Boolean(stored.enabled),
        jitter: stored.jitter !== undefined ? Boolean(stored.jitter) : true,
        autoReload: stored.autoReload !== undefined ? Boolean(stored.autoReload) : true,
        darkMap: Boolean(stored.darkMap),
        savedPlaces: Array.isArray(stored.savedPlaces) ? stored.savedPlaces.slice(0, 50) : []
      });
    });
  });
}

async function saveState(patch) {
  const current = await getState();
  const merged = { ...current, ...patch };
  const coords = normalizeLatLng(merged.lat, merged.lng);
  const clean = {
    enabled: Boolean(merged.enabled),
    lat: coords.lat,
    lng: coords.lng,
    locationLabel: typeof merged.locationLabel === 'string' ? merged.locationLabel.trim().slice(0, 100) : '',
    jitter: Boolean(merged.jitter),
    autoReload: Boolean(merged.autoReload),
    darkMap: Boolean(merged.darkMap),
    lang: typeof merged.lang === 'string' ? merged.lang : '',
    savedPlaces: Array.isArray(merged.savedPlaces) ? merged.savedPlaces.slice(0, 50) : []
  };

  await new Promise((resolve) => {
    chrome.storage.local.set({ [STATE_KEY]: clean }, resolve);
  });
  await updateBadge(clean.enabled);
  return clean;
}

async function updateBadge(enabled) {
  try {
    if (enabled) {
      await chrome.action.setBadgeText({ text: 'ON' });
      await chrome.action.setBadgeBackgroundColor({ color: '#30d158' });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ color: '#000000' });
      }
    } else {
      await chrome.action.setBadgeText({ text: '' });
    }
  } catch {
    // Ignore if badge API unavailable
  }
}

async function syncBadgeFromStorage() {
  const state = await getState();
  await updateBadge(state.enabled);
}

// Cleanup legacy v1/v2 keys on install/update so user storage stays spotless
chrome.runtime.onInstalled.addListener(async () => {
  try {
    chrome.storage.local.remove([
      'gs_state_v2',
      'gs_prefs_v2',
      'gs_pending_orders_v2',
      'gs_pending_order_v2',
      'trialsLeft',
      'isPro',
      'enabled',
      'lat',
      'lng'
    ]);
    chrome.storage.sync?.remove?.(['gs_sync_v2']);
  } catch {
    // Ignore storage cleanup issues
  }
  await syncBadgeFromStorage();
});

chrome.runtime.onStartup.addListener(() => {
  syncBadgeFromStorage();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return false;

  const handle = async () => {
    switch (message.type) {
      case 'GET_STATE':
        return { ok: true, state: await getState() };

      case 'APPLY_SPOOF': {
        const { lat, lng, locationLabel } = message.payload || {};
        const state = await saveState({
          enabled: true,
          lat,
          lng,
          locationLabel
        });
        return { ok: true, state };
      }

      case 'STOP_SPOOF': {
        const state = await saveState({ enabled: false });
        return { ok: true, state };
      }

      case 'SET_PREFS': {
        const allowed = {};
        const p = message.prefs || {};
        if (typeof p.autoReload === 'boolean') allowed.autoReload = p.autoReload;
        if (typeof p.darkMap === 'boolean') allowed.darkMap = p.darkMap;
        if (typeof p.jitter === 'boolean') allowed.jitter = p.jitter;
        if (typeof p.lang === 'string') allowed.lang = p.lang;
        const state = await saveState(allowed);
        return { ok: true, state };
      }

      case 'SAVE_PLACE': {
        const { name, lat, lng } = message.payload || {};
        const coords = normalizeLatLng(lat, lng);
        const label = String(name || `${coords.lat}, ${coords.lng}`).trim().slice(0, 60);
        const current = await getState();
        const filtered = current.savedPlaces.filter(
          (item) => !(Math.abs(item.lat - coords.lat) < 1e-5 && Math.abs(item.lng - coords.lng) < 1e-5)
        );
        const nextList = [
          {
            id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            name: label,
            lat: coords.lat,
            lng: coords.lng
          },
          ...filtered
        ].slice(0, 50);
        const state = await saveState({ savedPlaces: nextList });
        return { ok: true, state };
      }

      case 'DELETE_PLACE': {
        const id = String(message.id || '');
        const current = await getState();
        const nextList = current.savedPlaces.filter((item) => item.id !== id);
        const state = await saveState({ savedPlaces: nextList });
        return { ok: true, state };
      }

      default:
        return { ok: false, message: 'Unknown action' };
    }
  };

  handle()
    .then((res) => sendResponse(res))
    .catch((err) => sendResponse({ ok: false, message: err?.message || 'Internal error' }));

  return true;
});
