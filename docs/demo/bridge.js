import { native } from './account.js';
window.__platform = 'windows';
const lang = new URLSearchParams(location.search).get('lang');
// The demo never remembers: every visit starts at home, in the language of the page.
localStorage.removeItem('spotirust.lastRoute');
if (!sessionStorage.spotinikDemo && /^(en|es)$/.test(lang)) localStorage.setItem('spotirust.language', lang);
sessionStorage.spotinikDemo = '1';
window.ipc = { postMessage(text) { const message = JSON.parse(text); const reply = native(message, true); if (message.id && reply !== undefined) setTimeout(() => window.__native.resolve(message.id, reply), 15); } };
