// A made-up Spotify account: what the interface asks the app for, answered without a network. Used by the tests and by the demo on the website.
const id = (seed) => (`${seed}x` + '0'.repeat(22)).slice(0, 22);
const ARTISTS = ['Nadia Orlova', 'Los Faroles', 'Tape Harbor', 'Marina Quell', 'Cinder & Salt', 'Ótavo Lume', 'Paper Comet', 'Vera Lindt'];
const ALBUMS = ['Apogee', 'Sal y Señal', 'Low Water', 'Glass Weather', 'Small Engines', 'Maré', 'Perihelion', 'Night Shift'];
const SONGS = ['Morning Telemetry', 'Calle de Arriba', 'Harbor Lights Out', 'Second Orbit', 'Slow Burner', 'Areia', 'Static Bloom', 'Letters to Baikonur', 'Ninety-Six Minutes', 'Domingo', 'Undertow', 'Copper Wire', 'Leave the Radio On', 'Estación Norte', 'Afterglow Road', 'Weightless Again'];
const LISTS = ['Morning drive', 'Gym, heavy days', 'Domingo en casa', 'Deep focus', 'Road to the coast', 'Cena con amigos', 'Late radio'];
const art = (seed) => ['640', '300', '64'].map((size) => ({ url: new URL(`covers/${seed}.svg`, document.baseURI).href, width: +size, height: +size }));
const artist = (i) => ({ id: id(`artist${i}`), uri: `spotify:artist:${id(`artist${i}`)}`, type: 'artist', name: ARTISTS[i % 8], images: art(`a${i % 8}`), genres: ['indie'], followers: { total: 48210 + i * 991 } });
const album = (i) => ({ id: id(`album${i}`), uri: `spotify:album:${id(`album${i}`)}`, type: 'album', album_type: i % 3 ? 'album' : 'single', name: ALBUMS[i % 8], images: art(`c${i % 8}`), artists: [artist(i)], release_date: `20${18 + (i % 8)}-0${1 + (i % 8)}-12`, total_tracks: 10 });
const track = (i) => ({ id: id(`track${i}`), uri: `spotify:track:${id(`track${i}`)}`, type: 'track', name: SONGS[i % 16], duration_ms: 168000 + (i * 7919) % 120000, explicit: i % 5 === 0, is_playable: true, track_number: 1 + (i % 10), disc_number: 1, popularity: 50, artists: [artist(i)], album: album(i) });
const USER = { id: 'demo', display_name: 'Demo', product: 'premium', country: 'ES', images: [], type: 'user', uri: 'spotify:user:demo' };
const playlist = (i) => ({ id: id(`list${i}`), uri: `spotify:playlist:${id(`list${i}`)}`, type: 'playlist', name: LISTS[i], description: '', images: art(`p${i}`), owner: USER, collaborative: false, public: false, snapshot_id: 's', items: { total: 24 + i * 9 }, tracks: { total: 24 + i * 9 } });
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const page = (items, query = {}) => ({ items: Number(query.offset) ? [] : items, total: items.length, limit: 50, offset: Number(query.offset) || 0, next: null });
const added = (i) => ({ added_at: new Date(Date.UTC(2026, 11, 30 - (i % 28))).toISOString(), item: track(i), track: track(i) });

function spotify(route, query) {
  const [, , a, b, c, d] = route.split('/');
  if (route === '/v1/me') return USER;
  if (route === '/v1/me/playlists') return page(many(7, playlist), query);
  if (route === '/v1/me/following') return { artists: { ...page(many(4, artist)), cursors: {} } };
  if (route === '/v1/me/top/artists') return page(many(8, artist), query);
  if (route === '/v1/me/top/tracks') return page(many(16, track), query);
  if (route === '/v1/me/tracks') return page(many(32, added), query);
  if (route === '/v1/me/albums') return page(many(8, (i) => ({ added_at: '2026-11-02T10:00:00Z', album: album(i) })), query);
  if (route === '/v1/me/player/recently-played') return { items: many(20, (i) => ({ track: track(i), played_at: new Date(Date.now() - i * 2e7).toISOString(), context: null })), next: null, cursors: null };
  if (route === '/v1/me/player/devices') return { devices: [{ id: 'speaker', name: 'Kitchen', type: 'Speaker', is_active: false, is_restricted: false, volume_percent: 40, supports_volume: true }] };
  if (route === '/v1/me/player') return { device: { id: 'speaker', name: 'Kitchen', type: 'Speaker', is_active: true, is_restricted: false, volume_percent: 62, supports_volume: true }, is_playing: true, progress_ms: 71000, item: track(3), currently_playing_type: 'track', shuffle_state: false, repeat_state: 'off', context: { type: 'playlist', uri: playlist(0).uri }, timestamp: Date.now(), actions: { disallows: {} } };
  if (route === '/v1/me/player/queue') return { currently_playing: track(3), queue: many(12, (i) => track(i + 4)) };
  if (route === '/v1/me/library/contains') return String(query.uris ?? query.ids ?? '').split(',').map((_, i) => i % 3 === 0);
  if (route === '/v1/me/shows' || route === '/v1/me/episodes') return page([]);
  if (route === '/v1/search') return { tracks: page(many(16, track)), artists: page(many(8, artist)), albums: page(many(8, album)), playlists: page(many(7, playlist)), shows: page([]), episodes: page([]) };
  const n = Number(/^(?:list|album|artist)(\d)/.exec(b ?? '')?.[1] ?? 0);
  if (a === 'playlists' && !/^list/.test(b)) return c ? page(many(24, added), query) : { ...playlist(6), id: b, uri: `spotify:playlist:${b}`, name: 'Discover Weekly' };
  if (a === 'playlists') return c ? page(many(24, added), query) : playlist(n);
  if (a === 'albums') return c ? page(many(10, (i) => ({ ...track(i + n), track_number: i + 1 })), query) : { ...album(n), tracks: page(many(10, track)) };
  if (a === 'artists') return c ? page(many(8, album), query) : artist(n);
  return { items: [], d };
}

const LYRICS = ['We counted every minute', 'Until the signal came', 'A little light in motion', 'That never said its name', 'And all the roofs were listening', 'To one small metal heart', 'Go round, go round', 'I’ll hear you when you pass', 'The night is ninety minutes long', 'And made of wire and glass'];
const CLIENT = '0123456789abcdef0123456789abcdef';
export function native(message, loggedIn) {
  switch (message.type) {
    case 'log': return undefined;
    case 'auth_state': return { loggedIn };
    case 'apps': return { apps: loggedIn ? [{ clientId: CLIENT, name: 'My Spotify app', active: true, builtIn: false, main: true }] : [], loggedIn, redirectUri: 'http://127.0.0.1:8888/callback', max: 5 };
    case 'api': return { status: 200, body: message.method === 'GET' ? spotify(message.path, message.query ?? {}) : {} };
    case 'liked_all': return { tracks: many(32, (i) => ({ ...track(i), added_at: new Date(new Date().getFullYear() - (i % 2), new Date().getMonth(), 2 + (i % 26)).toISOString() })) };
    case 'liked_by_artist': return { tracks: many(4, track), total: 4 };
    case 'lyrics': return { status: 'ok', source: 'LRCLIB', instrumental: false, synced: many(40, (i) => `[0${Math.floor(i / 12)}:${String((i % 12) * 5).padStart(2, '0')}.00] ${LYRICS[i % LYRICS.length]}`).join('\n'), plain: null };
    case 'usage_live': return { memory: 2.4e8, memoryTotal: 1.7e10, cpu: 3, cores: 8, processes: [] };
    case 'usage_disk': return { responses: 2e6, covers: 1.9e7, webview: 6e7 };
    case 'api_usage': return { sent: 12, budget: 90, windowSeconds: 30, blockedSeconds: 0 };
    case 'audio_outputs': return [{ uid: 'a', name: 'Headphones', current: true }];
    case 'genres': return { status: 'ok', genres: ['indie', 'rock'] };
    case 'discover': return { tracks: [] };
    case 'releases': return { releases: [] };
    case 'plugins_list': return [];
    case 'listenbrainz_state': return { linked: false };
    default: return message.id ? {} : undefined;
  }
}

const PALETTE = [['#e8c547', '#1d3461'], ['#2a9d8f', '#f4e9cd'], ['#264653', '#e9a46a'], ['#8ecae6', '#14213d'], ['#d8572a', '#f7e7ce'], ['#606c38', '#fefae0'], ['#b8b8d1', '#33202a'], ['#5b5f97', '#ffc145']];
export function cover(seed) {
  const n = [...seed].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) >>> 0;
  const [back, front] = PALETTE[n % 8];
  const shapes = [
    `<circle cx="${90 + n % 120}" cy="${100 + n % 90}" r="${60 + n % 50}"/>`,
    many(6, (i) => `<rect x="${i * 52}" y="${(n >> i) % 160}" width="26" height="300"/>`).join(''),
    `<path d="M0 ${200 + n % 60}Q75 ${90 + n % 80} 150 200T300 170V300H0Z"/>`,
    many(5, (i) => `<circle cx="150" cy="300" r="${40 + i * 46}" fill="none" stroke="${front}" stroke-width="14"/>`).join(''),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><rect width="300" height="300" fill="${back}"/><g fill="${front}">${shapes[(n >> 3) % 4]}</g></svg>`;
}

// Stand-in for Spotify's player: same events and methods, silent.
export const SDK = `(() => {
  const list = ${JSON.stringify(many(12, track).map((t) => ({ ...t, artists: t.artists.map(({ name, uri }) => ({ name, uri })) })))};
  window.Spotify = { Player: class {
    constructor() { this.on = {}; this.at = 3; this.paused = false; this.position = 71000; this.since = Date.now(); }
    addListener(name, run) { (this.on[name] ??= []).push(run); return true; }
    fire(name, payload) { for (const run of this.on[name] ?? []) run(payload); }
    now() { return this.paused ? this.position : this.position + Date.now() - this.since; }
    state() { const current = list[this.at]; return { paused: this.paused, position: this.now(), duration: current.duration_ms, shuffle: false, repeat_mode: 0, context: { uri: '${playlist(0).uri}', metadata: {} }, disallows: {}, restrictions: {}, loading: false, timestamp: Date.now(), playback_id: 'p' + this.at, track_window: { current_track: current, next_tracks: list.slice(this.at + 1, this.at + 3), previous_tracks: list.slice(Math.max(0, this.at - 2), this.at) } }; }
    tell() { this.since = Date.now(); this.fire('player_state_changed', this.state()); }
    connect() { setTimeout(() => { this.fire('ready', { device_id: 'here' }); this.tell(); }, 50); return Promise.resolve(true); }
    move(step) { this.at = (this.at + step + list.length) % list.length; this.position = 0; this.paused = false; this.tell(); return Promise.resolve(); }
    nextTrack() { return this.move(1); }
    previousTrack() { return this.move(-1); }
    pause() { this.position = this.now(); this.paused = true; this.tell(); return Promise.resolve(); }
    resume() { this.paused = false; this.tell(); return Promise.resolve(); }
    togglePlay() { return this.paused ? this.resume() : this.pause(); }
    seek(ms) { this.position = ms; this.tell(); return Promise.resolve(); }
    setVolume() { return Promise.resolve(); }
    getCurrentState() { return Promise.resolve(this.state()); }
    getVolume() { return Promise.resolve(1); }
    activateElement() { return Promise.resolve(); }
    disconnect() {}
  } };
  window.onSpotifyWebPlaybackSDKReady?.();
})();`;
