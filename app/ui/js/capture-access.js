import { L } from './i18n.js';
import { send } from './bridge.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { openDialog, closeMenus } from './menu.js';
import { subscribe } from './fx.js';
import { IS_MAC } from './platform.js';

const TITLE = L('Let Spotinik hear its own music', 'Deja que Spotinik oiga su propia música');
const MESSAGE = L('macOS refused to capture the app’s sound. Until then, music plays normally, but without effects, equaliser or meters.', 'macOS no permitió capturar el sonido de la app. Mientras tanto, la música suena normal, pero sin efectos, ecualizador ni medidores.');
const STEPS = [
  L('Click Allow: macOS will ask you again.', 'Pulsa Permitir: macOS te lo volverá a preguntar.'),
  L('In the macOS window, choose Allow.', 'En la ventana de macOS, elige Permitir.'),
];

let asking = false;
let dismissed = false;

function body() {
  const settings = el('button', {
    class: 'dialog-link',
    attrs: { type: 'button' },
    on: { click: () => send('fx_open_settings') },
  }, [icon('sliders', 16), el('span', { text: L('Open System Settings', 'Abrir Ajustes del Sistema') })]);
  return el('div', { class: 'access-steps' }, [
    el('ol', { class: 'access-list' }, STEPS.map((step) => el('li', { text: step }))),
    settings,
  ]);
}

export function askAccess() {
  send('fx_ask_access');
}

async function offer() {
  asking = true;
  closeMenus({ refocus: false });
  const answer = await openDialog({ title: TITLE, message: MESSAGE, body: body(), confirmLabel: L('Allow', 'Permitir'), cancelLabel: L('Later', 'Más tarde') });
  asking = false;
  if (answer) askAccess();
  else dismissed = true;
}

// Un refus fait taire les effets sans rien dire : la fenêtre le signale une fois, puis plus du tout si on la repousse.
export function initCaptureAccess() {
  if (!IS_MAC) return;
  subscribe((settings, status) => {
    if (status.reason === 'denied' && settings.engine && !asking && !dismissed) offer();
  });
}
