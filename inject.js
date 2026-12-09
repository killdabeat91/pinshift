(() => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return;

  const HANDSHAKE_ATTR = 'data-__gs_ch';
  const STARTUP_WAIT_MS = 500;

  let spoofConfig = { enabled: false, lat: 10.7769, lng: 106.7009, jitter: true };
  let isConfigLoaded = false;

  const pendingGetCalls = [];
  const activeWatchers = new Map();
  let fakeWatchCounter = 10000;

  const geo = navigator.geolocation;
  const originalGetCurrentPosition = geo.getCurrentPosition.bind(geo);
  const originalWatchPosition = geo.watchPosition.bind(geo);
  const originalClearWatch = geo.clearWatch.bind(geo);

  function finiteOr(val, fallback) {
    if (val === null || val === undefined || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function createFakePosition() {
    let lat = finiteOr(spoofConfig.lat, 10.7769);
    let lng = finiteOr(spoofConfig.lng, 106.7009);
    let accuracy = 15;

    // Optional natural GPS micro-drift (±4m) for realistic sensor readings
    if (spoofConfig.jitter) {
      lat = Number(Math.max(-90, Math.min(90, lat + (Math.random() - 0.5) * 0.00008)).toFixed(6));
      lng = Number(Math.max(-180, Math.min(180, lng + (Math.random() - 0.5) * 0.00008)).toFixed(6));
      accuracy = Math.round(11 + Math.random() * 14);
    }

    const coords = {
      latitude: lat,
      longitude: lng,
      accuracy,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON() {
        return {
          latitude: this.latitude,
          longitude: this.longitude,
          accuracy: this.accuracy,
          altitude: this.altitude,
          altitudeAccuracy: this.altitudeAccuracy,
          heading: this.heading,
          speed: this.speed
        };
      }
    };

    return {
      coords,
      timestamp: Date.now(),
      toJSON() {
        return {
          coords: coords.toJSON(),
          timestamp: this.timestamp
        };
      }
    };
  }

  function safeInvoke(fn, arg) {
    if (typeof fn !== 'function') return;
    try {
      fn(arg);
    } catch {
      // Do not break other geolocation watchers if page callback throws
    }
  }

  function flushPendingCalls() {
    while (pendingGetCalls.length > 0) {
      const call = pendingGetCalls.shift();
      if (spoofConfig.enabled) {
        safeInvoke(call.success, createFakePosition());
      } else {
        originalGetCurrentPosition(call.success, call.error, call.options);
      }
    }

    activeWatchers.forEach((watcher) => {
      if (!watcher.started) {
        watcher.started = true;
        if (spoofConfig.enabled) {
          safeInvoke(watcher.success, createFakePosition());
        } else {
          watcher.realId = originalWatchPosition(watcher.success, watcher.error, watcher.options);
        }
      }
    });
  }

  function applyConfigUpdate(detail) {
    if (!detail || typeof detail !== 'object') return;
    const prevEnabled = spoofConfig.enabled;
    const wasLoaded = isConfigLoaded;

    spoofConfig = {
      enabled: Boolean(detail.enabled),
      lat: Math.max(-90, Math.min(90, finiteOr(detail.lat, 10.7769))),
      lng: Math.max(-180, Math.min(180, finiteOr(detail.lng, 106.7009))),
      jitter: detail.jitter !== false
    };
    isConfigLoaded = true;

    if (!wasLoaded) {
      flushPendingCalls();
      return;
    }

    activeWatchers.forEach((watcher) => {
      if (spoofConfig.enabled) {
        if (watcher.realId !== null) {
          originalClearWatch(watcher.realId);
          watcher.realId = null;
        }
        safeInvoke(watcher.success, createFakePosition());
      } else if (prevEnabled && !spoofConfig.enabled) {
        watcher.realId = originalWatchPosition(watcher.success, watcher.error, watcher.options);
      }
    });
  }

  function establishPrivateChannel() {
    const root = document.documentElement;
    if (!root) return;

    const existing = root.getAttribute(HANDSHAKE_ATTR);
    if (existing) {
      root.removeAttribute(HANDSHAKE_ATTR);
      window.addEventListener(existing, (e) => applyConfigUpdate(e.detail));
      window.dispatchEvent(new CustomEvent(`${existing}:ready`));
      return;
    }

    const token =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `__gs_ev_${crypto.randomUUID()}`
        : `__gs_ev_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;

    window.addEventListener(token, (e) => applyConfigUpdate(e.detail));
    root.setAttribute(HANDSHAKE_ATTR, token);
  }

  establishPrivateChannel();

  setTimeout(() => {
    if (!isConfigLoaded) {
      isConfigLoaded = true;
      flushPendingCalls();
    }
  }, STARTUP_WAIT_MS);

  geo.getCurrentPosition = function (success, error, options) {
    if (!isConfigLoaded) {
      pendingGetCalls.push({ success, error, options });
      return;
    }
    if (spoofConfig.enabled) {
      safeInvoke(success, createFakePosition());
    } else {
      originalGetCurrentPosition(success, error, options);
    }
  };

  geo.watchPosition = function (success, error, options) {
    const id = ++fakeWatchCounter;
    if (!isConfigLoaded) {
      activeWatchers.set(id, { success, error, options, realId: null, started: false });
      return id;
    }

    if (spoofConfig.enabled) {
      activeWatchers.set(id, { success, error, options, realId: null, started: true });
      safeInvoke(success, createFakePosition());
    } else {
      const realId = originalWatchPosition(success, error, options);
      activeWatchers.set(id, { success, error, options, realId, started: true });
    }
    return id;
  };

  geo.clearWatch = function (id) {
    const watcher = activeWatchers.get(id);
    if (watcher) {
      if (watcher.realId !== null) originalClearWatch(watcher.realId);
      activeWatchers.delete(id);
    } else {
      originalClearWatch(id);
    }
  };
})();
