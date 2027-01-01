// Every text lives next to its translation: L('English', 'Español'). English is the default.
const KEY = 'spotirust.language';
export const LANGUAGES = [{ id: 'en', label: 'English' }, { id: 'es', label: 'Español' }];
export const LANGUAGE = localStorage.getItem(KEY) === 'es' ? 'es' : 'en';
export const LOCALE = LANGUAGE;
export const L = (en, es) => (LANGUAGE === 'es' ? es : en);

document.documentElement.lang = LANGUAGE;
// The tray player lives in its own window: it reloads when the main one changes language.
window.addEventListener('storage', (event) => { if (event.key === KEY) location.reload(); });

// Texts are read once, when each module loads, so a new language restarts the interface.
export function setLanguage(id) {
  if (id === LANGUAGE) return;
  localStorage.setItem(KEY, id);
  location.reload();
}
