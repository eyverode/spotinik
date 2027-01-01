import { svgGlass } from './glass.js';

const $ = (selector) => document.querySelector(selector);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
svgGlass($('.glass'), { refract: 14 });

// ---------- The bar takes the tone of what is under it ----------
const dark = [...document.querySelectorAll('.try, .why, .setup, footer')];
const tint = () => document.body.classList.toggle('dim', dark.some((part) => { const box = part.getBoundingClientRect(); return box.top < 43 && box.bottom > 43; }));
addEventListener('scroll', tint, { passive: true });
tint();

// ---------- Sound: two tones in turn, 0.3 s each, like the ones Sputnik 1 sent. Nothing plays before the first press ----------
let quiet = false;
try { quiet = localStorage.spotinikQuiet === '1'; } catch {}
let audio = null;
let turn = 0;
function tone(hz, length, level, type = 'sine') {
  if (quiet || !navigator.userActivation?.hasBeenActive) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const at = audio.currentTime + 0.01;
  const wave = new OscillatorNode(audio, { frequency: hz, type });
  const gain = new GainNode(audio, { gain: 0 });
  gain.gain.linearRampToValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.012);
  gain.gain.setValueAtTime(level, at + length - 0.04);
  gain.gain.linearRampToValueAtTime(0, at + length);
  wave.connect(gain).connect(audio.destination);
  wave.start(at);
  wave.stop(at + length);
}
const beep = () => { turn ^= 1; tone(turn ? 1000 : 1060, 0.3, 0.11); };
const tick = () => tone(620, 0.05, 0.05, 'triangle');

const ear = $('[data-mute]');
const showEar = () => ear.setAttribute('aria-pressed', String(!quiet));
ear.addEventListener('click', () => { quiet = !quiet; try { localStorage.spotinikQuiet = quiet ? '1' : '0'; } catch {} showEar(); tick(); });
showEar();

// ---------- The beep crosses the page: a ring leaves the sphere, and each letter thins as it goes by ----------
const sat = $('.sat');
const rings = $('.rings');
const letters = [...document.querySelectorAll('.hero [data-l]')];
const SPEED = 1.15; // px per ms
// Each letter keeps the box it has at full weight, so the name never moves.
const settle = () => { for (const letter of letters) letter.style.width = ''; for (const letter of letters) letter.style.width = `${letter.getBoundingClientRect().width}px`; };
document.fonts.ready.then(settle);
addEventListener('resize', settle);
function signal() {
  if (calm.matches) return;
  const ball = sat.querySelector(':scope > svg > circle');
  const box = ball.getBoundingClientRect();
  const from = { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 };
  const reach = Math.hypot(innerWidth, innerHeight) * 1.25;
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  for (const [name, value] of Object.entries({ cx: 21.8, cy: 10.2, r: 8, 'vector-effect': 'non-scaling-stroke' })) ring.setAttribute(name, value);
  ring.style.strokeWidth = 'max(5px, .8vw)';
  rings.append(ring);
  ring.animate([{ transform: 'none', opacity: 1 }, { transform: `scale(${reach / from.r})`, opacity: 0.15 }], { duration: (reach - from.r) / SPEED, easing: 'linear' }).finished.then(() => ring.remove());
  ball.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
  for (const letter of letters) {
    const place = letter.getBoundingClientRect();
    const far = Math.hypot(place.left + place.width / 2 - from.x, place.top + place.height / 2 - from.y) - from.r;
    letter.animate([{ fontWeight: 800 }, { fontWeight: 300, offset: 0.28 }, { fontWeight: 800 }], { duration: 760, delay: Math.max(0, far / SPEED - 120), easing: 'cubic-bezier(.3,0,.2,1)' });
  }
}
const call = () => { beep(); signal(); };
sat.addEventListener('click', call);
// It calls twice on its own when the page opens, in silence: the sound is for whoever presses.
document.fonts.ready.then(() => { setTimeout(signal, 700); setTimeout(signal, 1300); });

// ---------- The app in the page ----------
const fit = $('.fit');
const frame = fit.querySelector('iframe');
const scale = () => { frame.style.transform = `scale(${fit.clientWidth / 1280})`; };
new ResizeObserver(scale).observe(fit);
new IntersectionObserver((seen, watcher) => {
  if (!seen[0].isIntersecting || getComputedStyle(frame).display === 'none') return;
  watcher.disconnect();
  frame.src = frame.dataset.src;
  // The picture leaves when the interface behind it is ready.
  const wait = setInterval(() => { const inside = frame.contentDocument; if (inside?.querySelector('.shell') && !inside.querySelector('.boot')) { clearInterval(wait); fit.classList.add('live'); } }, 200);
}, { rootMargin: '300px' }).observe(fit);
addEventListener('message', (event) => { if (event.origin === location.origin && event.data === 'spotinik:song') beep(); });
const next = $('[data-next]');
next.addEventListener('click', () => { const button = [...(frame.contentDocument?.querySelectorAll('.controls button') ?? [])].find((node) => /^(Next track|Canción siguiente)$/.test(node.getAttribute('aria-label') ?? '')); if (button) button.click(); else beep(); });

// ---------- Links inside the page, without # in the address ----------
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
for (const link of document.querySelectorAll('[data-go]')) link.addEventListener('click', (event) => { if (event.ctrlKey || event.metaKey || event.shiftKey) return; event.preventDefault(); go(link.dataset.go); });
if (sessionStorage.spotinikGo) { const id = sessionStorage.spotinikGo; sessionStorage.removeItem('spotinikGo'); addEventListener('load', () => go(id)); }
document.addEventListener('click', (event) => { if (event.target.closest('a, .glass button:not([data-mute])')) tick(); });
