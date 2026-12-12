// save-run.js — persist an in-progress climb so closing the tab never ends a run.
const SAVE_KEY = 'tide-lantern-run-v1';
const SETTINGS_KEY = 'tide-lantern-settings-v1';

export function saveRunToBrowser(run) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(run)); } catch { /* private mode */ }
}
export function loadRunFromBrowser() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
export function clearSavedRun() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}
export function saveSettings(settings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* ignore */ }
}
export function loadSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; }
}
