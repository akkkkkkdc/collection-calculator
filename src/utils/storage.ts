// 本地存储工具 - 用于保存默认均格设置

const STORAGE_KEY = 'collection_calc_settings';

export interface AppSettings {
  blueDefaultAvgGrid: number;
  redDefaultAvgGrid: number;
}

export const defaultSettings: AppSettings = {
  blueDefaultAvgGrid: 3.5,
  redDefaultAvgGrid: 5.0,
};

export function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaultSettings, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.warn('Failed to load settings:', e);
  }
  return defaultSettings;
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings:', e);
  }
}
