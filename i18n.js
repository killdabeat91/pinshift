export const SUPPORTED_LANGS = ['vi', 'en', 'zh'];

export const QUICK_PRESETS = [
  { names: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City', zh: '胡志明市' }, lat: 10.7769, lng: 106.7009 },
  { names: { vi: 'Hà Nội', en: 'Hanoi', zh: '河内' }, lat: 21.0285, lng: 105.8542 },
  { names: { vi: 'Đà Nẵng', en: 'Da Nang', zh: '岘港' }, lat: 16.0544, lng: 108.2022 },
  { names: { vi: 'Tokyo', en: 'Tokyo', zh: '东京' }, lat: 35.6762, lng: 139.6503 },
  { names: { vi: 'Singapore', en: 'Singapore', zh: '新加坡' }, lat: 1.3521, lng: 103.8198 },
  { names: { vi: 'Thượng Hải', en: 'Shanghai', zh: '上海' }, lat: 31.2304, lng: 121.4737 },
  { names: { vi: 'New York', en: 'New York', zh: '纽约' }, lat: 40.7128, lng: -74.0060 },
  { names: { vi: 'London', en: 'London', zh: '伦敦' }, lat: 51.5074, lng: -0.1278 }
];

export const TRANSLATIONS = {
  vi: {
    statusReal: 'GPS Thật',
    statusFaking: 'Đang Fake',
    navMap: 'Bản đồ',
    navSaved: 'Đã lưu',

    searchPlaceholder: 'Tìm địa điểm hoặc dán tọa độ lat, lng...',
    searchBtn: 'Tìm',
    searching: 'Đang tìm địa điểm...',
    searchNotFound: 'Không tìm thấy địa điểm. Thử gõ ngắn hơn hoặc dán tọa độ.',
    searchError: 'Lỗi kết nối khi tìm kiếm địa điểm.',
    quickPlacesHeader: 'Thành phố nhanh · hoặc dán trực tiếp tọa độ lat, lng',

    locateMeTitle: 'Lấy vị trí thật hiện tại',
    locatingToast: 'Đang xác định vị trí thật...',
    locatedToast: 'Đã đưa bản đồ về vị trí thật.',
    locateFailedToast: 'Không thể lấy vị trí thật (kiểm tra quyền định vị).',
    locateUnsupported: 'Trình duyệt không hỗ trợ định vị.',
    mapThemeTitle: 'Chuyển bản đồ Sáng / Tối',
    copyCoordsTitle: 'Sao chép tọa độ',
    bookmarkTitle: 'Lưu địa điểm này vào danh sách',
    copiedCoords: 'Đã sao chép tọa độ',
    copyFailed: 'Không thể sao chép tự động.',

    autoReloadLabel: 'Tự F5 tab',
    autoReloadTitle: 'Tự động tải lại tab đang mở ngay khi bật/tắt GPS',
    pickedOnMap: 'Điểm chọn trên bản đồ',
    directCoordLabel: 'Tọa độ nhập trực tiếp',
    realLocLabel: 'Vị trí thật hiện tại',
    jumpedToCoord: 'Đã di chuyển tới tọa độ vừa dán.',
    placeSelectedToast: 'Đã chọn {name}. Bấm "Bật Fake GPS" để áp dụng.',

    btnEnableSpoof: 'Bật Fake GPS',
    btnUpdateSpoof: 'Áp dụng vị trí mới',
    btnActiveHere: 'Đang Fake tại đây',
    btnStopSpoof: 'Tắt',
    btnStopTitle: 'Tắt Fake & quay về GPS thật',
    toastSpoofOn: 'Đã bật Fake GPS!',
    toastAlreadyHere: 'Vị trí này đang được giả lập.',
    toastStopped: 'Đã tắt Fake GPS · Khôi phục vị trí thật.',

    // Saved & Settings View
    saveCurrentTitle: 'Lưu tọa độ đang chọn',
    saveNamePlaceholder: 'Đặt tên gợi nhớ (VD: Văn phòng Q1, Tokyo Test)...',
    btnSavePlace: 'Lưu điểm',
    toastPlaceSaved: 'Đã lưu "{name}" vào danh sách.',
    toastPlaceDeleted: 'Đã xóa địa điểm đã lưu.',

    savedListTitle: 'Địa điểm đã lưu',
    savedEmpty: 'Chưa có địa điểm nào. Chọn 1 vị trí trên bản đồ rồi bấm biểu tượng sao ★ hoặc lưu nhanh ở trên.',
    btnUsePlace: 'Chọn',
    btnDeleteTitle: 'Xóa',

    settingsTitle: 'Tùy chọn giả lập',
    jitterTitle: 'Sai số GPS tự nhiên (±4m)',
    jitterDesc: 'Dao động nhẹ tọa độ & độ chính xác (11–25m) như cảm biến GPS thật.',
    autoReloadSettingTitle: 'Tự động tải lại tab hiện tại',
    autoReloadSettingDesc: 'Làm mới trang đang mở ngay sau khi bật hoặc tắt Fake GPS.',

    privacyFooter: '100% Miễn phí · Hoạt động cục bộ trên trình duyệt · Không thu thập hay gửi dữ liệu người dùng.'
  },

  en: {
    statusReal: 'Real GPS',
    statusFaking: 'Spoofing',
    navMap: 'Map',
    navSaved: 'Saved',

    searchPlaceholder: 'Search place or paste lat, lng...',
    searchBtn: 'Search',
    searching: 'Searching places...',
    searchNotFound: 'No location found. Try a shorter query or paste coordinates.',
    searchError: 'Network error while searching.',
    quickPlacesHeader: 'Quick cities · or paste lat, lng coordinates directly',

    locateMeTitle: 'Locate my real position',
    locatingToast: 'Detecting real location...',
    locatedToast: 'Centered map on your real location.',
    locateFailedToast: 'Could not get real location.',
    locateUnsupported: 'Geolocation is not supported.',
    mapThemeTitle: 'Toggle Light / Dark map',
    copyCoordsTitle: 'Copy coordinates',
    bookmarkTitle: 'Save this location',
    copiedCoords: 'Coordinates copied',
    copyFailed: 'Could not copy automatically.',

    autoReloadLabel: 'Auto reload',
    autoReloadTitle: 'Reload active tab automatically when toggling GPS',
    pickedOnMap: 'Map pin',
    directCoordLabel: 'Direct coordinates',
    realLocLabel: 'Current real location',
    jumpedToCoord: 'Moved pin to pasted coordinates.',
    placeSelectedToast: 'Selected {name}. Click "Enable Fake GPS" to apply.',

    btnEnableSpoof: 'Enable Fake GPS',
    btnUpdateSpoof: 'Apply New Location',
    btnActiveHere: 'Active Here',
    btnStopSpoof: 'Stop',
    btnStopTitle: 'Stop spoofing & restore real GPS',
    toastSpoofOn: 'Fake GPS enabled!',
    toastAlreadyHere: 'Already spoofing this exact coordinate.',
    toastStopped: 'Fake GPS disabled · Real location restored.',

    saveCurrentTitle: 'Save selected coordinate',
    saveNamePlaceholder: 'Label (e.g. Office, Tokyo QA, NY Test)...',
    btnSavePlace: 'Save',
    toastPlaceSaved: 'Saved "{name}" to favorites.',
    toastPlaceDeleted: 'Removed saved location.',

    savedListTitle: 'Saved Locations',
    savedEmpty: 'No saved locations yet. Pick a point on the map and click ★ or save it above.',
    btnUsePlace: 'Select',
    btnDeleteTitle: 'Delete',

    settingsTitle: 'Spoofing Preferences',
    jitterTitle: 'Natural GPS drift (±4m)',
    jitterDesc: 'Adds subtle realistic coordinate & accuracy variation (11–25m).',
    autoReloadSettingTitle: 'Auto-reload active tab',
    autoReloadSettingDesc: 'Refreshes the current page right after toggling Fake GPS.',

    privacyFooter: '100% Free · Runs locally in your browser · Zero tracking or personal data collection.'
  },

  zh: {
    statusReal: '真实定位',
    statusFaking: '模拟定位中',
    navMap: '地图',
    navSaved: '收藏',

    searchPlaceholder: '搜索地点或粘贴经纬度 lat, lng...',
    searchBtn: '搜索',
    searching: '正在搜索地点...',
    searchNotFound: '未找到地点，请缩短关键词或直接粘贴经纬度。',
    searchError: '网络连接失败。',
    quickPlacesHeader: '快捷城市 · 或直接粘贴 lat, lng 坐标',

    locateMeTitle: '定位当前真实位置',
    locatingToast: '正在获取真实位置...',
    locatedToast: '地图已定位到真实位置。',
    locateFailedToast: '无法获取真实位置。',
    locateUnsupported: '浏览器不支持定位。',
    mapThemeTitle: '切换浅色 / 深色地图',
    copyCoordsTitle: '复制坐标',
    bookmarkTitle: '收藏当前坐标',
    copiedCoords: '已复制坐标',
    copyFailed: '无法自动复制。',

    autoReloadLabel: '自动刷新',
    autoReloadTitle: '切换 GPS 状态后自动刷新当前页面',
    pickedOnMap: '地图标点',
    directCoordLabel: '直接输入坐标',
    realLocLabel: '当前真实位置',
    jumpedToCoord: '已跳转到指定坐标。',
    placeSelectedToast: '已选择 {name}，点击“开启虚拟定位”生效。',

    btnEnableSpoof: '开启虚拟定位',
    btnUpdateSpoof: '应用新位置',
    btnActiveHere: '当前已开启',
    btnStopSpoof: '关闭',
    btnStopTitle: '关闭模拟并恢复真实定位',
    toastSpoofOn: '已开启虚拟定位！',
    toastAlreadyHere: '当前已在此坐标模拟。',
    toastStopped: '已关闭虚拟定位，恢复真实位置。',

    saveCurrentTitle: '收藏当前选定坐标',
    saveNamePlaceholder: '输入备注名称（例：办公室、东京测试）...',
    btnSavePlace: '保存',
    toastPlaceSaved: '已收藏“{name}”。',
    toastPlaceDeleted: '已删除收藏地点。',

    savedListTitle: '已收藏地点',
    savedEmpty: '暂无收藏地点。在地图上选点后点击 ★ 或在上方输入名称保存。',
    btnUsePlace: '选择',
    btnDeleteTitle: '删除',

    settingsTitle: '模拟设置',
    jitterTitle: '自然 GPS 微漂移 (±4m)',
    jitterDesc: '轻微波动坐标与精度 (11–25m)，更贴近真实 GPS 传感器。',
    autoReloadSettingTitle: '切换后自动刷新当前标签页',
    autoReloadSettingDesc: '开启或关闭虚拟定位后立即刷新当前网页。',

    privacyFooter: '100% 免费 · 纯本地运行 · 不收集或上传任何个人数据。'
  }
};

export function normalizeLang(lang) {
  if (SUPPORTED_LANGS.includes(lang)) return lang;
  const nav = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en').toLowerCase();
  if (nav.startsWith('vi')) return 'vi';
  if (nav.startsWith('zh')) return 'zh';
  return 'en';
}

export function t(lang, key, vars = {}) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replaceAll(`{${k}}`, String(v));
  }
  return text;
}

const SYSTEM_LABEL_KEYS = ['pickedOnMap', 'directCoordLabel', 'realLocLabel'];

export function localizeLocationLabel(label, lang) {
  const clean = typeof label === 'string' ? label.trim() : '';
  if (!clean) return t(lang, 'pickedOnMap');

  for (const key of SYSTEM_LABEL_KEYS) {
    for (const l of SUPPORTED_LANGS) {
      if (TRANSLATIONS[l][key] === clean) {
        return t(lang, key);
      }
    }
  }

  for (const preset of QUICK_PRESETS) {
    if (Object.values(preset.names).includes(clean)) {
      return preset.names[lang] || preset.names.en;
    }
  }

  return clean;
}
