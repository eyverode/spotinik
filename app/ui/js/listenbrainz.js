import { L } from './i18n.js';
// ListenBrainz : écoutes envoyées pendant la lecture, et historique importé puis fusionné avec celui de l'app.
// Chaque utilisateur relie son propre compte avec le jeton de son profil : rien ne passe par un compte commun.
import { request, send, log } from './bridge.js';
import { likedLibrary } from './liked-library.js';
import * as player from './player.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { openDialog, notify } from './menu.js';
import { onScrobble, setExternalHistory, dayOf } from './history.js';
import { onLikedChange } from './actions.js';

const PREFS_KEY = 'spotirust.listenbrainz';
const HISTORY_KEY = 'listenbrainz-history';
const IMPORT_PAGES = 20;
const SYNC_EVERY_MS = 6 * 60 * 60 * 1000;
const SYNC_DELAY_MS = 30000;
const MAX_TRACKS = 5000;
const MAX_TEXT = 160;
const PROBLEM_CHECK_MS = 5000;
const LOVED_SEED_KEY = 'listenbrainz-loved-seed';
const LOVED_SEED_COUNT = 100;
const LOVED_SEED_DELAY_MS = 90000;
const RECO_SEEN_KEY = 'listenbrainz-reco-seen';
const RECO_CHECK_DELAY_MS = 120000;

// Message commun aux réglages et à l'alerte : ListenBrainz refuse les écoutes tant que l'adresse e-mail du compte n'est pas vérifiée.
export function problemText(problem) {
  if (!problem) return '';
  if (/email/i.test(problem)) return L('ListenBrainz refuses your listens: your account’s email isn’t verified. Verify it at musicbrainz.org/account/edit; if the email doesn’t arrive, write to support@metabrainz.org.', 'ListenBrainz rechaza tus escuchas: el correo de tu cuenta no está verificado. Verifícalo en musicbrainz.org/account/edit; si el mensaje no llega, escribe a support@metabrainz.org.');
  return L(`ListenBrainz refuses your listens: ${problem}`, `ListenBrainz rechaza tus escuchas: ${problem}`);
}

const clip = (value) => (typeof value === 'string' ? value.slice(0, MAX_TEXT) : '');
const keyOf = (artist, name) => `${artist.split(', ')[0].toLowerCase()}\u0001${name.toLowerCase()}`;

export function readListenbrainzPrefs() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null');
    return { scrobble: stored?.scrobble !== false };
  } catch {
    return { scrobble: true };
  }
}

export function writeListenbrainzPrefs(patch) {
  const prefs = { ...readListenbrainzPrefs(), ...patch };
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  return prefs;
}

let account = { user: null };
export const listenbrainzState = async () => {
  account = await request('listenbrainz_state');
  return account;
};
export const linkListenbrainz = async (token) => {
  const reply = await request('listenbrainz_link', { token });
  if (!reply?.error) account = reply;
  return reply;
};
export function logoutListenbrainz() {
  send('listenbrainz_logout');
  account = { user: null };
}
export const openTokenPage = () => send('listenbrainz_settings_page');

function asScrobble(track, timestamp = 0) {
  return {
    artist: track.artists?.[0]?.name ?? '',
    track: track.name ?? '',
    album: track.album?.name ?? '',
    duration: Math.round((track.duration_ms ?? 0) / 1000),
    timestamp,
    uri: track.uri ?? '',
  };
}

const ready = (track) => account.user && readListenbrainzPrefs().scrobble && track?.type !== 'episode' && track?.artists?.[0]?.name && track?.name;

// Historique agrégé : par titre (nombre d'écoutes, dernière écoute) et par jour, pour fusion dans les statistiques.
let history = { tracks: {}, days: {}, first: 0, newest: 0 };

async function loadHistory() {
  const stored = await request('store_get', { key: HISTORY_KEY });
  if (stored && typeof stored === 'object' && stored.tracks && stored.days) history = { first: 0, newest: 0, ...stored };
  setExternalHistory(history);
}

function addPlays(plays) {
  for (const play of plays) {
    const artist = clip(play.artist);
    const name = clip(play.name);
    if (!artist || !name || !Number.isFinite(play.at)) continue;
    const entry = history.tracks[keyOf(artist, name)] ??= { n: 0, last: 0, name, artist };
    entry.n += 1;
    entry.last = Math.max(entry.last, play.at);
    const day = dayOf(new Date(play.at * 1000));
    history.days[day] = (history.days[day] ?? 0) + 1;
    history.first = history.first ? Math.min(history.first, play.at) : play.at;
  }
  const keys = Object.keys(history.tracks);
  if (keys.length > MAX_TRACKS) {
    for (const key of keys.sort((first, second) => history.tracks[first].n - history.tracks[second].n).slice(0, keys.length - MAX_TRACKS)) delete history.tracks[key];
  }
}

let syncing = null;

// Remonte le temps page par page (1 000 écoutes chacune) jusqu'à la dernière écoute déjà importée ; la première fois, 20 000 au plus.
export function syncListenbrainz(onProgress = () => {}) {
  syncing ??= (async () => {
    const known = history.newest;
    let before = 0;
    let newest = known;
    let added = 0;
    for (let page = 1; page <= IMPORT_PAGES; page++) {
      const reply = await request('listenbrainz_recent', { before });
      if (reply?.error) throw new Error(`ListenBrainz: ${reply.error}`);
      const tracks = reply.tracks ?? [];
      const fresh = tracks.filter((play) => play.at > known);
      addPlays(fresh);
      added += fresh.length;
      for (const play of fresh) newest = Math.max(newest, play.at);
      onProgress(added, page);
      if (tracks.length === 0 || fresh.length < tracks.length) break;
      before = Math.min(...tracks.map((play) => play.at));
    }
    history.newest = newest;
    history.syncedAt = Date.now();
    send('store_put', { key: HISTORY_KEY, value: history });
    setExternalHistory(history);
    log(`listenbrainz : ${added} écoutes importées`);
    return added;
  })().finally(() => {
    syncing = null;
  });
  return syncing;
}

export function forgetListenbrainzHistory() {
  history = { tracks: {}, days: {}, first: 0, newest: 0 };
  send('store_put', { key: HISTORY_KEY, value: null });
  setExternalHistory(history);
}

export const listenbrainzSyncedAt = () => history.syncedAt ?? 0;
export const listenbrainzHistorySize = () => Object.values(history.tracks).reduce((sum, entry) => sum + entry.n, 0);

const sync = () => syncListenbrainz().catch((error) => log(`listenbrainz : import en échec (${error.message})`));

// Link dialog, opened from the settings only.
export async function askListenbrainzLink() {
  const values = await openDialog({
    title: L('Connect your ListenBrainz account', 'Conecta tu cuenta de ListenBrainz'),
    message: L('ListenBrainz keeps all your listens, including the ones from your phone, and merges them with Spotinik’s stats. It’s free: create an account, copy the token from your settings page and paste it here. It stays in this device’s password vault.', 'ListenBrainz guarda todas tus escuchas, también las del teléfono, y las une con las estadísticas de Spotinik. Es gratis: crea una cuenta, copia el token de tu página de ajustes y pégalo aquí. Se queda en el almacén de contraseñas de este dispositivo.'),
    fields: [{ name: 'token', label: L('ListenBrainz token', 'Token de ListenBrainz'), required: true, maxLength: 64 }],
    body: el('button', { class: 'dialog-link', attrs: { type: 'button' }, on: { click: openTokenPage } }, [icon('link', 14), el('span', { text: L('Open the token page', 'Abrir la página del token') })]),
    confirmLabel: L('Connect', 'Conectar'),
  });
  if (!values) return null;
  const reply = await linkListenbrainz(values.token);
  if (reply?.error) {
    notify(reply.error);
    return reply;
  }
  notify(L(`Connected as ${reply.user}`, `Conectado como ${reply.user}`));
  sync();
  if (reply.problem) {
    warned = false;
    setTimeout(warnOnce, DIALOG_SETTLE_MS);
  }
  return reply;
}

let started = false;
let warned = false;
const DIALOG_SETTLE_MS = 450;

// Bilan des likes envoyés, montré dans les réglages : { at, sent, unknown, since } (un ancien enregistrement ne garde que la date).
export async function lovedStats() {
  const stored = await request('store_get', { key: LOVED_SEED_KEY });
  if (typeof stored === 'number') return { at: stored, sent: null, unknown: null, since: 0 };
  return stored && typeof stored === 'object' ? { since: 0, ...stored } : null;
}

export const listenbrainzRecommendations = () => request('listenbrainz_recommendations');
export const openListenbrainzPlaylist = (playlist) => send('listenbrainz_open_playlist', { playlist });

// Prévient une seule fois, le jour où ListenBrainz a calculé ses premières playlists.
async function announceRecommendations() {
  if (!account.user || await request('store_get', { key: RECO_SEEN_KEY })) return;
  const { playlists = [] } = await listenbrainzRecommendations();
  if (playlists.length === 0) return;
  send('store_put', { key: RECO_SEEN_KEY, value: Date.now() });
  notify(L('Your first ListenBrainz recommendations are ready', 'Tus primeras recomendaciones de ListenBrainz están listas'));
}

const lovedOf = (track) => ({ artist: track?.artists?.[0]?.name ?? '', track: track?.name ?? '' });

// Les likes nourrissent les recommandations de ListenBrainz : les 100 derniers une fois, puis chaque nouveau.
async function seedLoved() {
  await listenbrainzState();
  if (!account.user || account.problem || await request('store_get', { key: LOVED_SEED_KEY })) return;
  const liked = (await likedLibrary()) ?? [];
  const latest = [...liked].sort((first, second) => String(second.added_at ?? '').localeCompare(String(first.added_at ?? ''))).slice(0, LOVED_SEED_COUNT);
  if (latest.length === 0) return;
  const reply = await request('listenbrainz_love', { tracks: latest.map(lovedOf), loved: true });
  if (reply?.error) {
    log(`listenbrainz : likes non envoyés (${reply.error.slice(0, 40)})`);
    return;
  }
  send('store_put', { key: LOVED_SEED_KEY, value: { at: Date.now(), sent: reply.sent, unknown: reply.unknown, since: 0 } });
  log(`listenbrainz : ${reply.sent} likes envoyés, ${reply.unknown} introuvables`);
}

async function sendLike({ uri, liked }) {
  if (!account.user || !uri?.startsWith('spotify:track:')) return;
  const current = player.getState().track;
  const track = current?.uri === uri ? current : ((await likedLibrary()) ?? []).find((entry) => entry.uri === uri);
  if (!track?.name) return;
  const reply = await request('listenbrainz_love', { tracks: [lovedOf(track)], loved: liked });
  if (reply?.error) {
    log(`listenbrainz : like non transmis (${reply.error.slice(0, 40)})`);
    return;
  }
  const stats = await lovedStats();
  if (stats && reply.sent) send('store_put', { key: LOVED_SEED_KEY, value: { ...stats, since: stats.since + reply.sent } });
}

// Une seule alerte par session : la raison reste ensuite visible dans les réglages.
async function warnOnce() {
  if (warned) return;
  const { problem } = await listenbrainzState();
  if (!problem) return;
  warned = true;
  if (document.querySelector('.dialog')) return;
  const email = /email/i.test(problem);
  const open = await openDialog({
    title: L('ListenBrainz refuses your listens', 'ListenBrainz rechaza tus escuchas'),
    message: email
      ? L('Your account’s email isn’t verified: ListenBrainz accepts no listens before that. Verify it on your MusicBrainz account page. If the confirmation email doesn’t arrive, not even in spam, write to support@metabrainz.org from that address. Nothing to change in Spotinik afterwards.', 'El correo de tu cuenta no está verificado: ListenBrainz no acepta escuchas hasta entonces. Verifícalo en tu página de cuenta de MusicBrainz. Si el correo de confirmación no llega, ni a spam, escribe a support@metabrainz.org desde esa dirección. Después no hay que cambiar nada en Spotinik.')
      : problemText(problem),
    confirmLabel: email ? L('Open my account page', 'Abrir mi página de cuenta') : L('Got it', 'Entendido'),
    cancelLabel: email ? L('Later', 'Más tarde') : undefined,
  });
  if (open && email) send('listenbrainz_email_page');
}

export async function initListenbrainz() {
  if (started) return;
  started = true;
  await Promise.all([loadHistory(), listenbrainzState()]);
  let announced = null;
  player.subscribe(({ track, remote }) => {
    if (!track || remote || track.uri === announced || !ready(track)) return;
    announced = track.uri;
    send('listenbrainz_now_playing', asScrobble(track));
    setTimeout(warnOnce, PROBLEM_CHECK_MS);
  });
  onScrobble((track, startedAt) => {
    if (!ready(track)) return;
    send('listenbrainz_scrobble', asScrobble(track, startedAt));
  });
  onLikedChange((change) => sendLike(change).catch((error) => log(`listenbrainz : like non transmis (${error.name})`)));
  setTimeout(() => seedLoved().catch((error) => log(`listenbrainz : likes non envoyés (${error.name})`)), LOVED_SEED_DELAY_MS);
  setTimeout(() => announceRecommendations().catch((error) => log(`listenbrainz : recommandations illisibles (${error.name})`)), RECO_CHECK_DELAY_MS);
  setInterval(() => {
    if (!account.user) return;
    sync();
    announceRecommendations().catch((error) => log(`listenbrainz : recommandations illisibles (${error.name})`));
  }, SYNC_EVERY_MS);
  if (account.user) setTimeout(sync, SYNC_DELAY_MS);
}
