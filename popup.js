import { QUICK_PRESETS, t, normalizeLang, localizeLocationLabel } from './i18n.js';

let appState = null;
let currentLang = normalizeLang();
let selectedLat = 10.7769;
let selectedLng = 106.7009;
let selectedLabel = localizeLocationLabel('Ho Chi Minh City', currentLang);
let toastTimer = null;
let isBusy = false;

const tr = (key, vars) => t(currentLang, key, vars);

function sendBg(message) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, message: chrome.runtime.lastError.message });
      } else {
        resolve(response || { ok: false });
      }
    });
  });
}

const els = {
  statusChip: document.getElementById('statusChip'),
  statusLabel: document.getElementById('statusLabel'),

  navMap: document.getElementById('navMap'),
  navSaved: document.getElementById('navSaved'),
  navMapText: document.getElementById('navMapText'),
  navSavedText: document.getElementById('navSavedText'),
  savedCountPill: document.getElementById('savedCountPill'),

  tabPanelMap: document.getElementById('tabPanelMap'),
  tabPanelSaved: document.getElementById('tabPanelSaved'),

  mapCanvas: document.getElementById('mapCanvas'),
  mapThemeBtn: document.getElementById('mapThemeBtn'),
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  locateMeBtn: document.getElementById('locateMeBtn'),
  searchBtn: document.getElementById('searchBtn'),
  searchResults: document.getElementById('searchResults'),

  controlDock: document.getElementById('controlDock'),
  locationLabel: document.getElementById('locationLabel'),
  coordsText: document.getElementById('coordsText'),
  bookmarkBtn: document.getElementById('bookmarkBtn'),
  copyCoordsBtn: document.getElementById('copyCoordsBtn'),
  autoReloadWrap: document.getElementById('autoReloadWrap'),
  autoReloadLabel: document.getElementById('autoReloadLabel'),
  autoReloadCheck: document.getElementById('autoReloadCheck'),

  applyBtn: document.getElementById('applyBtn'),
  applyBtnText: document.getElementById('applyBtnText'),
  stopBtn: document.getElementById('stopBtn'),
  stopBtnText: document.getElementById('stopBtnText'),

  // Saved & Settings View
  saveCurrentTitle: document.getElementById('saveCurrentTitle'),
  savePreviewCoords: document.getElementById('savePreviewCoords'),
  saveNameInput: document.getElementById('saveNameInput'),
  savePlaceBtn: document.getElementById('savePlaceBtn'),
  savedListTitle: document.getElementById('savedListTitle'),
  savedTotalHint: document.getElementById('savedTotalHint'),
  savedList: document.getElementById('savedList'),

  settingsTitle: document.getElementById('settingsTitle'),
  jitterTitle: document.getElementById('jitterTitle'),
  jitterDesc: document.getElementById('jitterDesc'),
  jitterCheck: document.getElementById('jitterCheck'),
  autoReloadSettingTitle: document.getElementById('autoReloadSettingTitle'),
  autoReloadSettingDesc: document.getElementById('autoReloadSettingDesc'),
  autoReloadSettingCheck: document.getElementById('autoReloadSettingCheck'),
  privacyFooterText: document.getElementById('privacyFooterText'),

  toast: document.getElementById('toast')
};

// ============================================================================
// LEAFLET + OPENSTREETMAP (100% Free, Zero API Keys)
// ============================================================================
const map = L.map('mapCanvas', {
  zoomControl: false,
  attributionControl: true
}).setView([selectedLat, selectedLng], 13);

L.control.zoom({ position: 'topright' }).addTo(map);
map.attributionControl.setPrefix(false);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap'
}).addTo(map);

function createPinIcon(isFaking) {
  return L.divIcon({
    className: '',
    html: `<div class="gs-pin ${isFaking ? 'faking' : ''}"><div class="gs-pin-ring"></div><div class="gs-pin-dot"></div></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
}

const marker = L.marker([selectedLat, selectedLng], { icon: createPinIcon(false) }).addTo(map);
let radarCircle = null;

function setRadarCircle(lat, lng, visible) {
  if (radarCircle) {
    map.removeLayer(radarCircle);
    radarCircle = null;
  }
  if (visible) {
    radarCircle = L.circle([lat, lng], {
      color: '#30d158',
      weight: 1.5,
      fillColor: '#30d158',
      fillOpacity: 0.14,
      radius: 260
    }).addTo(map);
  }
}

// ============================================================================
// HELPERS
// ============================================================================
function approxSameCoords(lat1, lng1, lat2, lng2) {
  return Math.abs(lat1 - lat2) < 1e-6 && Math.abs(lng1 - lng2) < 1e-6;
}

function showToast(message, type = 'info') {
  els.toast.textContent = message;
  els.toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2500);
}

function reloadActiveTabIfChecked() {
  if (!els.autoReloadCheck.checked) return;
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    const url = tab?.url || '';
    if (tab?.id && /^https?:\/\//i.test(url)) {
      chrome.tabs.reload(tab.id);
    }
  });
}

function isPointSaved(lat, lng) {
  if (!appState?.savedPlaces) return false;
  return appState.savedPlaces.some((p) => Math.abs(p.lat - lat) < 1e-5 && Math.abs(p.lng - lng) < 1e-5);
}

function updateSelectedPoint(lat, lng, label, fly = false, zoom = 14) {
  selectedLat = Number(Math.max(-90, Math.min(90, Number(lat))).toFixed(6));
  selectedLng = Number(Math.max(-180, Math.min(180, Number(lng))).toFixed(6));
  selectedLabel = label || tr('pickedOnMap');

  marker.setLatLng([selectedLat, selectedLng]);
  if (fly) map.flyTo([selectedLat, selectedLng], zoom, { duration: 0.7 });

  const coordStr = `${selectedLat.toFixed(6)}, ${selectedLng.toFixed(6)}`;
  els.locationLabel.textContent = selectedLabel;
  els.coordsText.textContent = coordStr;
  els.savePreviewCoords.textContent = coordStr;
  els.bookmarkBtn.classList.toggle('saved', isPointSaved(selectedLat, selectedLng));
  renderActionButtons();
}

// ============================================================================
// LANGUAGE & NAVIGATION
// ============================================================================
function applyLanguageUI() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });

  els.navMapText.textContent = tr('navMap');
  els.navSavedText.textContent = tr('navSaved');

  els.searchInput.placeholder = tr('searchPlaceholder');
  els.searchBtn.textContent = tr('searchBtn');
  els.locateMeBtn.title = tr('locateMeTitle');
  els.mapThemeBtn.title = tr('mapThemeTitle');
  els.bookmarkBtn.title = tr('bookmarkTitle');
  els.copyCoordsBtn.title = tr('copyCoordsTitle');
  els.autoReloadLabel.textContent = tr('autoReloadLabel');
  els.autoReloadWrap.title = tr('autoReloadTitle');
  els.stopBtnText.textContent = tr('btnStopSpoof');
  els.stopBtn.title = tr('btnStopTitle');

  els.saveCurrentTitle.textContent = tr('saveCurrentTitle');
  els.saveNameInput.placeholder = tr('saveNamePlaceholder');
  els.savePlaceBtn.textContent = tr('btnSavePlace');
  els.savedListTitle.textContent = tr('savedListTitle');
  els.settingsTitle.textContent = tr('settingsTitle');
  els.jitterTitle.textContent = tr('jitterTitle');
  els.jitterDesc.textContent = tr('jitterDesc');
  els.autoReloadSettingTitle.textContent = tr('autoReloadSettingTitle');
  els.autoReloadSettingDesc.textContent = tr('autoReloadSettingDesc');
  els.privacyFooterText.textContent = tr('privacyFooter');

  selectedLabel = localizeLocationLabel(selectedLabel, currentLang);
  els.locationLabel.textContent = selectedLabel;

  if (!els.searchResults.classList.contains('hidden') && !els.searchInput.value.trim()) {
    showQuickCitiesDropdown();
  }

  if (appState) renderState(appState, false);
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = normalizeLang(btn.dataset.lang);
    if (lang === currentLang) return;
    currentLang = lang;
    applyLanguageUI();
    sendBg({ type: 'SET_PREFS', prefs: { lang } });
  });
});

function switchTab(tab) {
  const isMap = tab === 'map';
  els.tabPanelMap.classList.toggle('active', isMap);
  els.tabPanelSaved.classList.toggle('active', !isMap);
  els.navMap.classList.toggle('active', isMap);
  els.navSaved.classList.toggle('active', !isMap);

  if (isMap) {
    setTimeout(() => map.invalidateSize(), 60);
  } else {
    els.savePreviewCoords.textContent = `${selectedLat.toFixed(6)}, ${selectedLng.toFixed(6)}`;
  }
}

els.navMap.addEventListener('click', () => switchTab('map'));
els.navSaved.addEventListener('click', () => switchTab('saved'));

// ============================================================================
// MAP INTERACTIONS & SEARCH
// ============================================================================
map.on('click', (e) => {
  updateSelectedPoint(e.latlng.lat, e.latlng.lng, tr('pickedOnMap'), false);
});

els.mapThemeBtn.addEventListener('click', () => {
  const isDark = els.mapCanvas.classList.toggle('dark-tiles');
  els.mapThemeBtn.classList.toggle('active', isDark);
  sendBg({ type: 'SET_PREFS', prefs: { darkMap: isDark } });
});

function showQuickCitiesDropdown() {
  els.searchResults.innerHTML = '';
  const lbl = document.createElement('div');
  lbl.className = 'dropdown-label';
  lbl.textContent = tr('quickPlacesHeader');
  els.searchResults.appendChild(lbl);

  const wrap = document.createElement('div');
  wrap.className = 'quick-chips-wrap';
  QUICK_PRESETS.forEach((p) => {
    const presetName = p.names[currentLang] || p.names.en;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'quick-chip';
    chip.textContent = presetName;
    chip.addEventListener('click', () => {
      updateSelectedPoint(p.lat, p.lng, presetName, true, 13);
      els.searchResults.classList.add('hidden');
      showToast(tr('placeSelectedToast', { name: presetName }), 'info');
    });
    wrap.appendChild(chip);
  });

  els.searchResults.appendChild(wrap);
  els.searchResults.classList.remove('hidden');
}

function parseDirectCoordinates(text) {
  const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
    return { lat, lng };
  }
  return null;
}

async function performSearch() {
  const query = els.searchInput.value.trim();
  if (!query) {
    showQuickCitiesDropdown();
    return;
  }

  const direct = parseDirectCoordinates(query);
  if (direct) {
    els.searchResults.classList.add('hidden');
    updateSelectedPoint(direct.lat, direct.lng, tr('directCoordLabel'), true, 15);
    showToast(tr('jumpedToCoord'), 'info');
    return;
  }

  els.searchBtn.disabled = true;
  els.searchBtn.textContent = '...';
  els.searchResults.innerHTML = '';
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'search-empty';
  loadingDiv.textContent = tr('searching');
  els.searchResults.appendChild(loadingDiv);
  els.searchResults.classList.remove('hidden');

  try {
    const langParam = currentLang === 'zh' ? 'zh-CN' : currentLang;
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&accept-language=${langParam}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP error');
    const results = await response.json();

    els.searchResults.innerHTML = '';
    if (!Array.isArray(results) || results.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'search-empty';
      emptyDiv.textContent = tr('searchNotFound');
      els.searchResults.appendChild(emptyDiv);
      return;
    }

    results.forEach((place) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-item';
      btn.textContent = place.display_name;
      btn.addEventListener('click', () => {
        const shortName = String(place.display_name || '').split(',')[0].trim();
        updateSelectedPoint(Number(place.lat), Number(place.lon), shortName, true, 15);
        els.searchInput.value = shortName;
        els.clearSearchBtn.classList.remove('hidden');
        els.searchResults.classList.add('hidden');
      });
      els.searchResults.appendChild(btn);
    });
  } catch {
    els.searchResults.innerHTML = '';
    const errDiv = document.createElement('div');
    errDiv.className = 'search-empty';
    errDiv.textContent = tr('searchError');
    els.searchResults.appendChild(errDiv);
  } finally {
    els.searchBtn.disabled = false;
    els.searchBtn.textContent = tr('searchBtn');
  }
}

els.searchBtn.addEventListener('click', performSearch);
els.searchInput.addEventListener('focus', () => {
  if (!els.searchInput.value.trim()) showQuickCitiesDropdown();
});
els.searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') performSearch();
  if (e.key === 'Escape') els.searchResults.classList.add('hidden');
});
els.searchInput.addEventListener('input', () => {
  const empty = els.searchInput.value.trim().length === 0;
  els.clearSearchBtn.classList.toggle('hidden', empty);
  if (empty) showQuickCitiesDropdown();
});
els.clearSearchBtn.addEventListener('click', () => {
  els.searchInput.value = '';
  els.clearSearchBtn.classList.add('hidden');
  showQuickCitiesDropdown();
  els.searchInput.focus();
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.map-search-wrap')) els.searchResults.classList.add('hidden');
});

els.locateMeBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    showToast(tr('locateUnsupported'), 'error');
    return;
  }
  showToast(tr('locatingToast'), 'info');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      updateSelectedPoint(pos.coords.latitude, pos.coords.longitude, tr('realLocLabel'), true, 15);
      showToast(tr('locatedToast'), 'success');
    },
    () => showToast(tr('locateFailedToast'), 'error'),
    { timeout: 6000 }
  );
});

els.copyCoordsBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(`${selectedLat.toFixed(6)}, ${selectedLng.toFixed(6)}`);
    showToast(tr('copiedCoords'), 'success');
  } catch {
    showToast(tr('copyFailed'), 'error');
  }
});

// ============================================================================
// STATE RENDERING & SAVED PLACES
// ============================================================================
function renderActionButtons() {
  if (!appState) return;
  const enabled = appState.enabled;
  const sameAsActive = enabled && approxSameCoords(selectedLat, selectedLng, appState.lat, appState.lng);

  els.stopBtn.classList.toggle('hidden', !enabled);
  if (sameAsActive) {
    els.applyBtn.disabled = true;
    els.applyBtnText.textContent = tr('btnActiveHere');
  } else {
    els.applyBtn.disabled = isBusy;
    els.applyBtnText.textContent = enabled ? tr('btnUpdateSpoof') : tr('btnEnableSpoof');
  }
}

function renderSavedList(places = []) {
  els.savedList.innerHTML = '';
  els.savedTotalHint.textContent = String(places.length);
  els.savedCountPill.textContent = String(places.length);
  els.savedCountPill.classList.toggle('hidden', places.length === 0);

  if (places.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'saved-empty';
    empty.textContent = tr('savedEmpty');
    els.savedList.appendChild(empty);
    return;
  }

  places.forEach((place) => {
    const row = document.createElement('div');
    row.className = 'saved-row';

    const meta = document.createElement('div');
    meta.className = 'saved-meta';

    const displayPlaceName = localizeLocationLabel(place.name, currentLang);
    const nameEl = document.createElement('span');
    nameEl.className = 'saved-name';
    nameEl.textContent = displayPlaceName;

    const coordEl = document.createElement('code');
    coordEl.className = 'saved-coord';
    coordEl.textContent = `${Number(place.lat).toFixed(6)}, ${Number(place.lng).toFixed(6)}`;

    meta.append(nameEl, coordEl);

    const actions = document.createElement('div');
    actions.className = 'saved-actions';

    const useBtn = document.createElement('button');
    useBtn.type = 'button';
    useBtn.className = 'pill-btn';
    useBtn.textContent = tr('btnUsePlace');
    useBtn.addEventListener('click', () => {
      updateSelectedPoint(place.lat, place.lng, displayPlaceName, true, 14);
      switchTab('map');
      showToast(tr('placeSelectedToast', { name: displayPlaceName }), 'info');
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'del-btn';
    delBtn.title = tr('btnDeleteTitle');
    delBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
    delBtn.addEventListener('click', async () => {
      const res = await sendBg({ type: 'DELETE_PLACE', id: place.id });
      if (res.ok && res.state) {
        renderState(res.state, false);
        showToast(tr('toastPlaceDeleted'), 'info');
      }
    });

    actions.append(useBtn, delBtn);
    row.append(meta, actions);
    els.savedList.appendChild(row);
  });
}

function renderState(state, syncMapToState = false) {
  appState = state;

  els.statusChip.classList.toggle('active', state.enabled);
  els.statusLabel.textContent = state.enabled ? tr('statusFaking') : tr('statusReal');
  els.controlDock.classList.toggle('faking', state.enabled);

  els.autoReloadCheck.checked = state.autoReload !== false;
  els.autoReloadSettingCheck.checked = state.autoReload !== false;
  els.jitterCheck.checked = state.jitter !== false;

  els.mapCanvas.classList.toggle('dark-tiles', Boolean(state.darkMap));
  els.mapThemeBtn.classList.toggle('active', Boolean(state.darkMap));

  if (syncMapToState) {
    selectedLat = state.lat;
    selectedLng = state.lng;
    selectedLabel = localizeLocationLabel(state.locationLabel || 'Ho Chi Minh City', currentLang);
    map.setView([selectedLat, selectedLng], state.enabled ? 14 : 13);
    const coordStr = `${selectedLat.toFixed(6)}, ${selectedLng.toFixed(6)}`;
    els.locationLabel.textContent = selectedLabel;
    els.coordsText.textContent = coordStr;
    els.savePreviewCoords.textContent = coordStr;
  }

  marker.setLatLng([selectedLat, selectedLng]);
  marker.setIcon(createPinIcon(state.enabled));
  setRadarCircle(state.lat, state.lng, state.enabled);

  els.bookmarkBtn.classList.toggle('saved', isPointSaved(selectedLat, selectedLng));
  renderSavedList(state.savedPlaces || []);
  renderActionButtons();
}

// ============================================================================
// ACTIONS
// ============================================================================
els.applyBtn.addEventListener('click', async () => {
  if (isBusy) return;
  isBusy = true;
  els.applyBtn.disabled = true;

  try {
    const res = await sendBg({
      type: 'APPLY_SPOOF',
      payload: { lat: selectedLat, lng: selectedLng, locationLabel: selectedLabel }
    });
    if (res.ok && res.state) {
      renderState(res.state, false);
      map.flyTo([selectedLat, selectedLng], Math.max(map.getZoom(), 14), { duration: 0.65 });
      reloadActiveTabIfChecked();
      showToast(tr('toastSpoofOn'), 'success');
    }
  } finally {
    isBusy = false;
    renderActionButtons();
  }
});

els.stopBtn.addEventListener('click', async () => {
  if (isBusy) return;
  isBusy = true;
  els.stopBtn.disabled = true;

  try {
    const res = await sendBg({ type: 'STOP_SPOOF' });
    if (res.ok && res.state) {
      renderState(res.state, false);
      reloadActiveTabIfChecked();
      showToast(tr('toastStopped'), 'info');
    }
  } finally {
    isBusy = false;
    els.stopBtn.disabled = false;
  }
});

async function saveCurrentLocation(customName) {
  const name = (customName || selectedLabel || `${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)}`).trim();
  const res = await sendBg({
    type: 'SAVE_PLACE',
    payload: { name, lat: selectedLat, lng: selectedLng }
  });
  if (res.ok && res.state) {
    renderState(res.state, false);
    showToast(tr('toastPlaceSaved', { name }), 'success');
  }
}

els.bookmarkBtn.addEventListener('click', async () => {
  const existing = (appState?.savedPlaces || []).find(
    (p) => Math.abs(p.lat - selectedLat) < 1e-5 && Math.abs(p.lng - selectedLng) < 1e-5
  );
  if (existing) {
    const res = await sendBg({ type: 'DELETE_PLACE', id: existing.id });
    if (res.ok && res.state) {
      renderState(res.state, false);
      showToast(tr('toastPlaceDeleted'), 'info');
    }
    return;
  }
  await saveCurrentLocation(selectedLabel);
});
els.savePlaceBtn.addEventListener('click', () => {
  saveCurrentLocation(els.saveNameInput.value.trim());
  els.saveNameInput.value = '';
});
els.saveNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') els.savePlaceBtn.click();
});

function setAutoReload(val) {
  els.autoReloadCheck.checked = val;
  els.autoReloadSettingCheck.checked = val;
  sendBg({ type: 'SET_PREFS', prefs: { autoReload: val } });
}

els.autoReloadCheck.addEventListener('change', () => setAutoReload(els.autoReloadCheck.checked));
els.autoReloadSettingCheck.addEventListener('change', () => setAutoReload(els.autoReloadSettingCheck.checked));
els.jitterCheck.addEventListener('change', () => {
  sendBg({ type: 'SET_PREFS', prefs: { jitter: els.jitterCheck.checked } });
});

// ============================================================================
// BOOTSTRAP
// ============================================================================
async function init() {
  const res = await sendBg({ type: 'GET_STATE' });
  if (res.ok && res.state) {
    if (res.state.lang) currentLang = normalizeLang(res.state.lang);
    applyLanguageUI();
    renderState(res.state, true);
  } else {
    applyLanguageUI();
  }
}

init();
