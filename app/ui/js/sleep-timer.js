import { L } from './i18n.js';
import { log } from './bridge.js';
import { notify } from './menu.js';
import * as player from './player.js';

// Minuteur de sommeil : met la lecture en pause après un délai, ou à la fin du titre en cours.
const MINUTES = [5, 10, 15, 30, 45, 60, 90];
const MS_PER_MINUTE = 60_000;
const CHECK_MS = 500;
// Marge avant la fin du titre : la pause doit tomber avant que le suivant démarre.
const TRACK_END_MARGIN_MS = 1200;

let endsAt = null;
let endOfTrack = false;
let timer = null;

const durationLabel = (minutes) => (minutes < 60 ? `${minutes} min` : minutes % 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60}` : `${minutes / 60} h`);

function remainingLabel() {
  if (endOfTrack) return L('at the end of the track', 'al final de la canción');
  const minutes = Math.max(1, Math.ceil((endsAt - Date.now()) / MS_PER_MINUTE));
  return `encore ${durationLabel(minutes)}`;
}

function stop() {
  clearInterval(timer);
  timer = null;
  endsAt = null;
  endOfTrack = false;
}

async function fallAsleep() {
  stop();
  log('minuteur de sommeil : lecture en pause');
  if (!player.getState().paused) await player.toggle();
}

function check() {
  const { duration, paused } = player.getState();
  const due = endOfTrack ? duration > 0 && !paused && duration - player.currentPosition() <= TRACK_END_MARGIN_MS : Date.now() >= endsAt;
  if (due) fallAsleep().catch((error) => log(`minuteur de sommeil : pause refusée (${error.name})`));
}

function start({ minutes = null, trackEnd = false }) {
  stop();
  endOfTrack = trackEnd;
  endsAt = trackEnd ? null : Date.now() + minutes * MS_PER_MINUTE;
  timer = setInterval(check, CHECK_MS);
  notify(trackEnd ? L('Pausing at the end of the track', 'Se pausará al final de la canción') : L(`Pausing in ${durationLabel(minutes)}`, `Se pausará en ${durationLabel(minutes)}`));
  log(`minuteur de sommeil : ${trackEnd ? 'fin du titre' : `${minutes} min`}`);
}

// Entrée de menu, toujours en dernier : sous-menu des durées, ou l'arrêt quand un minuteur tourne.
export function sleepTimerItem() {
  const active = Boolean(timer);
  return {
    label: active ? L(`Sleep timer (${remainingLabel()})`, `Temporizador de sueño (${remainingLabel()})`) : L('Sleep timer', 'Temporizador de sueño'),
    icon: 'moon',
    children: [
      ...(active ? [{ label: L('Turn the timer off', 'Apagar el temporizador'), icon: 'close', onSelect: () => { stop(); notify(L('Timer off', 'Temporizador apagado')); } }, { separator: true }] : []),
      ...MINUTES.map((minutes) => ({ label: durationLabel(minutes), onSelect: () => start({ minutes }) })),
      { label: L('End of track', 'Final de la canción'), onSelect: () => start({ trackEnd: true }) },
    ],
  };
}
