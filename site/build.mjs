// Writes docs/ (English, and Spanish in es/): node site/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...parts) => path.join(ROOT, ...parts);
const read = (file) => fs.readFileSync(at(file), 'utf8');
const write = (file, text) => { fs.mkdirSync(path.dirname(at(file)), { recursive: true }); fs.writeFileSync(at(file), text); };
const REPO = 'https://github.com/eyverode/spotinik';
const SITE = 'https://eyver.top/spotinik/';
const GET = `${REPO}/releases/latest/download/spotinik-setup.exe`;
const ZIP = `${REPO}/releases/latest/download/spotinik.zip`;
const SOURCE = 'https://github.com/Codealuxz/SpotiRust';
const THREAD = 'https://community.spotify.com/t5/Desktop-Windows/Spotify-if-taking-1-3GB-of-memory-on-Windows/td-p/5203026';
const FACTS = JSON.parse(read('site/facts.json'));

const T = {
  en: {
    other: 'Español', desc: 'A small Windows player for your Spotify Premium account, written in Rust. In English and Spanish. Free and open source.',
    skip: 'Skip to content', nav: [['try', 'Try it'], ['removed', 'What changed'], ['setup', 'Before you start']], code: 'Code', sound: 'Sound', get: 'Download',
    line: 'A small player for your Spotify.', dl: 'Download for Windows', meta: `Free, ${FACTS.installer.en}, Windows 10 and 11. Needs Spotify Premium.`, press: 'Press the satellite',
    tryH: 'This is the app. Press something.', tryP: 'The real interface, running in this page with an invented account. It makes no sound here. Skip a song and the satellite beeps, as it does in the app.', frame: 'Spotinik, working demo with an invented account', next: 'Next song', open: 'Open it on its own',
    quoteH: 'Somebody’s computer froze.', quote: '“When I checked the task manager I found that it was using 1.3GB all the sudden.”', by: `AadityakiranS, about Spotify for Windows, in <a href="${THREAD}">Spotify’s own forum</a>.`,
    ownH: `Spotinik is one ${FACTS.exe.en} file.`, own: `It draws its window with WebView2, which Windows already has, so it doesn’t bring a browser of its own. ${FACTS.memory.en}`,
    partsH: 'Small on the outside.', parts: [
      ['effects', 'Sound you can bend', 'Bass, reverb, echo, 8D, speed and an equaliser with up to twelve bands, applied live by an engine written in Rust. Windows plays the result.'],
      ['lyrics', 'Lyrics that keep time', 'Line by line, next to the song or across the whole screen.'],
      ['rewind', 'Back to any month', 'Rewind takes a month from your past and plays what you liked or added then.'],
      ['look', 'Your colours, your language', 'Pick an accent, or let the cover choose it. Switch between English and Spanish whenever you like.'],
    ],
    remH: 'It started as someone else’s app.', remP: `Spotinik is built on <a href="${SOURCE}">SpotiRust 1.7.6</a>, by Codealuxz, under the MIT license. The engine and most of the work are theirs. This is what’s different here.`,
    table: [['', 'SpotiRust 1.7.6', 'Spotinik 1.0'],
      ['Language', 'French', 'English or Spanish'],
      ['Syncing between your devices', 'On by default, through its author’s server', 'Off until you turn it on'],
      ['Updates', 'Downloads and installs them by itself', 'You download them when you want'],
      ['Installing a plugin', 'Adds one to a public counter', 'Nothing is counted'],
      ['WebView2 protections', 'Site isolation and SmartScreen turned off', 'Left as Windows sets them'],
      ['Name shown to Spotify Connect', 'Includes your Windows user folder', 'Just “Spotinik”']],
    tableNote: 'Compared by reading the code of both, December 2026.',
    setH: 'Before you start.', steps: [['Have Spotify Premium.', 'Spotify only lets Premium accounts play through other apps.'], ['Create your own Spotify app.', 'It’s free and takes about three minutes on <a href="https://developer.spotify.com/dashboard">Spotify’s dashboard</a>. Spotinik shows you the address to paste.'], ['Paste the Client ID.', 'Log in on Spotify’s page, in your browser. Spotinik never sees your password.']],
    limH: 'What to know first.', limits: ['Spotinik isn’t made or endorsed by Spotify, and Spotify can change the rules for outside apps at any time.', 'Crossfade and Mix are off. Spotify’s developer policy doesn’t allow apps to blend songs, so think about it before turning them on.', 'The program isn’t signed. Windows may say the publisher is unknown. The code is public and the download has a checksum.', 'Only the Windows version has been built and tested.', 'There are no downloads for listening offline.', 'To find lyrics and genres, it sends the title and artist of each song to LRCLIB, lyrics.ovh, NetEase Music and Deezer.', 'If you turn syncing on, or join a shared session, it goes through the server of SpotiRust’s author.'],
    endH: 'Four antennas.<br>One song at a time.', zip: 'Or the portable version, as a zip', story: 'In 1957, anyone with a radio could hear Sputnik go by: a beep, a pause, a beep.', made: 'Made by eyverode', rights: 'Spotify is a trademark of Spotify AB. Names of songs, artists and people in the demo are invented.', credits: 'Typeface: Geologica, OFL. Glass: liquid-glass.js, MIT.', lost: 'Out of range.', back: 'Back to Spotinik',
  },
  es: {
    other: 'English', desc: 'Un reproductor pequeño para tu cuenta de Spotify Premium en Windows, escrito en Rust. En español e inglés. Gratis y de código abierto.',
    skip: 'Ir al contenido', nav: [['try', 'Pruébalo'], ['removed', 'Qué cambió'], ['setup', 'Antes de empezar']], code: 'Código', sound: 'Sonido', get: 'Descargar',
    line: 'Un reproductor pequeño para tu Spotify.', dl: 'Descargar para Windows', meta: `Gratis, ${FACTS.installer.es}, Windows 10 y 11. Necesita Spotify Premium.`, press: 'Pulsa el satélite',
    tryH: 'Esta es la app. Pulsa lo que quieras.', tryP: 'La interfaz real, funcionando en esta página con una cuenta inventada. Aquí no suena. Cambia de canción y el satélite pita, igual que en la app.', frame: 'Spotinik, demostración con una cuenta inventada', next: 'Canción siguiente', open: 'Abrirla aparte',
    quoteH: 'A alguien se le congeló el equipo.', quote: '«Cuando miré el administrador de tareas, vi que de repente usaba 1,3 GB».', by: `AadityakiranS, sobre Spotify para Windows, en <a href="${THREAD}">el foro de Spotify</a> (en inglés).`,
    ownH: `Spotinik es un archivo de ${FACTS.exe.es}.`, own: `Dibuja su ventana con WebView2, que Windows ya trae, así que no carga con un navegador propio. ${FACTS.memory.es}`,
    partsH: 'Pequeño por fuera.', parts: [
      ['effects', 'Un sonido que se deja doblar', 'Graves, reverberación, eco, 8D, velocidad y un ecualizador de hasta doce bandas, aplicados al momento por un motor escrito en Rust. Windows reproduce el resultado.'],
      ['lyrics', 'Letras que llevan el compás', 'Línea a línea, junto a la canción o a pantalla completa.'],
      ['rewind', 'De vuelta a cualquier mes', 'Rebobinar toma un mes de tu pasado y pone lo que te gustó o añadiste entonces.'],
      ['look', 'Tus colores, tu idioma', 'Elige un acento o deja que lo elija la portada. Cambia entre español e inglés cuando quieras.'],
    ],
    remH: 'Empezó siendo la app de otra persona.', remP: `Spotinik parte de <a href="${SOURCE}">SpotiRust 1.7.6</a>, de Codealuxz, con licencia MIT. El motor y la mayor parte del trabajo son suyos. Esto es lo que aquí cambia.`,
    table: [['', 'SpotiRust 1.7.6', 'Spotinik 1.0'],
      ['Idioma', 'Francés', 'Español o inglés'],
      ['Sincronizar tus dispositivos', 'Activado de entrada, por el servidor de su autor', 'Apagado hasta que lo actives'],
      ['Actualizaciones', 'Se descargan e instalan solas', 'Las descargas tú cuando quieras'],
      ['Instalar un plugin', 'Suma uno a un contador público', 'No se cuenta nada'],
      ['Protecciones de WebView2', 'Aislamiento de sitios y SmartScreen apagados', 'Como las deja Windows'],
      ['Nombre en Spotify Connect', 'Incluye tu carpeta de usuario de Windows', 'Solo «Spotinik»']],
    tableNote: 'Comparado leyendo el código de las dos, diciembre de 2026.',
    setH: 'Antes de empezar.', steps: [['Ten Spotify Premium.', 'Spotify solo deja que las cuentas Premium suenen en otras apps.'], ['Crea tu propia app de Spotify.', 'Es gratis y toma unos tres minutos en <a href="https://developer.spotify.com/dashboard">el panel de Spotify</a>. Spotinik te muestra la dirección que hay que pegar.'], ['Pega el Client ID.', 'Entras en la página de Spotify, en tu navegador. Spotinik nunca ve tu contraseña.']],
    limH: 'Lo que conviene saber.', limits: ['Spotinik no está hecha ni respaldada por Spotify, y Spotify puede cambiar las reglas para apps externas en cualquier momento.', 'El fundido y el Mix vienen apagados. La política de Spotify no permite que las apps mezclen canciones: piénsalo antes de activarlos.', 'El programa no está firmado. Windows puede decir que el editor es desconocido. El código es público y la descarga lleva su suma de comprobación.', 'Solo se ha compilado y probado la versión para Windows.', 'No descarga canciones para escuchar sin conexión.', 'Para encontrar letras y géneros, envía el título y el artista de cada canción a LRCLIB, lyrics.ovh, NetEase Music y Deezer.', 'Si activas la sincronización, o entras en una sesión compartida, pasa por el servidor del autor de SpotiRust.'],
    endH: 'Cuatro antenas.<br>Una canción a la vez.', zip: 'O la versión portátil, en un zip', story: 'En 1957, cualquiera con una radio podía oír pasar al Sputnik: un pitido, una pausa, un pitido.', made: 'Hecho por eyverode', rights: 'Spotify es una marca de Spotify AB. Los nombres de canciones, artistas y personas de la demostración son inventados.', credits: 'Letra: Geologica, OFL. Vidrio: liquid-glass.js, MIT.', lost: 'Fuera de alcance.', back: 'Volver a Spotinik',
  },
};

const ANTENNAS = 'M24.69 17.01L15.97 29.94M19.15 17.11L10.23 27.37M14.99 7.31L2.06 16.03M14.89 12.85L4.63 21.77';
const SIGN = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="21.8" cy="10.2" r="8" fill="currentColor"/><path d="${ANTENNAS}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const NAME = [...'Spotinik'].map((letter) => `<span data-l="${letter}">${letter}</span>`).join('');

function page(lang) {
  const t = T[lang];
  const up = lang === 'es' ? '../' : '';
  const own = lang === 'es' ? `${SITE}es/` : SITE;
  const code = `<a href="${REPO}">${t.code}</a>`;
  const other = `<a href="${lang === 'es' ? '../' : 'es/'}" lang="${lang === 'es' ? 'en' : 'es'}">${t.other}</a>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Spotinik</title>
<meta name="description" content="${t.desc}"><meta name="theme-color" content="#ff4b1f">
<link rel="canonical" href="${own}"><link rel="alternate" hreflang="en" href="${SITE}"><link rel="alternate" hreflang="es" href="${SITE}es/"><link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website"><meta property="og:title" content="Spotinik"><meta property="og:description" content="${t.desc}"><meta property="og:url" content="${own}"><meta property="og:image" content="${SITE}img/card.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}img/icon.svg" type="image/svg+xml"><link rel="preload" href="${up}geologica-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}style.css"><script type="module" src="${up}page.js"></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="bar"><nav class="glass"><a class="home" href="./" aria-label="Spotinik">${SIGN}</a>${t.nav.map(([id, text]) => `<a class="far" href="${id}" data-go="${id}">${text}</a>`).join('')}${code}${other}<button type="button" class="ear" data-mute aria-pressed="true" aria-label="${t.sound}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 12h3"/><path class="wave" d="M11 7v10M15.5 9.5v5M20 5v14"/></svg></button></nav></header>
<main id="main">
<section class="hero">
  <button type="button" class="sat" aria-label="${t.press}"><svg viewBox="0 0 32 32" aria-hidden="true"><g class="rings"></g><path d="${ANTENNAS}"/><circle cx="21.8" cy="10.2" r="8"/></svg></button>
  <div class="say"><p>${t.line}</p><a class="get" href="${GET}">${t.dl}</a><small>${t.meta}</small></div>
  <h1 aria-label="Spotinik"><span aria-hidden="true">${NAME}</span></h1>
</section>
<section class="try" id="try">
  <div class="head"><h2>${t.tryH}</h2><p>${t.tryP}</p></div>
  <div class="window"><div class="fit"><iframe title="${t.frame}" data-src="${up}demo/?lang=${lang}" width="1280" height="800"></iframe><img src="${up}img/home-${lang}.webp" width="1280" height="800" alt="" loading="lazy"></div></div>
  <div class="under"><button type="button" class="next" data-next>${t.next}</button><a href="${up}demo/?lang=${lang}">${t.open}</a></div>
</section>
<section class="why">
  <figure><h2>${t.quoteH}</h2><blockquote>${t.quote}</blockquote><figcaption>${t.by}</figcaption></figure>
  <div><h2>${t.ownH}</h2><p>${t.own}</p></div>
</section>
<section class="parts" id="parts"><h2>${t.partsH}</h2>
${t.parts.map(([shot, title, text], i) => `  <article><div class="shot"><img src="${up}img/${shot}-${lang}.webp" width="1280" height="800" alt="${title}" loading="lazy"></div><div><h3>${title}</h3><p>${text}</p></div></article>`).join('\n')}
</section>
<section class="removed" id="removed"><div class="head"><h2>${t.remH}</h2><p>${t.remP}</p></div>
  <div class="roll" tabindex="0" role="region" aria-label="${t.remH}"><table><thead><tr>${t.table[0].map((cell) => (cell ? `<th scope="col">${cell}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${t.table.slice(1).map(([head, was, now]) => `<tr><th scope="row">${head}</th><td>${was}</td><td><b>${now}</b></td></tr>`).join('')}</tbody></table></div><p class="note">${t.tableNote}</p>
</section>
<section class="setup" id="setup"><h2>${t.setH}</h2><ol>${t.steps.map(([head, text]) => `<li><h3>${head}</h3><p>${text}</p></li>`).join('')}</ol>
  <div class="limits"><h2>${t.limH}</h2><ul>${t.limits.map((text) => `<li>${text}</li>`).join('')}</ul></div>
</section>
<section class="end"><h2>${t.endH}</h2><div><a class="get" href="${GET}">${t.dl}</a><a class="zip" href="${ZIP}">${t.zip}</a></div><div class="far-sat">${SIGN}</div></section>
</main>
<footer><p>${t.story}</p><nav><a href="https://eyver.top/">${t.made}</a>${code}<a href="${REPO}/blob/main/LICENSE">MIT</a>${other}</nav><small>${t.rights} ${t.credits}</small></footer>
</body></html>
`;
}

// ---------- The demo: the app's own interface, with the invented account in the page instead of the Rust program ----------
const swap = (text, pairs) => pairs.reduce((done, [from, to]) => {
  if (!(from instanceof RegExp ? from.test(done) : done.includes(from))) throw new Error(`the interface changed: ${from}`);
  return done.replaceAll(from instanceof RegExp ? new RegExp(from.source, 'g') : from, to);
}, text);
async function demo() {
  const { cover, SDK } = await import(pathToFileURL(at('test/account.mjs')));
  fs.rmSync(at('docs/demo'), { recursive: true, force: true });
  fs.cpSync(at('app/ui'), at('docs/demo'), { recursive: true });
  fs.rmSync(at('docs/demo/mini.html')); fs.rmSync(at('docs/demo/mini.css'));
  const COVER = [[String.raw`/^https:\/\/[a-z0-9.-]+\.(?:scdn\.co|spotifycdn\.com)\//`, String.raw`/\/covers\/[a-z]\d\.svg$/`]];
  for (const file of ['history', 'library', 'player']) write(`docs/demo/js/${file}.js`, swap(read(`app/ui/js/${file}.js`), file === 'player' ? [...COVER, ["'https://sdk.scdn.co/spotify-player.js'", "new URL('../sdk.js', import.meta.url).href"]] : COVER));
  for (const name of ['app', 'fx', 'sidepanel', 'menu']) { const css = read(`app/ui/${name}.css`); write(`docs/demo/${name}.css`, css.replaceAll('url(/', 'url(')); }
  write('docs/demo/index.html', swap(read('app/ui/index.html'), [['="/', '="'], ['<link rel="preconnect" href="https://sdk.scdn.co">\n', ''], ['<title>Spotinik</title>', '<title>Spotinik</title>\n<meta name="robots" content="noindex">\n<script type="module" src="bridge.js"></script>']]));
  write('docs/demo/account.js', swap(read('test/account.mjs'), [['`https://i.scdn.co/image/${seed}`', "new URL(`covers/${seed}.svg`, document.baseURI).href"]]));
  write('docs/demo/bridge.js', `import { native } from './account.js';
window.__platform = 'windows';
const lang = new URLSearchParams(location.search).get('lang');
// The demo never remembers: every visit starts at home, in the language of the page.
localStorage.removeItem('spotirust.lastRoute');
if (!sessionStorage.spotinikDemo && /^(en|es)$/.test(lang)) localStorage.setItem('spotirust.language', lang);
sessionStorage.spotinikDemo = '1';
window.ipc = { postMessage(text) { const message = JSON.parse(text); const reply = native(message, true); if (message.id && reply !== undefined) setTimeout(() => window.__native.resolve(message.id, reply), 15); } };
`);
  write('docs/demo/sdk.js', SDK.replace(/https:\/\/i\.scdn\.co\/image\/([a-z]\d)/g, 'covers/$1.svg').replace("window.Spotify = ", "for (const t of list) for (const i of t.album.images) i.url = new URL(i.url, document.baseURI).href;\n  window.Spotify = ").replace('move(step) {', "move(step) { parent.postMessage('spotinik:song', location.origin);"));
  for (const kind of 'acp') for (let i = 0; i < 8; i += 1) write(`docs/demo/covers/${kind}${i}.svg`, cover(`${kind}${i}`));
}

write('docs/index.html', page('en'));
write('docs/es/index.html', page('es'));
const lost = T.en;
write('docs/404.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spotinik</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/spotinik/style.css"><body class="lost"><h1>${lost.lost}</h1><a class="get" href="/spotinik/">${lost.back}</a></body></html>\n`);
for (const id of ['try', 'removed', 'setup']) for (const lang of ['en', 'es']) write(`docs/${lang === 'es' ? 'es/' : ''}${id}.html`, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>Spotinik</title><link rel="canonical" href="${SITE}${lang === 'es' ? 'es/' : ''}"><script>sessionStorage.spotinikGo='${id}';location.replace('./')</script><a href="./">Spotinik</a></html>\n`);
for (const file of ['style.css', 'page.js', 'glass.js']) fs.copyFileSync(at('site', file), at('docs', file));
for (const file of ['geologica-latin.woff2', 'geologica-latin-ext.woff2']) fs.copyFileSync(at('app/ui', file), at('docs', file));
fs.mkdirSync(at('docs/img'), { recursive: true }); fs.copyFileSync(at('marca/icono.svg'), at('docs/img/icon.svg'));
write('docs/.nojekyll', ''); write('docs/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
write('docs/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}</loc></url><url><loc>${SITE}es/</loc></url></urlset>\n`);
await demo();
console.log('docs/ ready');
