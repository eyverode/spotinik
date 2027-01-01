import { L } from './i18n.js';
import { log, request } from './bridge.js';
import * as player from './player.js';
import { openDialog } from './menu.js';

// Pause quand le volume du système tombe à zéro sur la sortie choisie, reprise quand il remonte.
// Seule une pause posée ici est reprise : une pause faite à la main reste une pause.
// « -2 » : l'ancien réglage a pu être coupé par une fenêtre ouverte à tort, il n'est pas repris.
const STORAGE_KEY = 'spotirust-output-pause-2';
const POLL_MS = 1000;
const SILENT = 0.001;
// Relancer aussitôt après la pause automatique : sans doute qu'on voulait jouer son coupé, la désactivation est proposée.
const QUICK_RESUME_MS = 2000;
const RESUME_CONFIRM_MS = 1000;

// Activée par défaut : seul un refus explicite l'enregistre coupée.
let enabled = localStorage.getItem(STORAGE_KEY) !== '0';
let pausedAt = 0;
let asking = false;
let timer = null;
let pausedHere = false;
// Relancé à la main pendant le silence : on ne remet pas en pause avant que le volume soit remonté.
let overridden = false;
let checking = false;

export const outputPauseEnabled = () => enabled;

export function setOutputPause(on) {
  enabled = on;
  localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
  pausedHere = false;
  overridden = false;
  schedule();
  log(`pause au volume nul : ${on ? 'activée' : 'coupée'}`);
}

async function check() {
  if (checking) return;
  // En pause faite à la main, il n'y a rien à reprendre : inutile de relire le volume.
  if (!pausedHere && player.getState().paused) return;
  checking = true;
  try {
    const volume = await request('audio_output_volume');
    // Sortie sans réglage de volume (HDMI, AirPlay) : rien à suivre.
    if (!enabled || typeof volume !== 'number') return;
    const { paused, track } = player.getState();
    if (volume > SILENT) {
      overridden = false;
      if (!pausedHere) return;
      pausedHere = false;
      if (paused && track) {
        log('volume revenu : reprise de la lecture');
        await player.toggle();
      }
    } else if (!paused && track && !pausedHere && !overridden) {
      pausedHere = true;
      pausedAt = Date.now();
      log('volume de la sortie à zéro : lecture en pause');
      await player.toggle();
    }
  } catch (error) {
    log(`pause au volume nul : ${error.message}`);
  } finally {
    checking = false;
  }
}

let wasPaused = null;
let resumeTimer = null;

// La pause s'affiche avant que le lecteur l'applique : un état en retard peut encore annoncer la lecture.
// Seule une lecture qui tient compte comme une relance à la main.
function onPlayer({ paused }) {
  if (pausedHere && wasPaused === true && !paused) {
    const quick = Date.now() - pausedAt <= QUICK_RESUME_MS;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => confirmResume(quick), RESUME_CONFIRM_MS);
  }
  wasPaused = paused;
}

function confirmResume(quick) {
  if (!pausedHere || player.getState().paused) return;
  pausedHere = false;
  overridden = true;
  if (quick) offerDisable();
}

async function offerDisable() {
  if (asking) return;
  asking = true;
  try {
    const answer = await openDialog({
      title: L('Turn off pausing on mute?', '¿Dejar de pausar al silenciar?'),
      message: L('Music paused because the output volume is at zero, and you started it again right away. You can turn this automatic pause off; turn it back on in Settings, Playback.', 'La música se pausó porque el volumen de la salida está a cero, y la pusiste de nuevo enseguida. Puedes apagar esta pausa automática; se reactiva en Ajustes, Reproducción.'),
      confirmLabel: L('Turn off', 'Desactivar'),
      cancelLabel: L('Keep', 'Conservar'),
      focusCancel: true,
    });
    if (answer) setOutputPause(false);
  } finally {
    asking = false;
  }
}

function schedule() {
  clearInterval(timer);
  timer = enabled ? setInterval(check, POLL_MS) : null;
}

export function initOutputPause() {
  player.subscribe(onPlayer);
  schedule();
}
