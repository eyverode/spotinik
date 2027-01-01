import { L, LANGUAGE, LANGUAGES, LOCALE, setLanguage } from './i18n.js';
import { el, hdCoversEnabled, setHdCovers } from './dom.js';
import { icon } from './icons.js';
import * as player from './player.js';
import { outputPauseEnabled, setOutputPause } from './output-pause.js';
import { mediaPauseEnabled, setMediaPause } from './media-pause.js';
import { outputEqEnabled, setOutputEq, knownOutputs, outputCurve, setOutputCurve, onOutputEq, refreshOutputs } from './output-eq.js';
import { accountSyncEnabled, setAccountSync } from './account-sync.js';
import { exportSettings, importSettings } from './settings-backup.js';
import { BAND_COUNTS, RANGES, EQ_PRESETS, PRESETS, subscribe, update, setBandGain, setBandCount, applyEqPreset, applyPreset, reset, generateMix, describe, setPlaying, retryAudio, onLevels, listMixes, canSaveMix, saveMix, overwriteMix, removeMix, applyMix, getKaraoke, onKaraoke, downloadKaraoke, getSettings, listEqPresets, canSaveEqPreset, saveEqPreset, removeEqPreset, eqPresetCurve, NORMALIZE_LEVELS, getNormalize, setNormalize, QUALITY_LEVELS, getQuality, setQuality, compareOriginal } from './fx.js';
import { ACCENTS, BASES, CUSTOM_BASE, readTheme, writeTheme } from './theme.js';
import { BACKDROPS, BACKDROP_COVER, TEXT_SIZES, STAGE_RANGES, readStagePrefs, writeStagePrefs, resetStagePrefs } from './stage-prefs.js';
import { readToastPrefs, writeToastPrefs, previewToast } from './toast.js';
import { HAPTIC_STRENGTHS, MUSIC_DETAILS, MUSIC_DELAY, MUSIC_POWER, readHapticPrefs, writeHapticPrefs, previewHaptic } from './haptics.js';
import { openDialog, openMenu, notify } from './menu.js';
import { request, send } from './bridge.js';
import { writeClipboard } from './actions.js';
import { IS_LINUX, IS_MAC, THIS_DEVICE } from './platform.js';
import { listPlugins, onPluginsChange, setPluginEnabled, setPluginParam, resetPluginParams, pluginsFolder, pluginSettingsPages, openPluginsSettings, setPluginOrder, storeList, storeInstall, storeRemove, openPluginGuide, openPluginAuthor } from './plugins.js';
import { listenbrainzState, askListenbrainzLink, logoutListenbrainz, readListenbrainzPrefs, writeListenbrainzPrefs, syncListenbrainz, forgetListenbrainzHistory, listenbrainzHistorySize, listenbrainzSyncedAt, problemText, lovedStats, listenbrainzRecommendations, openListenbrainzPlaylist } from './listenbrainz.js';
import { readDeskPrefs, writeDeskPrefs, GLOBAL_SHORTCUTS, GLOBAL_PREFIX } from './desk.js';
import { SHORTCUTS, FIXED_SHORTCUTS, comboOf, comboFor, keysOf, assign, clear as clearShortcut, resetAll, isCustom } from './shortcuts.js';

const NO_EFFECT = L('No effects', 'Sin efectos');
const NBSP = ' ';
const MINUS = '−';
const KILO = 1000;
const MS_PER_SECOND = 1000;
const PERCENT = 100;
const PANEL_LEAVE_MS = 220;
const GAIN = RANGES.gain;
const EQ_STEP_DB = 0.5;
const EQ_PAGE_DB = 3;
const EQ_FLAT_ID = 'flat';
const EQ_KEY_STEPS = { ArrowUp: EQ_STEP_DB, ArrowRight: EQ_STEP_DB, ArrowDown: -EQ_STEP_DB, ArrowLeft: -EQ_STEP_DB, PageUp: EQ_PAGE_DB, PageDown: -EQ_PAGE_DB };
const NEUTRAL_KEYS = ['Delete', 'Backspace'];
const SPEED_KEY = 'rate';
const EFFECT_KEYS = Object.keys(RANGES).filter((key) => key !== 'gain');
const PANEL_KNOBS = [SPEED_KEY, 'bass', 'reverb'];
const SPEED_STEPS = [0.75, 1, 1.25, 1.5];
const MODULES = [
  { title: L('Bass', 'Graves'), hint: L('Lifts the low end.', 'Refuerza la parte baja del espectro.'), iconName: 'speaker', keys: ['bass'] },
  { title: L('Filter', 'Filtro'), hint: L('Muffles the highs, like a distant sound.', 'Apaga los agudos, como un sonido lejano.'), iconName: 'sliders', keys: ['lowpass'] },
  { title: L('Reverb', 'Reverberación'), hint: L('Puts the sound in a room.', 'Mete el sonido en una sala.'), iconName: 'disc', keys: ['reverb', 'reverbSize'] },
  { title: L('Echo', 'Eco'), hint: L('Repeats the sound after a delay.', 'Repite el sonido tras un retardo.'), iconName: 'repeat', keys: ['echo', 'echoTime'] },
  { title: '8D', hint: L('Spins the sound around you. Best on headphones.', 'Hace girar el sonido a tu alrededor. Mejor con audífonos.'), iconName: 'refresh', keys: ['pan8d', 'pan8dPeriod'] },
  { title: 'Punch', hint: L('A compressor that snaps the kicks and tightens the bass.', 'Un compresor que hace pegar los bombos y aprieta los graves.'), iconName: 'speaker', keys: ['punch'] },
  { title: L('Stereo width', 'Amplitud estéreo'), hint: L('To the left, the sound narrows down to mono. To the right, it opens up around you.', 'A la izquierda, el sonido se cierra hasta quedar en mono. A la derecha, se abre a tu alrededor.'), iconName: 'mix', keys: ['width'] },
  { title: 'Karaoke', hint: L('An AI separates the voice from the instruments and removes it. The sound runs about a second late.', 'Una IA separa la voz de los instrumentos y la quita. El sonido llega con cerca de un segundo de retraso.'), iconName: 'lyrics', keys: ['karaoke'] },
  { title: 'Lo-fi', hint: L('Grainy, digital sound, like an old 8-bit console.', 'Sonido granulado y digital, como una consola vieja de 8 bits.'), iconName: 'mixer', keys: ['lofi'] },
  { title: L('Vinyl', 'Vinilo'), hint: L('Crackle, hiss and a softer sound, like an old record.', 'Chasquidos, soplo y un sonido más suave, como un disco viejo.'), iconName: 'disc', keys: ['vinyl'] },
];
const SLIDER_KEY_STEPS = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
const TITLE = L('Audio effects', 'Efectos de audio');
const PITCH_LABEL = L('Keep pitch', 'Mantener el tono');
const PITCH_HINT = L('On, only the speed changes. Off, pitch follows speed, slowed or nightcore style.', 'Activado, solo cambia la velocidad. Desactivado, el tono sigue a la velocidad, al estilo slowed o nightcore.');
const METERS_LABEL = L('Live meters', 'Medidores reales');
const METERS_HINT = L('The playing bars follow the real sound (lows, mids, highs). Keeps the audio engine running, even without effects.', 'Las barras de reproducción siguen el sonido real (graves, medios y agudos). Mantiene activo el motor de audio, aunque no haya efectos.');
const PROCESSING_LABEL = L('Audio processing', 'Procesado de audio');
const PROCESSING_HINT = L('Off, the engine captures nothing: bass, reverb, echo, 8D, filter and equaliser stay saved but inactive. Speed and pitch keep working.', 'Apagado, el motor no captura nada: graves, reverberación, eco, 8D, filtro y ecualizador quedan guardados pero inactivos. La velocidad y el tono siguen funcionando.');
const BLOCKED_FLAG = L('Unavailable', 'No disponible');
const BLOCKED_TEXTS = {
  denied: IS_LINUX
    ? {
        short: L('Spotinik’s sound couldn’t be captured: music plays normally, only speed works.', 'No se pudo capturar el sonido de Spotinik: la música suena normal y solo actúa la velocidad.'),
        notice: L('The engine can’t hear Spotinik: music plays normally, without effects. Restart the app; if nothing changes, attach the log (run spotinik in a terminal) to your report.', 'El motor no oye a Spotinik: la música suena normal, sin efectos. Reinicia la app; si no cambia nada, adjunta el registro (abre spotinik en una terminal) a tu reporte.'),
      }
    : {
        short: L('macOS didn’t allow sound capture: music plays normally, only speed works.', 'macOS no permitió capturar el sonido: la música suena normal y solo actúa la velocidad.'),
        notice: L('Spotinik isn’t allowed to capture its own sound: music plays normally, without effects. Click Allow and macOS will ask again.', 'Spotinik no tiene permiso para capturar su propio sonido: la música suena normal, sin efectos. Pulsa Permitir y macOS volverá a preguntar.'),
      },
  unsupported: IS_LINUX
    ? {
        short: L('Sound effects need PulseAudio or PipeWire and the pulseaudio-utils package: only speed works.', 'Los efectos necesitan PulseAudio o PipeWire y el paquete pulseaudio-utils: solo actúa la velocidad.'),
        notice: L('Sound effects need PulseAudio, or PipeWire with pipewire-pulse, and the pulseaudio-utils package (pactl, parec and pacat). Speed and pitch work; bass, reverb, echo, 8D, filter and equaliser don’t.', 'Los efectos necesitan PulseAudio, o PipeWire con pipewire-pulse, y el paquete pulseaudio-utils (pactl, parec y pacat). La velocidad y el tono funcionan; los graves, la reverberación, el eco, el 8D, el filtro y el ecualizador no.'),
      }
    : IS_MAC
    ? {
        short: L('Sound effects need macOS 14.2 or later: only speed works.', 'Los efectos necesitan macOS 14.2 o posterior: solo actúa la velocidad.'),
        notice: L('Sound effects need macOS 14.2 or later. Speed and pitch work; bass, reverb, echo, 8D, filter and equaliser don’t.', 'Los efectos necesitan macOS 14.2 o posterior. La velocidad y el tono funcionan; los graves, la reverberación, el eco, el 8D, el filtro y el ecualizador no.'),
      }
    : {
        short: L('Sound effects need Windows 10 (version 2004) or later: only speed works.', 'Los efectos necesitan Windows 10 (versión 2004) o posterior: solo actúa la velocidad.'),
        notice: L('Sound effects need Windows 10 (version 2004) or later. Speed and pitch work; bass, reverb, echo, 8D, filter and equaliser don’t.', 'Los efectos necesitan Windows 10 (versión 2004) o posterior. La velocidad y el tono funcionan; los graves, la reverberación, el eco, el 8D, el filtro y el ecualizador no.'),
      },
};
const STATUS_UNLINKED = L('Play a track to turn effects on', 'Pon una canción para activar los efectos');
const STATUS_TEXTS = {
  idle: L('Player connected, the audio engine starts with the first effect', 'Reproductor conectado; el motor de audio arranca con el primer efecto'),
  probing: L('Starting the audio engine… macOS may ask for permission', 'Arrancando el motor de audio… macOS puede pedirte permiso'),
  ok: L('Audio engine running', 'Motor de audio activo'),
  error: L('The audio engine failed, sound effects are off', 'El motor de audio falló; los efectos están apagados'),
};
// Les aigus portent bien moins d'énergie que les graves : chaque bande a son propre gain d'affichage.
const METER_BOOSTS = [2.2, 3.6, 7];
const METER_FLOOR = 0.14;
const METER_TARGETS = '.is-current .bars, .side-device.is-active .bars';


const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const compact = (value, digits) => value.toLocaleString(LOCALE, { maximumFractionDigits: digits, useGrouping: false });
const formatRate = (value) => `${value.toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}×`;
const formatDecibels = (value) => `${signed(value)}${NBSP}dB`;
const formatPercent = (value) => `${Math.round(value * PERCENT)}${NBSP}%`;
const formatWidth = (value) => (value === 0 ? 'Normal' : value <= -1 ? 'Mono' : `${value > 0 ? '+' : '−'}${Math.round(Math.abs(value) * PERCENT)}${NBSP}%`);
const formatBalance = (value) => (value === 0 ? L('Centre', 'Centro') : `${Math.round(Math.abs(value) * PERCENT)}${NBSP}% ${value < 0 ? L('left', 'a la izquierda') : L('right', 'a la derecha')}`);
const formatSeconds = (value) => `${compact(value, 1)}${NBSP}s`;
const formatMilliseconds = (value) => `${Math.round(value * MS_PER_SECOND)}${NBSP}ms`;
const formatFrequency = (hertz) => (hertz >= KILO ? `${compact(hertz / KILO, 1)}${NBSP}kHz` : `${hertz}${NBSP}Hz`);
const isBlocked = (status) => status.audio === 'blocked';
const blockedTexts = (status) => BLOCKED_TEXTS[status.reason] ?? BLOCKED_TEXTS.denied;
// Le résumé du moteur sépare valeur et unité par une espace simple : on la rend insécable pour l'affichage.
const summarize = () => describe().replace(/ (%|dB)/g, `${NBSP}$1`);

function signed(value) {
  if (value > 0) return `+${compact(value, 1)}`;
  if (value < 0) return `${MINUS}${compact(-value, 1)}`;
  return '0';
}

// « tag » : nom court repris dans le résumé d'un préréglage ; absent pour les réglages secondaires.
const KNOBS = {
  rate: { label: L('Speed', 'Velocidad'), step: 0.01, format: formatRate, tag: '' },
  bass: { label: L('Bass', 'Graves'), step: 0.5, format: formatDecibels, tag: 'graves' },
  reverb: { label: 'Reverb', step: 0.01, format: formatPercent, tag: 'reverb' },
  reverbSize: { label: L('Size', 'Tamaño'), ariaLabel: L('Reverb size', 'Tamaño de la reverb'), step: 0.1, format: formatSeconds },
  echo: { label: L('Echo', 'Eco'), step: 0.01, format: formatPercent, tag: L('echo', 'eco') },
  echoTime: { label: L('Delay', 'Retardo'), ariaLabel: L('Echo delay', 'Retardo del eco'), step: 0.01, format: formatMilliseconds },
  pan8d: { label: '8D', step: 0.01, format: formatPercent, tag: '8D' },
  pan8dPeriod: { label: L('Turn', 'Vuelta'), ariaLabel: L('Length of one 8D turn', 'Duración de una vuelta 8D'), step: 0.5, format: formatSeconds },
  lowpass: { label: L('Filter', 'Filtro'), step: 0.01, format: formatPercent, tag: 'filtre' },
  punch: { label: 'Punch', step: 0.01, format: formatPercent, tag: 'punch' },
  karaoke: { label: L('Voice removed', 'Voz quitada'), ariaLabel: 'Karaoke', step: 0.01, format: formatPercent, tag: 'karaoke' },
  lofi: { label: L('Crush', 'Aplastado'), ariaLabel: 'Lo-fi', step: 0.01, format: formatPercent, tag: 'lo-fi' },
  width: { label: L('Width', 'Amplitud'), ariaLabel: L('Stereo width', 'Amplitud estéreo'), step: 0.01, format: formatWidth, tag: 'largeur' },
  vinyl: { label: L('Grain', 'Grano'), ariaLabel: L('Vinyl grain', 'Grano del vinilo'), step: 0.01, format: formatPercent, tag: 'vinyle' },
  balance: { label: 'Balance', ariaLabel: L('Left-right balance', 'Balance izquierda-derecha'), step: 0.01, format: formatBalance },
};

function pressable(className, children, onPress, attrs = {}) {
  const node = el('button', { class: className, attrs: { type: 'button', ...attrs } }, children);
  node.addEventListener('click', () => {
    if (node.getAttribute('aria-disabled') !== 'true') onPress();
  });
  return node;
}

function setLocked(nodes, locked) {
  for (const node of nodes) node.setAttribute('aria-disabled', String(locked));
}

function replay(node, className) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}

function combine(node, controls) {
  return {
    node,
    sync(settings, status) {
      for (const control of controls) control.sync(settings, status);
    },
  };
}

// Curseur horizontal dans le style de la barre de lecture : rail épais, repère vertical à la couleur d'accent.
function createSlider({ label, ariaLabel, min, max, neutral, step, format, onChange }) {
  const valueText = el('span', { class: 'dial-value' });
  const track = el('div', {
    class: neutral > min ? 'dial-track has-neutral' : 'dial-track',
    attrs: { role: 'slider', tabindex: '0', 'aria-label': ariaLabel ?? label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-disabled': 'false' },
  }, [el('span', { class: 'dial-fill' }), el('span', { class: 'dial-neutral' }), el('span', { class: 'dial-thumb' })]);
  const node = el('div', { class: 'dial' }, [el('div', { class: 'dial-head' }, [el('span', { class: 'dial-label', text: label }), valueText]), track]);
  const state = { value: null, dragging: false, disabled: false };
  const ratio = (value) => (value - min) / (max - min);
  track.style.setProperty('--dial-neutral', ratio(neutral).toFixed(4));

  function show(value) {
    state.value = value;
    track.style.setProperty('--dial-pos', ratio(value).toFixed(4));
    valueText.textContent = format(value);
    valueText.classList.toggle('is-set', value !== neutral);
    track.setAttribute('aria-valuenow', value);
    track.setAttribute('aria-valuetext', format(value));
  }

  function commit(raw) {
    const snapped = Number(clamp(Math.round(raw / step) * step, min, max).toFixed(4));
    if (snapped === state.value) return;
    show(snapped);
    onChange(snapped);
  }

  const valueAt = (event) => {
    const box = track.getBoundingClientRect();
    return box.width ? min + clamp((event.clientX - box.left) / box.width, 0, 1) * (max - min) : neutral;
  };
  const finish = () => {
    state.dragging = false;
    node.classList.remove('is-dragging');
  };
  track.addEventListener('pointerdown', (event) => {
    if (state.disabled || event.button !== 0) return;
    state.dragging = true;
    node.classList.add('is-dragging');
    track.setPointerCapture(event.pointerId);
    commit(valueAt(event));
  });
  track.addEventListener('pointermove', (event) => {
    if (state.dragging && !state.disabled) commit(valueAt(event));
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) track.addEventListener(name, finish);
  track.addEventListener('dblclick', () => {
    if (!state.disabled) commit(neutral);
  });
  track.addEventListener('keydown', (event) => {
    if (state.disabled || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key in SLIDER_KEY_STEPS) commit(state.value + SLIDER_KEY_STEPS[event.key] * step);
    else if (event.key === 'Home') commit(min);
    else if (event.key === 'End') commit(max);
    else if (NEUTRAL_KEYS.includes(event.key)) commit(neutral);
    else return;
    event.preventDefault();
  });

  return {
    node,
    set(value) {
      if (!state.dragging && value !== state.value) show(value);
    },
    setDisabled(disabled) {
      state.disabled = disabled;
      node.classList.toggle('is-disabled', disabled);
      track.setAttribute('aria-disabled', String(disabled));
    },
  };
}

function sliderControl(key) {
  const spec = KNOBS[key];
  const range = RANGES[key];
  const slider = createSlider({ label: spec.label, ariaLabel: spec.ariaLabel, min: range.min, max: range.max, neutral: range.neutral, step: spec.step, format: spec.format, onChange: (value) => update({ [key]: value }) });
  return {
    node: slider.node,
    sync(settings, status) {
      slider.set(settings[key]);
      slider.setDisabled(key !== SPEED_KEY && isBlocked(status));
    },
  };
}

function settingSwitch(key, label) {
  const node = pressable('fx-switch', [
    el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
    el('span', { class: 'fx-switch-label', text: label }),
  ], () => update({ [key]: node.getAttribute('aria-checked') !== 'true' }), { role: 'switch', 'aria-checked': 'false' });
  return {
    node,
    sync(settings) {
      node.setAttribute('aria-checked', String(settings[key]));
    },
  };
}

const pitchSwitch = () => settingSwitch('preservePitch', PITCH_LABEL);

function matchesPreset(settings, preset) {
  const pitch = preset.values.preservePitch ?? false;
  return settings.preservePitch === pitch && EFFECT_KEYS.every((key) => settings[key] === (preset.values[key] ?? RANGES[key].neutral));
}

function presetSummary(values) {
  const parts = Object.keys(KNOBS)
    .filter((key) => key in values && KNOBS[key].tag !== undefined)
    .map((key) => `${KNOBS[key].tag}${NBSP}${KNOBS[key].format(values[key])}`.trim());
  return parts.length ? parts.join(' · ') : NO_EFFECT;
}

function summaryLine(className) {
  const node = el('p', { class: className, attrs: { 'aria-live': 'polite' } });
  return {
    node,
    sync() {
      const text = summarize();
      if (node.textContent !== text) node.textContent = text;
    },
  };
}

function resetButton(className, children) {
  return pressable(className, children, reset, { title: L('Reset all', 'Restablecer todo'), 'aria-label': L('Reset all', 'Restablecer todo') });
}

/* Panneau flottant */

const QUICK_STORAGE_KEY = 'spotirust.fx-quick';
// Le karaoké reste sur sa carte : il demande une confirmation et un téléchargement qu'un curseur rapide sauterait.
const QUICK_EXCLUDED = new Set(['karaoke']);
const QUICK_MAX = 8;

function readQuick() {
  try {
    const stored = JSON.parse(localStorage.getItem(QUICK_STORAGE_KEY) ?? 'null');
    const keys = Array.isArray(stored?.keys) ? stored.keys.filter((key) => key in KNOBS && !QUICK_EXCLUDED.has(key)) : null;
    return { keys: keys?.length ? [...new Set(keys)].slice(0, QUICK_MAX) : [...PANEL_KNOBS], columns: stored?.columns === 2 ? 2 : 1 };
  } catch {
    return { keys: [...PANEL_KNOBS], columns: 1 };
  }
}

function writeQuick(quick) {
  localStorage.setItem(QUICK_STORAGE_KEY, JSON.stringify(quick));
}

function buildPanel(openSettings) {
  const quick = readQuick();
  let editing = false;
  let knobs = [];
  let last = null;
  const blockedNote = el('p', { class: 'fx-panel-blocked' });
  const link = pressable('link fx-panel-link', [el('span', { text: L('All settings', 'Todos los ajustes') }), icon('chevron', 14)], openSettings);
  const grid = el('div', { class: 'fx-panel-knobs' });
  const adder = el('div', { class: 'fx-quick-add', attrs: { role: 'group', 'aria-label': L('Add an effect', 'Añadir un efecto') } });
  const layoutButtons = [1, 2].map((columns) => pressable('fx-chip', [document.createTextNode(columns === 1 ? L('1 column', '1 columna') : L('2 columns', '2 columnas'))], () => {
    quick.columns = columns;
    save();
  }, { 'aria-pressed': 'false' }));
  const editor = el('div', { class: 'fx-quick-editor' }, [
    el('span', { class: 'fx-quick-heading', text: L('Layout', 'Distribución') }),
    el('div', { class: 'fx-chips', attrs: { role: 'group', 'aria-label': L('Layout', 'Distribución') } }, layoutButtons),
    el('span', { class: 'fx-quick-heading', text: L('Add', 'Añadir') }),
    adder,
  ]);
  const edit = pressable('fx-icon-button fx-quick-edit', [icon('edit', 15)], () => {
    editing = !editing;
    render();
  }, { 'aria-label': L('Edit quick effects', 'Editar los efectos rápidos'), title: L('Edit quick effects', 'Editar los efectos rápidos'), 'aria-pressed': 'false' });
  const node = el('div', { class: 'fx-panel', attrs: { role: 'dialog', 'aria-label': TITLE, tabindex: '-1' } }, [
    el('div', { class: 'fx-panel-head' }, [el('span', { class: 'fx-panel-title', text: L('Effects', 'Efectos') }), el('span', { class: 'fx-panel-tools' }, [edit, resetButton('fx-icon-button fx-reset', [icon('reset', 15)])])]),
    grid,
    editor,
    el('div', { class: 'fx-panel-foot' }, [blockedNote, el('div', { class: 'fx-panel-foot-row' }, [link, mixPicker(openSettings)])]),
  ]);

  function save() {
    writeQuick(quick);
    render();
  }

  function knobCard(key) {
    const control = sliderControl(key);
    const remove = pressable('fx-quick-remove', [icon('close', 12)], () => {
      quick.keys = quick.keys.filter((name) => name !== key);
      save();
    }, { 'aria-label': L(`Remove ${KNOBS[key].ariaLabel ?? KNOBS[key].label}`, `Quitar ${KNOBS[key].ariaLabel ?? KNOBS[key].label}`), title: L('Remove', 'Quitar') });
    // Le dernier curseur reste : un panneau vide ne servirait à rien.
    if (quick.keys.length <= 1) remove.setAttribute('aria-disabled', 'true');
    return { node: el('div', { class: 'fx-quick-item' }, [control.node, remove]), sync: control.sync };
  }

  function render() {
    knobs = quick.keys.map(knobCard);
    grid.replaceChildren(...knobs.map((knob) => knob.node));
    grid.classList.toggle('is-two', quick.columns === 2);
    grid.classList.toggle('is-odd', quick.keys.length % 2 === 1);
    node.classList.toggle('is-editing', editing);
    node.classList.toggle('is-wide', quick.columns === 2);
    edit.setAttribute('aria-pressed', String(editing));
    layoutButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(quick.columns === index + 1)));
    const missing = Object.keys(KNOBS).filter((key) => !quick.keys.includes(key) && !QUICK_EXCLUDED.has(key));
    const full = quick.keys.length >= QUICK_MAX;
    adder.replaceChildren(...missing.map((key) => {
      const chip = pressable('fx-chip fx-quick-chip', [icon('plus', 12), document.createTextNode(KNOBS[key].ariaLabel ?? KNOBS[key].label)], () => {
        quick.keys = [...quick.keys, key];
        save();
      });
      if (full) chip.setAttribute('aria-disabled', 'true');
      return chip;
    }));
    if (last) for (const knob of knobs) knob.sync(...last);
  }

  render();
  return {
    node,
    sync(settings, status) {
      last = [settings, status];
      for (const knob of knobs) knob.sync(settings, status);
      blockedNote.hidden = !isBlocked(status);
      blockedNote.textContent = blockedTexts(status).short;
    },
  };
}

function createPanelController(button, onOpenSettings) {
  let current = null;

  function close({ refocus = false } = {}) {
    if (!current) return;
    const { node, release } = current;
    current = null;
    release();
    button.setAttribute('aria-expanded', 'false');
    button.classList.remove('is-open');
    if (refocus || node.contains(document.activeElement)) button.focus({ preventScroll: true });
    node.classList.remove('is-open');
    setTimeout(() => node.remove(), PANEL_LEAVE_MS);
  }

  function watchDismissal(node) {
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close({ refocus: true });
    };
    const onPointer = (event) => {
      // Le menu des mix s'ouvre hors du panneau : y choisir un mix ne doit pas le fermer.
      if (!node.contains(event.target) && !button.contains(event.target) && !event.target.closest?.('[role="menu"]')) close();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer, true);
    };
  }

  function open() {
    const panel = buildPanel(() => {
      close({ refocus: true });
      onOpenSettings?.();
    });
    document.body.append(panel.node);
    const unsubscribe = subscribe(panel.sync);
    const unwatch = watchDismissal(panel.node);
    current = { node: panel.node, release: () => { unsubscribe(); unwatch(); } };
    button.setAttribute('aria-expanded', 'true');
    button.classList.add('is-open');
    void panel.node.offsetWidth;
    panel.node.classList.add('is-open');
    panel.node.focus({ preventScroll: true });
  }

  return { close, toggle: () => (current ? close({ refocus: true }) : open()) };
}

function trackActivity(button, panel) {
  let wasMounted = false;
  const stop = subscribe(() => {
    // Le bouton n'a pas de cycle de vie explicite : retiré du document (déconnexion), il se désabonne seul.
    if (wasMounted && !button.isConnected) {
      panel.close();
      stop();
      return;
    }
    wasMounted = wasMounted || button.isConnected;
    const summary = summarize();
    const label = summary === NO_EFFECT ? TITLE : `${TITLE} : ${summary}`;
    button.classList.toggle('is-active', summary !== NO_EFFECT);
    button.title = label;
    button.setAttribute('aria-label', label);
  });
}

export function createEffectsButton({ onOpenSettings } = {}) {
  const button = el('button', {
    class: 'control fx-button',
    attrs: { type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' },
  }, [icon('mixer', 17), el('span', { class: 'fx-button-dot' })]);
  const panel = createPanelController(button, onOpenSettings);
  button.addEventListener('click', panel.toggle);
  trackActivity(button, panel);
  return button;
}

/* Égaliseur */

function attachBandDrag(band, commit) {
  const { node, slider, state } = band;
  const gainAt = (event) => {
    const box = slider.getBoundingClientRect();
    const half = box.height / 2;
    return half ? ((box.top + half - event.clientY) / half) * GAIN.max : 0;
  };
  const finish = () => {
    state.dragging = false;
    node.classList.remove('is-dragging');
  };
  slider.addEventListener('pointerdown', (event) => {
    if (state.disabled || event.button !== 0) return;
    state.dragging = true;
    node.classList.add('is-dragging');
    slider.setPointerCapture(event.pointerId);
    commit(gainAt(event));
  });
  slider.addEventListener('pointermove', (event) => {
    if (state.dragging && !state.disabled) commit(gainAt(event));
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) slider.addEventListener(name, finish);
  slider.addEventListener('dblclick', () => {
    if (!state.disabled) commit(GAIN.neutral);
  });
}

function attachBandKeys(band, commit) {
  band.slider.addEventListener('keydown', (event) => {
    if (band.state.disabled || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key in EQ_KEY_STEPS) commit(band.state.gain + EQ_KEY_STEPS[event.key]);
    else if (event.key === 'Home') commit(GAIN.min);
    else if (event.key === 'End') commit(GAIN.max);
    else if (NEUTRAL_KEYS.includes(event.key)) commit(GAIN.neutral);
    else return;
    event.preventDefault();
  });
}

function createBand(index, frequency) {
  const label = formatFrequency(frequency);
  const valueText = el('span', { class: 'eq-value' });
  const slider = el('div', {
    class: 'eq-slider',
    attrs: { role: 'slider', tabindex: '0', 'aria-label': L(`${label} band`, `Banda de ${label}`), 'aria-orientation': 'vertical', 'aria-valuemin': GAIN.min, 'aria-valuemax': GAIN.max, 'aria-disabled': 'false' },
  }, [el('span', { class: 'eq-rail' }), el('span', { class: 'eq-fill' }), el('span', { class: 'eq-thumb' })]);
  const node = el('div', { class: 'eq-band' }, [valueText, slider, el('span', { class: 'eq-frequency', text: label })]);
  node.style.setProperty('--i', index);
  const band = { node, slider, state: { gain: null, dragging: false, disabled: false } };

  function show(gain) {
    band.state.gain = gain;
    slider.style.setProperty('--eq-level', gain / GAIN.max);
    valueText.textContent = signed(gain);
    valueText.classList.toggle('is-set', gain !== GAIN.neutral);
    slider.setAttribute('aria-valuenow', gain);
    slider.setAttribute('aria-valuetext', formatDecibels(gain));
  }

  function commit(gain) {
    const snapped = clamp(Math.round(gain / EQ_STEP_DB) * EQ_STEP_DB, GAIN.min, GAIN.max);
    if (snapped === band.state.gain) return;
    show(snapped);
    setBandGain(index, snapped);
  }

  attachBandDrag(band, commit);
  attachBandKeys(band, commit);
  return {
    node,
    set(gain) {
      if (!band.state.dragging && gain !== band.state.gain) show(gain);
    },
    setDisabled(disabled) {
      band.state.disabled = disabled;
      slider.setAttribute('aria-disabled', String(disabled));
    },
  };
}

function bandCountSelector() {
  const buttons = BAND_COUNTS.map((count) => pressable('fx-segment', [document.createTextNode(String(count))], () => setBandCount(count), { 'aria-pressed': 'false', 'aria-label': L(`${count} bands`, `${count} bandas`) }));
  const node = el('div', { class: 'fx-segmented', attrs: { role: 'group', 'aria-label': L('Number of bands', 'Número de bandas') } }, [el('span', { class: 'fx-segmented-thumb' }), ...buttons]);
  node.style.setProperty('--fx-segments', BAND_COUNTS.length);
  return {
    node,
    buttons,
    sync(settings) {
      const active = BAND_COUNTS.indexOf(settings.bandCount);
      node.style.setProperty('--fx-segment', active);
      buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === active)));
    },
  };
}

function buildGraph(bandsNode) {
  const axis = el('div', { class: 'eq-axis', attrs: { 'aria-hidden': 'true' } }, [
    el('span', { text: signed(GAIN.max) }),
    el('span', { text: `0${NBSP}dB` }),
    el('span', { text: signed(GAIN.min) }),
  ]);
  const lines = el('div', { class: 'eq-lines', attrs: { 'aria-hidden': 'true' } }, [el('i'), el('i', { class: 'eq-zero' }), el('i')]);
  return el('div', { class: 'eq' }, [axis, el('div', { class: 'eq-plot' }, [lines, bandsNode])]);
}

function equalizerSection() {
  const bandsNode = el('div', { class: 'eq-bands' });
  const counts = bandCountSelector();
  const flatten = pressable('fx-ghost', [document.createTextNode(L('Flatten', 'Dejar plano'))], () => applyEqPreset(EQ_FLAT_ID));
  const presets = EQ_PRESETS.map((preset) => pressable('fx-chip', [document.createTextNode(preset.name)], () => applyEqPreset(preset.id)));
  const saveCurve = pressable('fx-chip fx-eq-save', [icon('plus', 12), document.createTextNode(L('Save', 'Guardar'))], askEqName);
  const mine = el('div', { class: 'fx-chips fx-eq-mine', attrs: { role: 'group', 'aria-label': L('My curves', 'Mis curvas') } });
  let shownMine = null;
  let mineButtons = [];
  const lockable = [...counts.buttons, flatten, ...presets, saveCurve];
  let bands = [];

  function renderMine() {
    const list = listEqPresets();
    const signature = JSON.stringify(list);
    if (signature === shownMine) return;
    shownMine = signature;
    mineButtons = list.map((preset) => {
      const apply = pressable('fx-chip fx-eq-chip', [document.createTextNode(preset.name)], () => applyEqPreset(preset.id));
      const remove = pressable('fx-eq-remove', [icon('close', 11)], async () => {
        const confirmed = await openDialog({ title: L(`Delete “${preset.name}”?`, `¿Eliminar «${preset.name}»?`), message: L('The saved curve goes away. Mixes that use it keep their own copy.', 'La curva guardada desaparece. Los mixes que la usan conservan su propia copia.'), confirmLabel: L('Delete', 'Eliminar'), danger: true });
        if (confirmed) removeEqPreset(preset.id);
      }, { 'aria-label': L(`Delete curve ${preset.name}`, `Eliminar la curva ${preset.name}`), title: L('Delete', 'Eliminar') });
      return { node: el('span', { class: 'fx-eq-mine-item' }, [apply, remove]), buttons: [apply, remove] };
    });
    mine.replaceChildren(...mineButtons.map((item) => item.node), saveCurve);
  }

  function rebuild(frequencies) {
    bands = frequencies.map((frequency, index) => createBand(index, frequency));
    bandsNode.replaceChildren(...bands.map((band) => band.node));
  }

  const node = section(L('Equaliser', 'Ecualizador'), [
    el('div', { class: 'eq-toolbar' }, [counts.node, el('span', { class: 'eq-toolbar-label', text: 'bandes' }), flatten]),
    buildGraph(bandsNode),
    el('div', { class: 'fx-chips', attrs: { role: 'group', 'aria-label': L('Equaliser curves', 'Curvas del ecualizador') } }, presets),
    el('span', { class: 'fx-quick-heading', text: L('My curves', 'Mis curvas') }),
    mine,
  ], { audio: true });

  return {
    node,
    sync(settings, status) {
      const blocked = isBlocked(status);
      if (bands.length !== settings.bandCount) rebuild(settings.frequencies);
      bands.forEach((band, index) => {
        band.set(settings.gains[index]);
        band.setDisabled(blocked);
      });
      counts.sync(settings);
      renderMine();
      setLocked([...lockable, ...mineButtons.flatMap((item) => item.buttons)], blocked);
      node.classList.toggle('is-blocked', blocked);
    },
  };
}

/* Vue Paramètres */

function section(title, children, { audio = false, hint = null, className = '' } = {}) {
  const head = el('div', { class: 'settings-section-head' }, [
    el('h2', { class: 'section-title', text: title }),
    audio ? el('span', { class: 'settings-flag', text: BLOCKED_FLAG }) : null,
  ]);
  return el('section', { class: `settings-section ${className}`.trim() }, [head, hint ? el('p', { class: 'settings-hint', text: hint }) : null, ...children]);
}

function switchRow(control, hint) {
  return el('div', { class: 'switch-row' }, [control.node, el('p', { class: 'settings-hint', text: hint })]);
}

function playbackPage() {
  const speed = sliderControl(SPEED_KEY);
  const pitch = pitchSwitch();
  const processing = settingSwitch('engine', PROCESSING_LABEL);
  const meters = settingSwitch('meters', METERS_LABEL);
  const steps = SPEED_STEPS.map((rate) => pressable('fx-chip', [document.createTextNode(formatRate(rate))], () => update({ rate }), { 'aria-pressed': 'false' }));
  const quick = {
    sync(settings) {
      steps.forEach((button, index) => button.setAttribute('aria-pressed', String(settings.rate === SPEED_STEPS[index])));
    },
  };
  const speedCard = section(L('Speed', 'Velocidad'), [speed.node, el('div', { class: 'fx-chips', attrs: { role: 'group', 'aria-label': L('Common speeds', 'Velocidades habituales') } }, steps)], { className: 'is-big-dial' });
  const optionsCard = section(L('Options', 'Opciones'), [switchRow(processing, PROCESSING_HINT), switchRow(pitch, PITCH_HINT), switchRow(meters, METERS_HINT)]);
  const fade = fadeControl();
  const outputPause = switchNode(L('Pause when sound is muted', 'Pausar cuando se silencia el sonido'), () => {
    setOutputPause(!outputPauseEnabled());
    outputPause.setAttribute('aria-checked', String(outputPauseEnabled()));
  });
  outputPause.setAttribute('aria-checked', String(outputPauseEnabled()));
  const mediaPause = switchNode(L('Pause for other sounds', 'Pausar si suena otra cosa'), () => {
    setMediaPause(!mediaPauseEnabled());
    mediaPause.setAttribute('aria-checked', String(mediaPauseEnabled()));
  });
  mediaPause.setAttribute('aria-checked', String(mediaPauseEnabled()));
  const outputCard = section(L('Audio output', 'Salida de audio'), [
    switchRow({ node: outputPause }, L('When the chosen output’s volume drops to zero, music pauses, and it resumes as soon as you turn it up. A pause you make yourself is never undone.', 'Cuando el volumen de la salida elegida baja a cero, la música se pausa, y sigue en cuanto lo subes. Una pausa hecha a mano nunca se deshace.')),
    switchRow({ node: mediaPause }, L('When a video or audio starts in a browser, video player or messaging app (voice message), music pauses, and it resumes a few seconds after it ends. It also stops while you talk to voice mode in Claude or ChatGPT. Calls and voice rooms (Discord, Zoom) don’t pause it. On Mac it needs macOS 14.4 or later.', 'Cuando empieza un video o audio en un navegador, un reproductor o una app de mensajes (nota de voz), la música se pausa, y sigue unos segundos después de que termina. También se corta mientras hablas con el modo de voz de Claude o ChatGPT. Las llamadas y salas de voz (Discord, Zoom) no la cortan. En Mac necesita macOS 14.4 o posterior.')),
  ]);
  const accountSync = switchNode(L('Sync between my computers', 'Sincronizar entre mis computadores'), () => {
    setAccountSync(!accountSyncEnabled());
    accountSync.setAttribute('aria-checked', String(accountSyncEnabled()));
  });
  accountSync.setAttribute('aria-checked', String(accountSyncEnabled()));
  const syncCard = section(L('Between computers', 'Entre computadores'), [
    switchRow({ node: accountSync }, L('Off by default. When on, Spotinik sends your temporary Spotify access token to jam.codealuxz.fr, a server run by the author of SpotiRust, which uses it to check your account. It also sends what is playing here and your playback settings: speed, effects, shuffle, Mix and crossfade. Spotinik can’t verify what that server keeps.', 'Apagada de fábrica. Al activarla, Spotinik envía tu token temporal de Spotify a jam.codealuxz.fr, un servidor del autor de SpotiRust, que lo usa para comprobar tu cuenta. También envía lo que suena aquí y tus ajustes de reproducción: velocidad, efectos, aleatorio, Mix y fundido. Spotinik no puede comprobar qué guarda ese servidor.')),
  ]);
  const qualityPicker = choiceRow(L('Sound quality', 'Calidad del sonido'), QUALITY_LEVELS, setQuality);
  const compare = compareButton();
  const qualityCard = section(L('Sound quality', 'Calidad del sonido'), [qualityPicker.node, compare.node], {
    audio: true,
    hint: L('Opens up the highs, clears the low mids that Spotify’s compression squashes and revives harmonics, at equal volume. It embellishes the captured sound, it isn’t lossless: what encoding lost doesn’t come back. Uses the audio engine, which must be on in Options.', 'Abre los agudos, despeja los medios graves que aplasta la compresión de Spotify y reaviva los armónicos, al mismo volumen. Embellece el sonido capturado, no es lossless: lo que se perdió al codificar no vuelve. Usa el motor de audio, que debe estar activado en Opciones.'),
  });
  const quality = {
    sync: (settings) => {
      qualityPicker.show(getQuality());
      compare.setReady(settings.engine && getQuality() !== 'normal');
    },
  };
  const levels = choiceRow(L('Volume normalisation', 'Normalización del volumen'), NORMALIZE_LEVELS, setNormalize);
  const normalizeCard = section(L('Normalise volume', 'Normalizar el volumen'), [levels.node], {
    audio: true,
    hint: L('Brings every track towards the same average volume, measured over a few seconds: a song’s own dynamics stay intact, only the gap between tracks shrinks. Uses the audio engine, which must be on in Options.', 'Lleva cada canción hacia un mismo volumen medio, medido en unos segundos: los matices de la canción quedan intactos y solo se reduce la diferencia entre una y otra. Usa el motor de audio, que debe estar activado en Opciones.'),
  });
  const normalize = { sync: () => levels.show(getNormalize()) };
  const mono = settingSwitch('mono', L('Mono sound', 'Sonido mono'));
  const balance = sliderControl('balance');
  const listeningCard = section(L('Listening', 'Escucha'), [switchRow(mono, L('Both ears get the whole song: nothing is lost with a single earbud.', 'Los dos oídos reciben la canción entera: no se pierde nada con un solo audífono.')), balance.node], {
    audio: true,
    hint: L('For a single earbud or an ear that hears less. These settings aren’t part of any mix and use the audio engine, which must be on in Options.', 'Para un solo audífono o un oído que oye menos. Estos ajustes no forman parte de ningún mix y usan el motor de audio, que debe estar activado en Opciones.'),
  });
  return combine(el('div', { class: 'settings-stack' }, [speedCard, fade.node, optionsCard, qualityCard, normalizeCard, listeningCard, outputCard, syncCard]), [speed, processing, pitch, meters, quick, fade, quality, normalize, mono, balance]);
}

const sameCurve = (first, second) => JSON.stringify(first ?? []) === JSON.stringify(second ?? []);

function curveName(curve) {
  if (!curve) return L('Not set yet', 'Sin ajustar todavía');
  if (curve.length === 0) return L('Flat', 'Plana');
  const preset = [...EQ_PRESETS, ...listEqPresets()].find((entry) => sameCurve(eqPresetCurve(entry.id), curve));
  return preset ? preset.name : L('Custom curve', 'Curva personalizada');
}

function outputEqSection() {
  const toggle = switchNode(L('One curve per output', 'Una curva por salida'), () => setOutputEq(!outputEqEnabled()));
  const list = el('div', { class: 'output-eq-list', attrs: { role: 'list' } });
  const empty = el('p', { class: 'settings-hint', text: L('No audio output found.', 'No se encontró ninguna salida de audio.') });

  function curveMenu(anchor, output) {
    const mine = listEqPresets();
    openMenu([
      { heading: output.name },
      ...EQ_PRESETS.map((preset) => ({ label: preset.name, onSelect: () => setOutputCurve(output.uid, eqPresetCurve(preset.id)) })),
      ...(mine.length ? [{ separator: true }, { heading: L('My curves', 'Mis curvas') }, ...mine.map((preset) => ({ label: preset.name, onSelect: () => setOutputCurve(output.uid, eqPresetCurve(preset.id)) }))] : []),
      ...(outputCurve(output.uid) ? [{ separator: true }, { label: L('Forget curve', 'Olvidar la curva'), icon: 'close', onSelect: () => setOutputCurve(output.uid, null) }] : []),
    ], { label: L(`Curve for ${output.name}`, `Curva de ${output.name}`), anchor, below: true });
  }

  let shown = null;
  function render() {
    toggle.setAttribute('aria-checked', String(outputEqEnabled()));
    const outputs = knownOutputs();
    // Relevé toutes les deux secondes : la liste n'est refaite que si une sortie ou une courbe a changé.
    const signature = JSON.stringify(outputs.map((output) => [output.uid, output.name, output.current, outputCurve(output.uid)]));
    if (signature === shown) return;
    shown = signature;
    empty.hidden = outputs.length > 0;
    list.replaceChildren(...outputs.map((output, index) => {
      const pick = pressable('fx-chip', [document.createTextNode(L('Change', 'Cambiar'))], () => curveMenu(pick, output), { 'aria-haspopup': 'menu' });
      const row = el('div', { class: `output-eq-row${output.current ? ' is-current' : ''}`, attrs: { role: 'listitem' } }, [
        el('span', { class: 'output-eq-text' }, [
          el('span', { class: 'output-eq-name', text: output.name }),
          el('span', { class: 'output-eq-curve', text: `${curveName(outputCurve(output.uid))}${output.current ? L(' · in use', ' · en uso') : ''}` }),
        ]),
        pick,
      ]);
      row.style.setProperty('--i', index);
      return row;
    }));
  }

  // La page peut être refaite à chaque ouverture des réglages : une liste qui a quitté l'écran cesse d'écouter.
  let seen = false;
  const stop = onOutputEq(() => {
    if (list.isConnected) {
      seen = true;
      render();
    } else if (seen) {
      stop();
    }
  });
  refreshOutputs();
  render();
  const node = section(L('Equaliser per output', 'Ecualizador por salida'), [
      switchRow({ node: toggle }, L('On, the equaliser remembers the curve you set while an output is playing (headphones, speaker, built-in) and brings it back when you return to it. A new output starts from the current curve.', 'Activado, el ecualizador recuerda la curva que pusiste mientras sonaba una salida (audífonos, parlante, altavoces) y la recupera cuando vuelves a ella. Una salida nueva parte de la curva actual.')),
      list,
      empty,
    ], { audio: true });
  return { node, sync: render };
}

const switchNode = (label, onToggle) => pressable('fx-switch', [
  el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
  el('span', { class: 'fx-switch-label', text: label }),
], onToggle, { role: 'switch', 'aria-checked': 'false' });

// Deux réglages séparés : le fondu classique, et le Mix (bouton de la barre de lecture) qui le remplace tant qu'il est actif.
function fadeControl() {
  const crossfade = switchNode(L('Crossfade', 'Fundido encadenado'), () => player.setCrossfade(!player.getState().crossfade));
  const crossLengths = choiceRow(L('Crossfade length', 'Duración del fundido'), player.CROSSFADE_LENGTHS, (id) => {
    player.setCrossfadeLength(id);
    show();
  });
  const paused = el('p', { class: 'settings-hint', text: L('Paused while Mix is on: it comes back as soon as you turn Mix off.', 'En pausa mientras el Mix está activado: vuelve en cuanto lo apagas.') });
  const mixToggle = switchNode('Mix', () => player.setMix(!player.getState().mix));
  const mixLengths = choiceRow(L('Mix transition length', 'Duración de las mezclas del Mix'), player.MIX_FADES, (id) => {
    player.setMixFade(id);
    show();
  });
  function show() {
    const { crossfade: fading, mix } = player.getState();
    crossfade.setAttribute('aria-checked', String(fading));
    crossLengths.show(player.getCrossfadeLength());
    setLocked([...crossLengths.node.children], !fading || mix);
    paused.hidden = !(fading && mix);
    mixToggle.setAttribute('aria-checked', String(mix));
    mixLengths.show(player.getMixFade());
    setLocked([...mixLengths.node.children], !mix);
  }
  const node = el('div', { class: 'settings-stack' }, [
    section(L('Crossfade', 'Fundido encadenado'), [switchRow({ node: crossfade }, L('In the very last seconds, the volume drops and the next track rises straight away. Nothing else changes: no speed, no pitch, no skipped intro.', 'En los últimos segundos, el volumen baja y la canción siguiente sube enseguida. No cambia nada más: ni velocidad, ni tono, ni introducciones saltadas.')), crossLengths.node, paused]),
    section('Mix', [switchRow({ node: mixToggle }, L('DJ-style transitions: skipped intros, matched tempo, transition effects. It’s the Mix button in the player bar; it replaces crossfade while it’s on.', 'Mezclas de DJ: introducción saltada, tempo cuadrado y efectos de transición. Es el botón Mix de la barra de reproducción; reemplaza al fundido mientras está activado.')), mixLengths.node], { hint: L('Auto picks a different length for each track.', 'Auto elige una duración distinta para cada canción.') }),
  ]);
  // Les Paramètres fermés, l'abonnement se défait : sinon il retient toutes leurs pages à chaque visite.
  let mounted = false;
  const stop = player.subscribe(() => {
    if (mounted && !node.isConnected) {
      stop?.();
      return;
    }
    mounted = mounted || node.isConnected;
    show();
  });
  return { node, sync: show };
}

/* Widgets de la page Effets : chaque carte se déplace par sa poignée, l'ordre est gardé. */
const LAYOUT_STORAGE_KEY = 'spotirust.fx-layout';
const WIDGET_MOVE_MS = 260;
const PLUGIN_WIDGET_PREFIX = 'plugin:';

function readLayout() {
  try {
    const stored = JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((key) => typeof key === 'string') : [];
  } catch {
    return [];
  }
}

function widgetGrip(label) {
  return el('button', { class: 'widget-grip', attrs: { type: 'button', 'aria-label': L(`Move ${label}`, `Mover ${label}`), title: L('Drag to move', 'Arrastra para mover') } }, [icon('grip', 15)]);
}

function asWidget(node, key, label) {
  node.dataset.widget = key;
  node.classList.add('fx-widget');
  node.querySelector('.settings-section-head')?.append(widgetGrip(label));
  return node;
}

// Les autres cartes glissent de leur ancienne place à la nouvelle (technique FLIP).
function moveAnimated(grid, change) {
  const before = new Map([...grid.children].map((child) => [child, child.getBoundingClientRect()]));
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const child of grid.children) {
    const old = before.get(child);
    if (!old || child.classList.contains('is-dragging')) continue;
    const now = child.getBoundingClientRect();
    const dx = old.left - now.left;
    const dy = old.top - now.top;
    if (dx || dy) child.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: WIDGET_MOVE_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }
}

function sortableWidgets(grid, onOrder) {
  const state = { dragging: null };
  const order = () => [...grid.querySelectorAll(':scope > [data-widget]')].map((node) => node.dataset.widget);

  function place(widget, target, after) {
    if (!target || target === widget) return;
    moveAnimated(grid, () => target[after ? 'after' : 'before'](widget));
  }

  // Positions de mise en page (offset*), insensibles aux animations en cours : sinon les cartes qui glissent
  // passent sous le curseur et la carte saisie fait des allers-retours.
  const spot = (node) => ({ left: node.offsetLeft, top: node.offsetTop, right: node.offsetLeft + node.offsetWidth, bottom: node.offsetTop + node.offsetHeight });

  grid.addEventListener('pointerdown', (event) => {
    const grip = event.target.closest('.widget-grip');
    if (!grip || event.button !== 0) return;
    const widget = grip.closest('[data-widget]');
    event.preventDefault();
    grip.setPointerCapture(event.pointerId);
    const home = spot(widget);
    state.dragging = { widget, grip, startX: event.clientX, startY: event.clientY, left: home.left, top: home.top, x: event.clientX, y: event.clientY, frame: 0, lastTarget: null };
    widget.classList.add('is-dragging');
    grid.classList.add('is-sorting');
  });

  function step() {
    const drag = state.dragging;
    if (!drag) return;
    drag.frame = 0;
    const { widget } = drag;
    const box = grid.getBoundingClientRect();
    const x = drag.x - box.left + grid.scrollLeft;
    const y = drag.y - box.top + grid.scrollTop;
    const inside = (rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    if (drag.lastTarget && !inside(spot(drag.lastTarget))) drag.lastTarget = null;
    const target = [...grid.children].find((child) => child !== widget && child.dataset.widget && child !== drag.lastTarget && inside(spot(child)));
    if (target) {
      const children = [...grid.children];
      place(widget, target, children.indexOf(target) > children.indexOf(widget));
      drag.lastTarget = target;
    }
    const home = spot(widget);
    widget.style.transform = `translate(${drag.x - drag.startX + drag.left - home.left}px, ${drag.y - drag.startY + drag.top - home.top}px) scale(1.02)`;
  }

  grid.addEventListener('pointermove', (event) => {
    const drag = state.dragging;
    if (!drag) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.frame ||= requestAnimationFrame(step);
  });

  function drop() {
    const drag = state.dragging;
    if (!drag) return;
    state.dragging = null;
    if (drag.frame) cancelAnimationFrame(drag.frame);
    const { widget } = drag;
    const from = widget.style.transform;
    widget.style.transform = '';
    widget.classList.remove('is-dragging');
    grid.classList.remove('is-sorting');
    if (from && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      widget.animate([{ transform: from }, { transform: 'none' }], { duration: WIDGET_MOVE_MS, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
    }
    onOrder(order());
  }
  grid.addEventListener('pointerup', drop);
  grid.addEventListener('pointercancel', drop);

  grid.addEventListener('keydown', (event) => {
    const grip = event.target.closest('.widget-grip');
    if (!grip) return;
    const widget = grip.closest('[data-widget]');
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const siblings = [...grid.querySelectorAll(':scope > [data-widget]')];
    const target = siblings[siblings.indexOf(widget) + step];
    place(widget, target, step > 0);
    grip.focus();
    onOrder(order());
  });

  return { isDragging: () => state.dragging !== null };
}

function pluginWidget(plugin) {
  const params = plugin.effect.params.map((param, index) => {
    const control = pluginParamControl(plugin, param, index);
    return param.hint ? el('div', { class: 'plugin-param' }, [control, el('p', { class: 'settings-hint', text: param.hint })]) : control;
  });
  const node = section(plugin.name, params.length ? params : [el('p', { class: 'settings-hint', text: L('This effect has no settings.', 'Este efecto no tiene ajustes.') })], { audio: true, hint: plugin.description || null, className: 'fx-unit fx-plugin' });
  const head = node.querySelector('.settings-section-head');
  head.prepend(icon('sparkle', 17));
  return asWidget(node, `${PLUGIN_WIDGET_PREFIX}${plugin.id}`, plugin.name);
}

function effectsPage() {
  const speed = sliderControl(SPEED_KEY);
  const controls = [speed];
  const builtIn = MODULES.map(({ title, hint, iconName, keys }) => {
    if (keys.includes('karaoke')) {
      const card = karaokeCard({ title, hint, iconName });
      controls.push(card);
      return asWidget(card.node, `fx:${title}`, title);
    }
    const sliders = keys.map(sliderControl);
    controls.push(...sliders);
    const node = section(title, sliders.map((slider) => slider.node), { audio: true, hint, className: 'fx-unit' });
    node.querySelector('.settings-section-head').prepend(icon(iconName, 17));
    return asWidget(node, `fx:${title}`, title);
  });
  const grid = el('div', { class: 'settings-stack is-grid fx-widgets' });
  const addTile = pressable('fx-add-widget', [icon('plus', 18), el('span', { text: L('Add plugin effects', 'Añadir efectos de plugins') })], openPluginsSettings);
  let lastStatus = null;
  let pendingPlugins = null;

  function arrange(widgets) {
    const layout = readLayout();
    const rank = (node) => {
      const index = layout.indexOf(node.dataset.widget);
      return index < 0 ? layout.length + widgets.indexOf(node) : index;
    };
    grid.replaceChildren(...[...widgets].sort((a, b) => rank(a) - rank(b)), addTile);
    if (lastStatus) paintBlocked(lastStatus);
  }

  function paintBlocked(status) {
    for (const node of grid.querySelectorAll('.fx-unit:not(.fx-karaoke)')) node.classList.toggle('is-blocked', isBlocked(status));
  }

  function pluginWidgets(plugins) {
    return plugins.filter((plugin) => plugin.enabled && plugin.effect && !plugin.error).map(pluginWidget);
  }

  const sortable = sortableWidgets(grid, (order) => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(order));
    setPluginOrder(order.filter((key) => key.startsWith(PLUGIN_WIDGET_PREFIX)).map((key) => key.slice(PLUGIN_WIDGET_PREFIX.length)));
  });

  function refreshPlugins(plugins) {
    if (sortable.isDragging()) {
      pendingPlugins = plugins;
      return;
    }
    pendingPlugins = null;
    arrange([...builtIn, ...pluginWidgets(plugins)]);
  }

  arrange([...builtIn, ...pluginWidgets(listPlugins())]);
  let shown = false;
  const stop = onPluginsChange((plugins) => {
    if (shown && !grid.isConnected) {
      stop();
      return;
    }
    refreshPlugins(plugins);
  });
  grid.addEventListener('pointerup', () => {
    if (pendingPlugins) refreshPlugins(pendingPlugins);
  });
  controls.push({
    sync: (settings, status) => {
      lastStatus = status;
      paintBlocked(status);
    },
  });
  const band = mixBand();
  controls.push(band);
  const speedBar = el('section', { class: 'settings-section fx-speed-bar' }, [speed.node]);
  const resetAll = resetButton('fx-ghost fx-reset', [icon('reset', 15), el('span', { text: L('Reset all', 'Restablecer todo') })]);
  return {
    ...combine(el('div', { class: 'fx-effects' }, [speedBar, grid, band.node]), controls),
    headAction: resetAll,
    onShow() {
      shown = true;
    },
  };
}

const KARAOKE_COST = L('The model runs on the graphics card: expect about 1.5 GB more memory, a busier processor, and sound that arrives about a second late.', 'El modelo corre en la tarjeta gráfica: cuenta con cerca de 1,5 GB más de memoria, un procesador más cargado y un sonido que llega con un segundo de retraso.');
const KARAOKE_SIZE = L('67 MB, only once', '67 MB, una sola vez');
const KARAOKE_LOCKED = new Set(['missing', 'downloading', 'download_failed']);
// Le modèle peut mettre plusieurs secondes à se charger la première fois (compilation pour la puce).
const KARAOKE_START_TIMEOUT_MS = 20000;
const KARAOKE_FADE_MS = 120;
const KARAOKE_START_MARGIN_MS = 150;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function waitKaraoke(test, timeout) {
  return new Promise((resolve) => {
    if (test(getKaraoke())) {
      resolve(getKaraoke());
      return;
    }
    const timer = setTimeout(() => {
      stop();
      resolve(getKaraoke());
    }, timeout);
    const stop = onKaraoke((next) => {
      if (!test(next)) return;
      clearTimeout(timer);
      stop();
      resolve(next);
    });
  });
}

/* Bascules du karaoké, d'où qu'elles viennent (carte, mix, préréglage) : la musique s'arrête le temps du changement. */

// Durée typique d'un chargement : sert à faire avancer le pourcentage avant que le modèle réponde.
const KARAOKE_EXPECTED_MS = 1500;
const KARAOKE_WAIT_SHARE = 90;
const loading = { active: false, progress: 0 };
const loadingListeners = new Set();
let karaokeFlow = false;
let karaokeBefore = null;

function showLoading(progress) {
  loading.active = progress !== null;
  loading.progress = progress ?? 0;
  for (const listener of loadingListeners) listener({ ...loading });
}

function onLoading(listener) {
  loadingListeners.add(listener);
  listener({ ...loading });
  return () => loadingListeners.delete(listener);
}

// Le pourcentage est estimé tant que le modèle charge ; une fois prêt, il finit sur la durée du retard à prendre.
async function startKaraoke() {
  karaokeFlow = true;
  const began = performance.now();
  showLoading(0);
  const timer = setInterval(() => {
    const elapsed = performance.now() - began;
    showLoading(Math.min(KARAOKE_WAIT_SHARE, Math.round(KARAOKE_WAIT_SHARE * (1 - Math.exp(-elapsed / KARAOKE_EXPECTED_MS)))));
  }, 80);
  try {
    await player.holdPlayback(async () => {
      const ready = await waitKaraoke((next) => next.state === 'failed' || (next.state === 'ready' && next.latency > 0), KARAOKE_START_TIMEOUT_MS);
      clearInterval(timer);
      if (ready.state === 'ready') {
        const from = loading.progress;
        const steps = 10;
        const pause = (ready.latency + KARAOKE_START_MARGIN_MS) / steps;
        for (let step = 1; step <= steps; step += 1) {
          showLoading(Math.round(from + ((100 - from) * step) / steps));
          await wait(pause);
        }
      }
      return 0;
    });
  } finally {
    clearInterval(timer);
    showLoading(null);
    karaokeFlow = false;
  }
}

// Extinction : le son entendu avait du retard ; la lecture recule d'autant, moins ce qui a encore été joué avant la coupure.
async function stopKaraoke(latency, apply) {
  karaokeFlow = true;
  try {
    await player.holdPlayback(async (pausedAt) => {
      const played = pausedAt === null ? latency : performance.now() - pausedAt;
      apply?.();
      await wait(KARAOKE_FADE_MS);
      return Math.max(0, latency - played);
    });
  } finally {
    karaokeFlow = false;
  }
}

subscribe((settings) => {
  const value = settings.karaoke ?? 0;
  const before = karaokeBefore;
  karaokeBefore = value;
  if (before === null || karaokeFlow) return;
  const model = getKaraoke();
  if (before === 0 && value > 0 && !KARAOKE_LOCKED.has(model.state)) startKaraoke();
  // Coupé par un mix ou une remise à zéro : le retard est rattrapé après coup.
  else if (before > 0 && value === 0 && model.state === 'ready') stopKaraoke(model.latency, null);
});

// Barre de chargement partagée par la carte et le bandeau des mix.
function loadingNode(className) {
  const label = el('span', { class: 'fx-load-label' });
  const fill = el('span', { class: 'fx-load-fill' });
  const node = el('div', { class: `fx-load ${className}`, attrs: { role: 'progressbar', 'aria-label': L('Getting karaoke ready', 'Preparando el karaoke'), 'aria-valuemin': '0', 'aria-valuemax': '100' } }, [
    el('span', { class: 'fx-load-text' }, [el('span', { text: L('Getting karaoke ready', 'Preparando el karaoke') }), label]),
    el('span', { class: 'fx-load-track' }, [fill]),
  ]);
  let mounted = false;
  const stop = onLoading((state) => {
    if (mounted && !node.isConnected) {
      stop();
      return;
    }
    mounted = mounted || node.isConnected;
    node.classList.toggle('is-active', state.active);
    label.textContent = `${state.progress} %`;
    fill.style.transform = `scaleX(${state.progress / 100})`;
    node.setAttribute('aria-valuenow', String(state.progress));
  });
  return node;
}

// Carte du karaoké : grisée tant que le modèle n'est pas là, une fenêtre avant de l'allumer, une confirmation sur place avant de l'éteindre.
function karaokeCard({ title, hint, iconName }) {
  const key = 'karaoke';
  const spec = KNOBS[key];
  const range = RANGES[key];
  let current = 0;
  let asking = false;
  let model = getKaraoke();
  let blocked = false;

  const slider = createSlider({ label: spec.label, ariaLabel: spec.ariaLabel, min: range.min, max: range.max, neutral: range.neutral, step: spec.step, format: spec.format, onChange: (value) => choose(value) });

  const getLabel = el('span', { class: 'fx-karaoke-get-label' });
  const getNote = el('span', { class: 'fx-karaoke-get-note' });
  const getFill = el('span', { class: 'fx-karaoke-fill' });
  const get = pressable('fx-karaoke-get', [
    icon('download', 18),
    el('span', { class: 'fx-karaoke-get-text' }, [getLabel, getNote]),
    el('span', { class: 'fx-karaoke-track' }, [getFill]),
  ], () => {
    if (model.state !== 'downloading') downloadKaraoke();
  });

  const off = pressable('fx-ghost fx-karaoke-off', [el('span', { text: L('Turn off', 'Desactivar') })], () => askOff());
  const keep = pressable('fx-ghost', [el('span', { text: L('Keep', 'Conservar') })], () => closeConfirm());
  const stop = pressable('button fx-karaoke-stop', [el('span', { text: L('Turn off', 'Desactivar') })], () => {
    closeConfirm();
    stopKaraoke(getKaraoke().latency ?? 0, () => update({ [key]: 0 }));
  });
  const confirm = el('div', { class: 'fx-karaoke-confirm', attrs: { role: 'group', 'aria-label': L('Turn karaoke off', 'Desactivar el karaoke') } }, [
    el('span', { class: 'fx-karaoke-confirm-text', text: L('Turn karaoke off?', '¿Desactivar el karaoke?') }),
    el('span', { class: 'fx-karaoke-confirm-actions' }, [keep, stop]),
  ]);

  const node = section(title, [slider.node, confirm, get, loadingNode('fx-karaoke-load')], { audio: true, hint, className: 'fx-unit fx-karaoke' });
  const head = node.querySelector('.settings-section-head');
  head.prepend(icon(iconName, 17));
  head.append(off);

  function askOff() {
    node.classList.add('is-confirming');
    stop.focus();
  }

  function closeConfirm() {
    node.classList.remove('is-confirming');
  }

  async function choose(value) {
    if (asking) return;
    if (current === 0 && value > 0) {
      asking = true;
      const accepted = await openDialog({ title: L('Turn AI karaoke on?', '¿Activar el karaoke con IA?'), message: KARAOKE_COST, confirmLabel: L('Turn on', 'Activar') });
      asking = false;
      if (accepted) update({ [key]: value });
      else slider.set(0);
      return;
    }
    if (current > 0 && value === 0) {
      slider.set(current);
      askOff();
      return;
    }
    update({ [key]: value });
  }

  function paint() {
    const locked = KARAOKE_LOCKED.has(model.state);
    node.classList.toggle('is-locked', locked);
    node.classList.toggle('is-on', current > 0 && !locked);
    node.dataset.model = model.state;
    slider.setDisabled(blocked || locked);
    if (locked) closeConfirm();
    getLabel.textContent = { missing: L('Download the model', 'Descargar el modelo'), downloading: L(`Downloading… ${model.progress}%`, `Descargando… ${model.progress} %`), download_failed: L('Download failed, try again', 'No se pudo descargar, reintenta') }[model.state] ?? '';
    getNote.textContent = model.state === 'download_failed' ? L('Check your connection', 'Revisa tu conexión') : KARAOKE_SIZE;
    getFill.style.transform = `scaleX(${model.progress / 100})`;
  }

  let mounted = false;
  // La carte disparaît avec la page : l'écouteur part avec elle au premier état reçu ensuite.
  const unlisten = onKaraoke((next) => {
    if (mounted && !node.isConnected) {
      unlisten();
      return;
    }
    mounted = mounted || node.isConnected;
    model = next;
    paint();
  });

  return {
    node,
    sync(settings, fxStatus) {
      current = settings[key] ?? 0;
      blocked = isBlocked(fxStatus);
      if (!asking) slider.set(current);
      node.classList.toggle('is-blocked', blocked);
      if (current === 0) closeConfirm();
      paint();
    },
  };
}

async function askEqName() {
  if (!canSaveEqPreset()) {
    notify(L('Too many saved curves: delete one.', 'Demasiadas curvas guardadas: elimina una.'));
    return;
  }
  const values = await openDialog({ title: L('Save curve', 'Guardar la curva'), message: L('The equaliser’s current shape, playable on 4, 8 or 12 bands.', 'La forma actual del ecualizador, que vale para 4, 8 o 12 bandas.'), fields: [{ name: 'name', label: L('Curve name', 'Nombre de la curva'), maxLength: '32', required: true }], confirmLabel: L('Save', 'Guardar') });
  if (!values) return;
  if (saveEqPreset(values.name)) notify(L(`Curve “${values.name.trim()}” saved`, `Curva «${values.name.trim()}» guardada`));
}

async function askMixName() {
  if (!canSaveMix()) {
    notify(L('Too many saved mixes: delete one on the Mix page.', 'Demasiados mixes guardados: elimina uno en la página Mix.'));
    return;
  }
  const values = await openDialog({ title: L('Save mix', 'Guardar el mix'), message: describe(), fields: [{ name: 'name', label: L('Mix name', 'Nombre del mix'), maxLength: '32', required: true }], confirmLabel: L('Save', 'Guardar') });
  if (!values) return;
  if (saveMix(values.name)) notify(L(`Mix “${values.name.trim()}” saved`, `Mix «${values.name.trim()}» guardado`));
  else notify(L('Give the mix a name.', 'Ponle un nombre al mix.'));
}

function chooseMix(anchor) {
  const mine = listMixes().map((mix) => ({ label: mix.name, icon: 'sliders', onSelect: () => applyMix(mix.id) }));
  openMenu([
    ...(mine.length ? [{ heading: L('My mixes', 'Mis mixes') }, ...mine, { separator: true }] : []),
    { heading: L('Presets', 'Preajustes') },
    ...PRESETS.map((preset) => ({ label: preset.name, icon: 'disc', onSelect: () => applyPreset(preset.id) })),
  ], { label: L('Choose a mix', 'Elegir un mix'), anchor, below: false });
}

// Bouton Mix des effets rapides : mes mix, les classiques, et de quoi enregistrer ou personnaliser.
function mixPicker(openSettings) {
  const button = pressable('fx-panel-mix', [icon('sliders', 14), el('span', { text: 'Mix' }), icon('chevron', 12)], () => {
    const mine = listMixes().map((mix) => ({ label: mix.name, icon: 'sliders', onSelect: () => applyMix(mix.id) }));
    openMenu([
      ...(mine.length ? [{ heading: L('My mixes', 'Mis mixes') }, ...mine, { separator: true }] : []),
      { heading: L('Classics', 'Clásicos') },
      ...PRESETS.map((preset) => ({ label: preset.name, icon: 'disc', onSelect: () => applyPreset(preset.id) })),
      { separator: true },
      { label: L('Save current mix', 'Guardar el mix actual'), icon: 'plus', onSelect: askMixName },
      { label: L('Customise…', 'Personalizar…'), icon: 'edit', onSelect: openSettings },
    ], { label: L('Choose a mix', 'Elegir un mix'), anchor: button, below: false });
  }, { 'aria-haspopup': 'menu', title: L('Choose a mix', 'Elegir un mix') });
  return button;
}

// Bandeau du bas de la page Effets : le mix en cours et les deux gestes qu'on fait dessus.
function mixBand() {
  const sig = signature();
  const summary = summaryLine('fx-band-summary');
  const choose = pressable('fx-ghost', [icon('sliders', 15), el('span', { text: L('Choose a mix', 'Elegir un mix') })], () => chooseMix(choose), { 'aria-haspopup': 'menu' });
  const save = pressable('button fx-band-save', [icon('plus', 15), el('span', { text: L('Save mix', 'Guardar el mix') })], askMixName);
  const node = el('section', { class: 'fx-band' }, [
    sig.node,
    el('div', { class: 'fx-band-text' }, [el('span', { class: 'fx-band-title', text: 'Mix' }), summary.node]),
    el('div', { class: 'fx-band-actions' }, [choose, save]),
    loadingNode('fx-band-load'),
  ]);
  return {
    node,
    sync(settings, status) {
      sig.set(settings);
      summary.sync(settings, status);
    },
  };
}

const SIGNATURE_BARS = [
  { label: L('Speed', 'Velocidad'), level: (values) => Math.abs((values.rate ?? RANGES.rate.neutral) - RANGES.rate.neutral) / ((values.rate ?? 1) < 1 ? RANGES.rate.neutral - RANGES.rate.min : RANGES.rate.max - RANGES.rate.neutral) },
  { label: L('Bass', 'Graves'), level: (values) => (values.bass ?? 0) / RANGES.bass.max },
  { label: 'Reverb', level: (values) => values.reverb ?? 0 },
  { label: L('Echo', 'Eco'), level: (values) => values.echo ?? 0 },
  { label: '8D', level: (values) => values.pan8d ?? 0 },
  { label: L('Filter', 'Filtro'), level: (values) => values.lowpass ?? 0 },
  { label: 'Punch', level: (values) => values.punch ?? 0 },
  { label: L('Width', 'Amplitud'), level: (values) => Math.abs(values.width ?? 0) },
  { label: 'Karaoke', level: (values) => values.karaoke ?? 0 },
  { label: 'Lo-fi', level: (values) => values.lofi ?? 0 },
  { label: L('Vinyl', 'Vinilo'), level: (values) => values.vinyl ?? 0 },
];

// Aperçu d'un mix : une barre par effet, d'autant plus haute que l'effet est poussé.
function signature() {
  const bars = SIGNATURE_BARS.map(({ label }) => el('i', { attrs: { title: label } }));
  const node = el('span', { class: 'mix-sig', attrs: { 'aria-hidden': 'true' } }, bars);
  return {
    node,
    set(values) {
      bars.forEach((bar, index) => bar.style.setProperty('--level', clamp(SIGNATURE_BARS[index].level(values), 0, 1).toFixed(3)));
    },
  };
}

function mixCard(mix, index, { onApply, actions = [] }) {
  const sig = signature();
  sig.set(mix.values);
  const main = pressable('mix-card-main', [
    sig.node,
    el('span', { class: 'fx-card-name', text: mix.name }),
    el('span', { class: 'fx-card-detail', text: presetSummary(mix.values) }),
  ], onApply, { 'aria-pressed': 'false' });
  const node = el('div', { class: 'mix-card' }, [main, actions.length ? el('div', { class: 'mix-card-actions' }, actions) : null]);
  node.style.setProperty('--i', index);
  return { node, main, mix };
}

function mixPage() {
  const current = signature();
  const summary = summaryLine('fx-mix-summary');
  const dice = icon('dice', 17);
  const generate = pressable('button fx-generate', [dice, el('span', { text: L('Generate a mix', 'Generar un mix') })], () => {
    generateMix();
    replay(dice, 'is-rolling');
    replay(summary.node, 'is-fresh');
  });
  const resetAll = resetButton('fx-ghost fx-reset', [icon('reset', 15), el('span', { text: L('Reset', 'Poner a cero') })]);
  const nameInput = el('input', { class: 'mix-name', attrs: { type: 'text', maxlength: '32', placeholder: L('Mix name', 'Nombre del mix'), 'aria-label': L('Name of the mix to save', 'Nombre del mix que vas a guardar') } });
  const saveButton = el('button', { class: 'fx-ghost', attrs: { type: 'submit' } }, [icon('plus', 15), el('span', { text: L('Save', 'Guardar') })]);
  const saveForm = el('form', { class: 'mix-save', attrs: { novalidate: true } }, [nameInput, saveButton]);
  saveForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!saveMix(nameInput.value)) {
      replay(nameInput, 'is-shaking');
      nameInput.focus();
      return;
    }
    nameInput.value = '';
  });

  const mineGrid = el('div', { class: 'mix-grid' });
  const mineEmpty = el('p', { class: 'settings-hint', text: L('No saved mix. Set your effects or generate a mix, name it and save it: it will show up here.', 'No hay mixes guardados. Ajusta los efectos o genera un mix, ponle nombre y guárdalo: aparecerá aquí.') });
  const mineHint = el('p', { class: 'settings-hint', text: L('Click to apply. To edit: apply it, change the effects, then replace it.', 'Pulsa para aplicarlo. Para modificarlo: aplícalo, cambia los efectos y reemplázalo.') });
  const builtIn = PRESETS.map((preset, index) => mixCard(preset, index, { onApply: () => applyPreset(preset.id) }));
  let mine = [];
  let mineKey = null;

  async function confirmRemoval(mix) {
    const confirmed = await openDialog({ title: L(`Delete “${mix.name}”?`, `¿Eliminar «${mix.name}»?`), message: L('The mix is removed from the list. The current effects don’t change.', 'El mix sale de la lista. Los efectos actuales no cambian.'), confirmLabel: L('Delete', 'Eliminar'), danger: true });
    if (confirmed) removeMix(mix.id);
  }

  function rebuildMine(list) {
    mine = list.map((mix, index) => mixCard(mix, index, {
      onApply: () => applyMix(mix.id),
      actions: [
        pressable('mix-action', [icon('refresh', 14)], () => overwriteMix(mix.id), { title: L('Replace with the current effects', 'Reemplazar por los efectos actuales'), 'aria-label': L(`Replace ${mix.name} with the current effects`, `Reemplazar ${mix.name} por los efectos actuales`) }),
        pressable('mix-action', [icon('trash', 14)], () => confirmRemoval(mix), { title: L('Delete', 'Eliminar'), 'aria-label': L(`Delete ${mix.name}`, `Eliminar ${mix.name}`) }),
      ],
    }));
    mineGrid.replaceChildren(...mine.map((card) => card.node));
    mineGrid.hidden = mine.length === 0;
    mineEmpty.hidden = mine.length > 0;
    mineHint.hidden = mine.length === 0;
  }

  const node = el('div', { class: 'settings-stack' }, [
    section(L('Current mix', 'Mix actual'), [
      el('div', { class: 'mix-current' }, [current.node, summary.node]),
      el('div', { class: 'fx-mix' }, [generate, resetAll, saveForm]),
    ], { hint: L('Set the effects, or roll a random mix, then keep it under a name.', 'Ajusta los efectos, o saca un mix al azar, y guárdalo con un nombre.') }),
    section(L('My mixes', 'Mis mixes'), [mineHint, mineEmpty, mineGrid]),
    section(L('Presets', 'Preajustes'), [el('div', { class: 'mix-grid' }, builtIn.map((card) => card.node))]),
  ]);

  return {
    node,
    sync(settings, status) {
      summary.sync(settings, status);
      current.set(settings);
      const list = listMixes();
      const key = JSON.stringify(list);
      if (key !== mineKey) {
        mineKey = key;
        rebuildMine(list);
      }
      for (const card of [...builtIn, ...mine]) card.main.setAttribute('aria-pressed', String(matchesPreset(settings, card.mix)));
      saveForm.classList.toggle('is-full', !canSaveMix());
    },
  };
}

function statusText(status) {
  if (!status.linked) return STATUS_UNLINKED;
  return STATUS_TEXTS[status.audio] ?? STATUS_TEXTS.idle;
}

function factRow(label) {
  const value = el('span', { class: 'fact-value' });
  return { value, node: el('div', { class: 'fact-row' }, [el('span', { class: 'fact-label', text: label }), value]) };
}

function enginePage() {
  const text = el('span');
  const line = el('p', { class: 'settings-status', attrs: { role: 'status' } }, [el('span', { class: 'settings-status-dot' }), text]);
  const noticeText = el('p', { class: 'settings-notice-text' });
  const retry = pressable('fx-ghost', [icon('reset', 15), el('span', { text: IS_MAC ? L('Allow', 'Permitir') : L('Try again', 'Reintentar') })], retryAudio);
  const notice = el('div', { class: 'notice', attrs: { role: 'note' } }, [icon('alert', 18), el('div', { class: 'settings-notice-body' }, [noticeText, retry])]);
  const linked = factRow(L('Player', 'Reproductor'));
  const rate = factRow(L('Applied speed', 'Velocidad aplicada'));
  const effects = factRow(L('Active effects', 'Efectos activos'));
  effects.node.classList.add('is-long');
  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Status', 'Estado'), [line, notice]),
      section(L('Details', 'Detalles'), [el('div', { class: 'fact-list' }, [linked.node, rate.node, effects.node])], { hint: L('The engine captures the player’s sound, applies the effects and plays it straight back. Nothing is recorded.', 'El motor captura el sonido del reproductor, aplica los efectos y lo reproduce enseguida. No se graba nada.') }),
    ]),
    sync(settings, status) {
      if (!settings.engine) {
        line.dataset.state = 'idle';
        line.hidden = false;
        notice.hidden = true;
        text.textContent = L('Audio processing is off', 'Procesado de audio apagado');
        linked.value.textContent = '—';
        rate.value.textContent = '—';
        effects.value.textContent = L('Off', 'Apagados');
        return;
      }
      line.dataset.state = status.linked ? status.audio : 'unlinked';
      text.textContent = statusText(status);
      line.hidden = isBlocked(status);
      notice.hidden = !isBlocked(status);
      noticeText.textContent = blockedTexts(status).notice;
      retry.hidden = status.reason !== 'denied';
      linked.value.textContent = status.linked ? L('Connected', 'Conectado') : L('Waiting for a track', 'Esperando una canción');
      rate.value.textContent = Number.isFinite(status.rate) ? formatRate(status.rate) : '—';
      effects.value.textContent = summarize();
    },
  };
}

const PLAN_LABELS = { premium: 'Premium', free: L('Free', 'Gratis'), open: L('Free', 'Gratis') };
const HTTPS = 'https://';

function regionName(code) {
  try {
    return new Intl.DisplayNames([LOCALE], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

function accountPage(onLogout, profile) {
  const avatar = el('span', { class: 'profile-avatar' }, [icon('user', 30)]);
  const name = el('span', { class: 'profile-name', text: L('Spotify account', 'Cuenta de Spotify') });
  const mail = el('span', { class: 'profile-mail', text: L('Loading…', 'Cargando…') });
  const facts = el('div', { class: 'fact-list' });
  const logout = pressable('fx-ghost is-danger', [icon('logout', 16), el('span', { text: L('Log out', 'Cerrar sesión') })], () => onLogout?.());
  const exporter = pressable('fx-ghost', [icon('copy', 16), el('span', { text: L('Export to phone', 'Exportar al teléfono') })], exportSession);

  function fill(user) {
    name.textContent = user.display_name || user.id || L('Spotify account', 'Cuenta de Spotify');
    mail.textContent = user.email || L('Address not shared by Spotify', 'Spotify no comparte la dirección');
    const url = user.images?.find((image) => typeof image?.url === 'string' && image.url.startsWith(HTTPS))?.url;
    if (url) {
      const image = el('img', { attrs: { src: url, alt: '', decoding: 'async' } });
      image.addEventListener('load', () => avatar.replaceChildren(image));
    }
    const rows = [
      [L('Plan', 'Suscripción'), PLAN_LABELS[user.product] ?? user.product],
      [L('Country', 'País'), user.country ? regionName(user.country) : null],
      [L('Followers', 'Seguidores'), Number.isFinite(user.followers?.total) ? user.followers.total.toLocaleString(LOCALE) : null],
      [L('Username', 'Usuario'), user.id],
    ].filter(([, value]) => value);
    facts.replaceChildren(...rows.map(([label, value]) => {
      const row = factRow(label);
      row.value.textContent = value;
      return row.node;
    }));
  }

  Promise.resolve(profile).then((user) => {
    if (user) fill(user);
    else mail.textContent = L('Profile unavailable', 'Perfil no disponible');
  }).catch(() => {
    mail.textContent = L('Profile unavailable', 'Perfil no disponible');
  });

  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Spotify account', 'Cuenta de Spotify'), [el('div', { class: 'profile' }, [avatar, el('div', { class: 'profile-text' }, [name, mail])]), facts], { className: 'is-profile' }),
      section(L('Export session', 'Exportar la sesión'), [exporter], { hint: L('Copies what SpotiRust Mobile needs to connect on your phone without going through Spotify again: paste it in the phone app when it asks you to log in.', 'Copia lo que SpotiRust Mobile necesita para conectarse en el teléfono sin volver a pasar por Spotify: pégalo en la app del teléfono cuando pida iniciar sesión.') }),
      section(L('Log out', 'Cerrar sesión'), [logout], { hint: L(`Erases the session from ${THIS_DEVICE}. Your playlists, mixes and settings stay.`, `Borra la sesión de ${THIS_DEVICE}. Tus playlists, mixes y ajustes se quedan.`) }),
    ]),
  };
}

async function exportSession() {
  // Ailleurs que sous Linux, l'app demande elle-même par une fenêtre du système, qu'aucun plugin ne peut valider.
  const confirmed = !IS_LINUX || await openDialog({
    title: L('Export the session?', '¿Exportar la sesión?'),
    message: L('The copied text gives access to your Spotify account: paste it only in the app on your phone, nowhere else. If Spotify renews the connection on one device, the other may have to log in again.', 'El texto copiado da acceso a tu cuenta de Spotify: pégalo solo en la app de tu teléfono y en ningún otro sitio. Si Spotify renueva la conexión en un dispositivo, puede que el otro tenga que volver a entrar.'),
    confirmLabel: L('Copy', 'Copiar'),
  });
  if (!confirmed) return;
  const reply = await request('session_export');
  if (reply?.cancelled) return;
  if (reply?.error || !reply?.spotify?.refreshToken) {
    notify(reply?.error ?? L('Couldn’t export', 'No se pudo exportar'));
    return;
  }
  try {
    // Le JSON que l'app iPhone attend à la connexion.
    await writeClipboard(JSON.stringify({ spotify: reply.spotify }));
    notify(L('Session copied: paste it in the app on your phone', 'Sesión copiada: pégala en la app de tu teléfono'));
  } catch {
    notify(L('Couldn’t copy', 'No se pudo copiar'));
  }
}

const CLIENT_ID_LENGTH = 32;
const APP_NAME_LENGTH = 40;
const APP_ID_EDGE = [6, 4];
const SPOTIFY_DASHBOARD = 'developer.spotify.com/dashboard';
export const APP_STEPS = [
  L(`Open ${SPOTIFY_DASHBOARD} in your browser and create an app.`, `Abre ${SPOTIFY_DASHBOARD} en tu navegador y crea una app.`),
  L('Under “Redirect URIs”, paste the address below.', 'En «Redirect URIs», pega la dirección de abajo.'),
  L('Tick “Web API” and “Web Playback SDK”, then save.', 'Marca «Web API» y «Web Playback SDK», y guarda.'),
  L('Copy the app’s “Client ID” and add it here. No secret is needed.', 'Copia el «Client ID» de la app y añádelo aquí. No se pide ningún secreto.'),
];

const QUOTA_REFRESH_MS = 1000;
// Au-delà, la barre passe à l'orange puis au rouge : l'app retient ses lectures avant que Spotify ne refuse.
const QUOTA_WARN = 0.6;
const QUOTA_HIGH = 0.85;

function quotaMeter() {
  const fill = el('b');
  const label = el('span', { class: 'app-quota-label' });
  const node = el('div', { class: 'app-quota' }, [el('span', { class: 'keys-meter app-quota-bar', attrs: { 'aria-hidden': 'true' } }, [fill]), label]);
  function show(usage, active) {
    if (!active) {
      node.dataset.level = 'idle';
      node.style.setProperty('--share', 0);
      label.textContent = L('Not in use right now', 'Sin uso en este momento');
      return;
    }
    if (usage?.blockedSeconds) {
      node.dataset.level = 'blocked';
      node.style.setProperty('--share', 1);
      label.textContent = L(`Limit reached: Spotify blocks for another ${usage.blockedSeconds} s`, `Límite alcanzado: Spotify bloquea ${usage.blockedSeconds} s más`);
      return;
    }
    const share = usage ? Math.min(1, usage.sent / usage.budget) : 0;
    node.dataset.level = share >= QUOTA_HIGH ? 'high' : share >= QUOTA_WARN ? 'warn' : 'ok';
    node.style.setProperty('--share', share);
    label.textContent = usage ? L(`${usage.sent} requests out of ${usage.budget} allowed in ${usage.windowSeconds} s`, `${usage.sent} peticiones de ${usage.budget} permitidas en ${usage.windowSeconds} s`) : L('Measuring…', 'Midiendo…');
  }
  return { node, show };
}

const shortClientId = (id) => `${id.slice(0, APP_ID_EDGE[0])}…${id.slice(-APP_ID_EDGE[1])}`;

// Le lecteur et les jetons appartiennent à l'app Spotify en cours : en changer repart d'une page neuve.
async function changeSpotifyApp(type, fields) {
  const state = await request(type, fields);
  if (state.error) {
    notify(state.error);
    return state;
  }
  location.reload();
  return state;
}

const CLIENT_ID_FORMAT = /^[0-9a-f]{32}$/;

// Le format est vérifié avant d'envoyer, puis Spotify confirme que l'app existe : l'erreur revient dans la même fenêtre.
export async function addSpotifyApp() {
  let draft = { clientId: '', name: '' };
  let problem = '';
  for (;;) {
    const values = await openDialog({
      title: L('Add a Spotify app', 'Añadir una app de Spotify'),
      message: problem || L(`You’ll find the Client ID in Spotify’s developer dashboard (${SPOTIFY_DASHBOARD}).`, `El Client ID está en el panel de desarrollador de Spotify (${SPOTIFY_DASHBOARD}).`),
      confirmLabel: L('Add and use', 'Añadir y usar'),
      fields: [
        { name: 'clientId', label: 'Client ID', value: draft.clientId, maxLength: CLIENT_ID_LENGTH + 8, required: true },
        { name: 'name', label: L('Name (optional)', 'Nombre (opcional)'), value: draft.name, maxLength: APP_NAME_LENGTH },
      ],
    });
    if (!values) return;
    draft = values;
    const clientId = values.clientId.trim().toLowerCase();
    if (!CLIENT_ID_FORMAT.test(clientId)) {
      problem = L(`This Client ID has ${clientId.length} characters: it needs 32, digits and letters a to f. Copy it again from ${SPOTIFY_DASHBOARD}.`, `Este Client ID tiene ${clientId.length} caracteres: necesita 32, números y letras de «a» a «f». Cópialo de nuevo desde ${SPOTIFY_DASHBOARD}.`);
      continue;
    }
    const state = await request('app_add', { client_id: clientId, name: values.name });
    if (!state.error) {
      location.reload();
      return;
    }
    problem = state.error;
  }
}

export const listSpotifyApps = () => request('apps');
export const useSpotifyApp = (clientId) => changeSpotifyApp('app_use', { client_id: clientId });

function spotifyAppRow(app, index) {
  const actions = [];
  if (app.active) actions.push(el('span', { class: 'app-flag' }, [icon('check', 13), el('span', { text: L('In use', 'En uso') })]));
  else actions.push(pressable('fx-ghost app-use', [el('span', { text: L('Use', 'Usar') })], () => useSpotifyApp(app.clientId), { 'aria-label': L(`Use ${app.name}`, `Usar ${app.name}`) }));
  if (!app.builtIn) {
    actions.push(pressable('mix-action', [icon('trash', 14)], async () => {
      const confirmed = await openDialog({
        title: L(`Remove “${app.name}”?`, `¿Quitar «${app.name}»?`),
        message: app.active ? L(`Its session is erased from ${THIS_DEVICE} and Spotinik goes back to the built-in app.`, `Su sesión se borra de ${THIS_DEVICE} y Spotinik vuelve a la app incluida.`) : L(`Its session is erased from ${THIS_DEVICE}.`, `Su sesión se borra de ${THIS_DEVICE}.`),
        confirmLabel: L('Remove', 'Quitar'),
        danger: true,
      });
      if (!confirmed) return;
      if (app.active) changeSpotifyApp('app_remove', { client_id: app.clientId });
      else request('app_remove', { client_id: app.clientId }).then((state) => (state.error ? notify(state.error) : app.onRemoved(state)));
    }, { title: L('Remove', 'Quitar'), 'aria-label': L(`Remove ${app.name}`, `Quitar ${app.name}`) }));
  }
  const quota = quotaMeter();
  quota.show(null, app.active);
  if (app.active) app.onQuota(quota);
  const row = el('div', { class: app.active ? 'app-row is-active' : 'app-row' }, [
    el('span', { class: 'app-mark' }, [icon('link', 16)]),
    el('div', { class: 'app-text' }, [el('span', { class: 'app-name', text: app.name }), el('span', { class: 'app-id', text: shortClientId(app.clientId) }), quota.node]),
    el('div', { class: 'app-actions' }, actions),
  ]);
  row.style.setProperty('--index', index);
  return row;
}

function spotifyAppsPage() {
  const list = el('div', { class: 'app-list' });
  const state = el('p', { class: 'settings-hint', attrs: { role: 'status' } });
  const login = pressable('fx-ghost', [icon('link', 16), el('span', { text: L('Log in with this app', 'Entrar con esta app') })], () => send('login'));
  const add = pressable('fx-ghost', [icon('plus', 16), el('span', { text: L('Add an app', 'Añadir una app') })], () => addSpotifyApp());
  const uri = el('span', { class: 'fact-value' });
  const copy = pressable('mix-action', [icon('copy', 14)], async () => {
    try {
      await writeClipboard(uri.textContent);
      notify(L('Address copied', 'Dirección copiada'));
    } catch {
      notify(L('Couldn’t copy: select the address by hand', 'No se pudo copiar: selecciona la dirección a mano'));
    }
  }, { title: L('Copy', 'Copiar'), 'aria-label': L('Copy the redirect address', 'Copiar la dirección de retorno') });

  let activeQuota = null;
  const refreshQuota = () => {
    if (activeQuota) request('api_usage').then((usage) => activeQuota?.show(usage, true));
  };
  // La mesure ne tourne que page affichée et fenêtre visible, et s'arrête quand les réglages quittent l'écran.
  let shown = false;
  const timer = setInterval(() => {
    if (list.isConnected) {
      shown = true;
      if (!document.hidden) refreshQuota();
    } else if (shown || !document.querySelector('.settings')) clearInterval(timer);
  }, QUOTA_REFRESH_MS);

  function fill(data) {
    if (!Array.isArray(data?.apps)) return;
    activeQuota = null;
    list.replaceChildren(...data.apps.map((app, index) => spotifyAppRow({ ...app, onRemoved: fill, onQuota: (quota) => { activeQuota = quota; } }, index)));
    refreshQuota();
    uri.textContent = data.redirectUri;
    login.hidden = data.loggedIn;
    state.textContent = data.loggedIn ? L('The app in use is connected to your Spotify account.', 'La app en uso está conectada a tu cuenta de Spotify.') : L('The app in use isn’t connected to your account yet: log in to use it.', 'La app en uso aún no está conectada a tu cuenta: inicia sesión para usarla.');
    const full = data.apps.length > data.max;
    add.setAttribute('aria-disabled', String(full));
    add.tabIndex = full ? -1 : 0;
  }

  listSpotifyApps().then(fill);

  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Saved apps', 'Apps guardadas'), [list, state, el('div', { class: 'app-buttons' }, [login, add])], {
        hint: L('Spotinik talks to Spotify through a developer app. You can save several and switch between them; each keeps its own connection. Switching reloads Spotinik.', 'Spotinik habla con Spotify en nombre de una app de desarrollador. Puedes guardar varias y pasar de una a otra; cada una conserva su conexión. Cambiar de app recarga Spotinik.'),
      }),
      section(L('Create your own app', 'Crea tu propia app'), [
        el('ol', { class: 'app-steps' }, APP_STEPS.map((text) => el('li', { text }))),
        el('div', { class: 'fact-row app-uri' }, [el('span', { class: 'fact-label', text: 'Redirect URI' }), uri, copy]),
      ], { hint: L('Your own app has its own request quota. Spotify doesn’t publish the exact figure: the bar counts requests sent over 30 s against the cap Spotinik sets for itself, below Spotify’s.', 'Una app tuya tiene su propia cuota de peticiones. Spotify no publica la cifra exacta: la barra cuenta las peticiones de los últimos 30 s frente al tope que Spotinik se impone, por debajo del de Spotify.') }),
    ]),
  };
}

function themePreview() {
  return el('div', { class: 'theme-preview', attrs: { 'aria-hidden': 'true' } }, [
    el('div', { class: 'theme-preview-side' }, [el('i'), el('i', { class: 'is-on' }), el('i')]),
    el('div', { class: 'theme-preview-main' }, [
      el('span', { class: 'theme-preview-title' }),
      el('span', { class: 'theme-preview-play' }, [icon('play', 13)]),
      el('span', { class: 'theme-preview-bar' }, [el('i')]),
    ]),
  ]);
}

function appearancePage() {
  const swatch = (label, onClick, extraClass = '') => el('button', { class: `thumb-choice ${extraClass}`.trim(), text: extraClass ? '' : label, attrs: { type: 'button', title: label, 'aria-label': label, 'aria-pressed': 'false' }, on: { click: onClick } });
  const accents = ACCENTS.map(({ label, color }) => {
    const button = swatch(label, () => change({ accent: color }), 'is-tint');
    button.style.setProperty('--tint', color);
    return button;
  });
  const picker = el('input', { class: 'theme-picker', attrs: { type: 'color', 'aria-label': L('Custom colour', 'Color personalizado') } });
  const custom = el('label', { class: 'thumb-choice theme-custom' }, [el('span', { text: L('Another colour', 'Otro color') }), picker]);
  const bases = BASES.map((base) => {
    const button = swatch(base.label, () => change({ base: base.id }), 'is-tint is-base');
    button.style.setProperty('--tint', base.raised);
    return button;
  });

  const basePicker = el('input', { class: 'theme-picker', attrs: { type: 'color', 'aria-label': L('Custom background colour', 'Color de fondo personalizado') } });
  const customBase = el('label', { class: 'thumb-choice theme-custom' }, [el('span', { text: L('Another colour', 'Otro color') }), basePicker]);

  const coverSwitch = pressable('fx-switch', [
    el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
    el('span', { class: 'fx-switch-label', text: L('Colours from the cover', 'Colores de la portada') }),
  ], () => change({ fromCover: !readTheme().fromCover }), { role: 'switch', 'aria-checked': 'false' });

  const hdSwitch = switchNode(L('High-resolution covers', 'Portadas en alta resolución'), () => {
    setHdCovers(!hdCoversEnabled());
    hdSwitch.setAttribute('aria-checked', String(hdCoversEnabled()));
  });
  hdSwitch.setAttribute('aria-checked', String(hdCoversEnabled()));

  function show(theme) {
    coverSwitch.setAttribute('aria-checked', String(theme.fromCover));
    accents.forEach((button, index) => button.setAttribute('aria-pressed', String(ACCENTS[index].color === theme.accent)));
    bases.forEach((button, index) => button.setAttribute('aria-pressed', String(BASES[index].id === theme.base)));
    custom.classList.toggle('is-on', !ACCENTS.some((accent) => accent.color === theme.accent));
    picker.value = theme.accent;
    customBase.classList.toggle('is-on', theme.base === CUSTOM_BASE);
    if (theme.baseColor) basePicker.value = theme.baseColor;
  }

  // Choisir une couleur à la main reprend la main sur la pochette.
  function change(patch) {
    show(writeTheme({ fromCover: false, ...patch }));
  }

  picker.addEventListener('input', () => change({ accent: picker.value.toLowerCase() }));
  basePicker.addEventListener('input', () => change({ base: CUSTOM_BASE, baseColor: basePicker.value.toLowerCase() }));
  show(readTheme());
  const language = choiceRow(L('Language', 'Idioma'), LANGUAGES, setLanguage);
  language.show(LANGUAGE);
  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Language', 'Idioma'), [language.node]),
      section(L('Preview', 'Vista previa'), [themePreview()]),
      section(L('Cover', 'Portada'), [switchRow({ node: coverSwitch }, L('The accent and background tint follow the current cover, easing in with each change. The colours you pick below come back as soon as you turn this off.', 'El acento y el tono del fondo siguen la portada que suena, con suavidad en cada cambio. Los colores que elijas abajo vuelven en cuanto apagas la opción.')), switchRow({ node: hdSwitch }, L('Always loads Spotify’s largest image (640 px), sharper everywhere but heavier on memory. Applies to pages opened from now on.', 'Carga siempre la imagen más grande de Spotify (640 px), más nítida en todas partes pero más pesada en memoria. Se aplica a las páginas que abras después.'))]),
      section(L('Accent colour', 'Color de acento'), [el('div', { class: 'thumb-row', attrs: { role: 'group', 'aria-label': L('Accent colour', 'Color de acento') } }, [...accents, custom])], { hint: L('Buttons, current track and active elements.', 'Botones, lo que suena y elementos activos.') }),
      section(L('Background mood', 'Ambiente del fondo'), [el('div', { class: 'thumb-row', attrs: { role: 'group', 'aria-label': L('Background mood', 'Ambiente del fondo') } }, [...bases, customBase])], { hint: L('The dark tint of panels and background. A free colour is darkened to keep text readable.', 'El tono oscuro de los paneles y el fondo. Un color libre se oscurece para que el texto se lea.') }),
    ]),
  };
}

const STAGE_TEXTS = {
  pulse: L('Background that pulses with the sound', 'Fondo que late con el sonido'),
  pulseHint: L('The background brightens with the real sound level. It’s the hungriest option: about 100 MB more while full screen is open and playing. No effect on a plain background or if the system reduces motion.', 'El fondo se aclara según el nivel real del sonido. Es la opción que más gasta: unos 100 MB más mientras la pantalla completa está abierta y sonando. No actúa con fondo liso ni si el sistema reduce las animaciones.'),
  windowFull: L('Take the window full screen', 'Pasar la ventana a pantalla completa'),
  windowFullHint: L('On opening, the window fills the whole screen; it returns to its size when you close.', 'Al abrir, la ventana ocupa toda la pantalla; vuelve a su tamaño al cerrar.'),
  backdropHint: L('The plain background is the lightest: no blurred image to compose.', 'El fondo liso es el más ligero: no hay imagen desenfocada que componer.'),
  dimHint: L('The darker the background, the easier the lyrics are to read.', 'Cuanto más oscuro el fondo, mejor se leen las letras.'),
};

// Maintenu, le bouton fait entendre le son d'origine ; relâché, la qualité choisie revient.
function compareButton() {
  const label = el('span', { text: L('Hold to compare', 'Mantén pulsado para comparar') });
  const node = el('button', { class: 'fx-ghost compare-button', attrs: { type: 'button', 'aria-pressed': 'false', title: L('Hold to hear the original sound', 'Mantén pulsado para oír el sonido original') } }, [icon('volume', 15), label]);
  const hold = (on) => {
    if (on && node.disabled) return;
    compareOriginal(on);
    node.setAttribute('aria-pressed', String(on));
    label.textContent = on ? L('Original sound', 'Sonido original') : L('Hold to compare', 'Mantén pulsado para comparar');
  };
  const isHoldKey = (event) => event.key === ' ' || event.key === 'Enter';
  node.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    node.setPointerCapture(event.pointerId);
    hold(true);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) node.addEventListener(type, () => hold(false));
  node.addEventListener('keydown', (event) => {
    if (!isHoldKey(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) hold(true);
  });
  node.addEventListener('keyup', (event) => {
    if (!isHoldKey(event)) return;
    event.preventDefault();
    hold(false);
  });
  window.addEventListener('blur', () => hold(false));
  return {
    node,
    setReady(ready) {
      if (!ready) hold(false);
      node.disabled = !ready;
    },
  };
}

function choiceRow(label, options, onPick) {
  const buttons = options.map((option) => pressable('fx-chip', [document.createTextNode(option.label)], () => onPick(option.id), { 'aria-pressed': 'false' }));
  return {
    node: el('div', { class: 'fx-chips', attrs: { role: 'group', 'aria-label': label } }, buttons),
    show: (id) => buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(options[index].id === id))),
  };
}

function stageSwitch(label, key, change) {
  const node = pressable('fx-switch', [
    el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
    el('span', { class: 'fx-switch-label', text: label }),
  ], () => change({ [key]: node.getAttribute('aria-checked') !== 'true' }), { role: 'switch', 'aria-checked': 'false' });
  return { node, show: (prefs) => node.setAttribute('aria-checked', String(prefs[key])) };
}

function stagePage() {
  const change = (patch) => show(writeStagePrefs(patch));
  const pulse = stageSwitch(STAGE_TEXTS.pulse, 'pulse', change);
  const windowFull = stageSwitch(STAGE_TEXTS.windowFull, 'windowFull', change);
  const level = createSlider({ label: L('Intensity', 'Intensidad'), ariaLabel: L('Pulse intensity', 'Intensidad del latido'), ...STAGE_RANGES.pulseLevel, format: formatPercent, onChange: (pulseLevel) => change({ pulseLevel }) });
  const dim = createSlider({ label: L('Dimming', 'Oscurecimiento'), ariaLabel: L('Background dimming', 'Oscurecimiento del fondo'), ...STAGE_RANGES.dim, format: formatPercent, onChange: (value) => change({ dim: value }) });
  const backdrops = choiceRow(L('Background', 'Fondo'), BACKDROPS, (backdrop) => change({ backdrop }));
  const sizes = choiceRow(L('Lyrics size', 'Tamaño de la letra'), TEXT_SIZES, (textSize) => change({ textSize }));
  const restore = pressable('fx-ghost fx-reset', [icon('reset', 15), el('span', { text: L('Default settings', 'Ajustes de fábrica') })], () => show(resetStagePrefs()));

  function show(prefs) {
    pulse.show(prefs);
    windowFull.show(prefs);
    level.set(prefs.pulseLevel);
    dim.set(prefs.dim);
    backdrops.show(prefs.backdrop);
    sizes.show(prefs.textSize);
    const covered = prefs.backdrop === BACKDROP_COVER;
    level.setDisabled(!prefs.pulse || !covered);
    dim.setDisabled(!covered);
  }

  show(readStagePrefs());
  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Pulse', 'Latido'), [switchRow(pulse, STAGE_TEXTS.pulseHint), level.node]),
      section(L('Background', 'Fondo'), [backdrops.node, dim.node], { hint: `${STAGE_TEXTS.backdropHint} ${STAGE_TEXTS.dimHint}` }),
      section(L('Lyrics', 'Letra'), [sizes.node], { hint: L('Size of the lyrics text in full screen.', 'Tamaño del texto de la letra en pantalla completa.') }),
      section(L('Window', 'Ventana'), [switchRow(windowFull, STAGE_TEXTS.windowFullHint), restore]),
    ]),
  };
}

const TOAST_TEXTS = {
  enabled: L('Announce every track change', 'Anunciar cada cambio de canción'),
  enabledHint: L('A pill appears at the top right of the screen with the cover, title and artist, then leaves after 3 seconds. It flips if the track changes while it’s there.', 'Aparece un aviso arriba a la derecha de la pantalla con la portada, el título y el artista, y se va a los 3 segundos. Gira si la canción cambia mientras está ahí.'),
  pinned: L('Always shown', 'Siempre visible'),
  pinnedHint: L('The pill stays on screen with the current track instead of leaving.', 'El aviso se queda en pantalla con la canción actual en vez de irse.'),
  avoidFront: L('Hide when Spotinik is in front', 'Ocultar cuando Spotinik está delante'),
  avoidFrontHint: L('No need to announce a track you’re already looking at.', 'No hace falta anunciar una canción que ya tienes a la vista.'),
  hoverHint: L('It never catches the mouse: on hover it turns transparent and your clicks go through.', 'Nunca captura el ratón: al pasar por encima se vuelve transparente y los clics la atraviesan.'),
  preview: L('Test', 'Probar'),
  previewIdle: L('Play a track to test the pill.', 'Pon una canción para probar el aviso.'),
};

function toastPage() {
  const change = (patch) => show(writeToastPrefs(patch));
  const enabled = stageSwitch(TOAST_TEXTS.enabled, 'enabled', change);
  const pinned = stageSwitch(TOAST_TEXTS.pinned, 'pinned', change);
  const avoidFront = stageSwitch(TOAST_TEXTS.avoidFront, 'avoidFront', change);
  const preview = pressable('fx-ghost', [icon('play', 15), el('span', { text: TOAST_TEXTS.preview })], () => {
    if (!previewToast()) notify(TOAST_TEXTS.previewIdle);
  });

  function show(prefs) {
    for (const control of [enabled, pinned, avoidFront]) control.show(prefs);
    setLocked([pinned.node, avoidFront.node, preview], !prefs.enabled);
  }

  show(readToastPrefs());
  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Pill', 'Aviso'), [switchRow(enabled, TOAST_TEXTS.enabledHint), preview], { hint: TOAST_TEXTS.hoverHint }),
      section(L('Behaviour', 'Comportamiento'), [switchRow(pinned, TOAST_TEXTS.pinnedHint), switchRow(avoidFront, TOAST_TEXTS.avoidFrontHint)]),
    ]),
  };
}

const HAPTIC_TEXTS = {
  enabled: L('Trackpad haptics', 'Respuesta háptica del trackpad'),
  enabledHint: L('A light tap under your finger when you press a button, switch or tab.', 'Un toque leve bajo el dedo al pulsar un botón, un interruptor o una pestaña.'),
  sliders: L('Notches on sliders', 'Muescas en los controles deslizantes'),
  slidersHint: L('Small notches while you drag volume, progress or a setting.', 'Pequeñas muescas mientras arrastras el volumen, el progreso o un ajuste.'),
  strengthHint: L('macOS only offers three taps, fairly similar: the difference is subtle.', 'macOS solo ofrece tres toques, bastante parecidos: la diferencia es sutil.'),
  deviceHint: L('Only felt on a Force Touch trackpad (a MacBook’s or a Magic Trackpad), with your finger on it.', 'Solo se siente en un trackpad Force Touch (el del MacBook o un Magic Trackpad), con el dedo apoyado.'),
  preview: L('Test', 'Probar'),
  music: L('Tactile music', 'Música táctil'),
  musicHint: L('The trackpad follows the music, even untouched: each hit has its own force and texture (deep kick, dry snare, light hi-hat), held bass hums and quiet passages stay soft. Rest your hand or wrist on the Mac to feel it. Audio processing must be on in Playback.', 'El trackpad sigue la música, aunque no lo toques: cada golpe tiene su fuerza y su textura (bombo profundo, caja seca, platillo ligero), los graves sostenidos vibran y los pasajes tranquilos siguen suaves. Apoya la mano o la muñeca en el Mac para sentirlo. El procesado de audio debe estar activado en Reproducción.'),
  detailHint: L('“Rhythm only” keeps just the kick.', '«Solo ritmo» deja únicamente el bombo.'),
  powerHint: L('At 100%, force follows the music as it is. Above that, light hits stand out more; the motor never exceeds its normal force.', 'Al 100 %, la fuerza sigue la música tal cual. Por encima, los golpes leves resaltan más; el motor nunca supera su fuerza normal.'),
  noTrackpad: L('No Force Touch trackpad found on this Mac (mouse, or older trackpad): the taps can’t be felt. Connect or switch on a Magic Trackpad and it will be picked up by itself.', 'No hay un trackpad Force Touch en este Mac (ratón o trackpad antiguo): los toques no se pueden sentir. Conecta o enciende un Magic Trackpad y se reconocerá solo.'),
  engineOff: L('Audio processing is off: tactile music isn’t receiving the music. Turn it on in Sound, Playback.', 'El procesado de audio está apagado: la música táctil no recibe la música. Actívalo en Sonido, Reproducción.'),
  engineWaiting: L('The audio engine isn’t running yet: tactile music will start with it.', 'El motor de audio aún no está activo: la música táctil arrancará con él.'),
  delayHint: L('With wireless headphones or speakers the sound arrives late: raise this until the taps land on the beat.', 'Con audífonos o parlantes inalámbricos el sonido llega tarde: súbelo hasta que los toques caigan en el ritmo.'),
};

function hapticPage() {
  const change = (patch) => show(writeHapticPrefs(patch));
  const enabled = stageSwitch(HAPTIC_TEXTS.enabled, 'enabled', change);
  const sliders = stageSwitch(HAPTIC_TEXTS.sliders, 'sliders', change);
  const music = stageSwitch(HAPTIC_TEXTS.music, 'music', change);
  const details = choiceRow(L('Detail', 'Detalle'), MUSIC_DETAILS, (musicDetail) => change({ musicDetail }));
  const delay = createSlider({ label: L('Delay', 'Retraso'), ariaLabel: L('Tap delay', 'Retraso de los toques'), ...MUSIC_DELAY, format: (value) => `${value}${NBSP}ms`, onChange: (musicDelay) => change({ musicDelay }) });
  const power = createSlider({ label: L('Intensity', 'Intensidad'), ariaLabel: L('Tactile music intensity', 'Intensidad de la música táctil'), ...MUSIC_POWER, format: (value) => `${Math.round(value * 100)}${NBSP}%`, onChange: (musicPower) => change({ musicPower }) });
  const strengths = choiceRow(L('Force', 'Fuerza'), HAPTIC_STRENGTHS, (strength) => {
    change({ strength });
    previewHaptic();
  });
  const preview = pressable('fx-ghost', [icon('play', 15), el('span', { text: HAPTIC_TEXTS.preview })], previewHaptic);
  const deviceText = el('p', { class: 'settings-notice-text', text: HAPTIC_TEXTS.noTrackpad });
  const deviceNotice = el('div', { class: 'notice', attrs: { role: 'note', hidden: '' } }, [icon('alert', 18), el('div', { class: 'settings-notice-body' }, [deviceText])]);
  const musicText = el('p', { class: 'settings-notice-text' });
  const musicNotice = el('div', { class: 'notice', attrs: { role: 'note', hidden: '' } }, [icon('alert', 18), el('div', { class: 'settings-notice-body' }, [musicText])]);
  request('haptic_status').then((reply) => {
    deviceNotice.hidden = reply?.trackpad !== false;
  }).catch(() => {});

  function show(prefs) {
    for (const control of [enabled, sliders, music]) control.show(prefs);
    strengths.show(prefs.strength);
    setLocked([sliders.node, preview, ...strengths.node.children], !prefs.enabled);
    details.show(prefs.musicDetail);
    power.set(prefs.musicPower);
    power.setDisabled(!prefs.music);
    delay.set(prefs.musicDelay);
    delay.setDisabled(!prefs.music);
    setLocked([...details.node.children], !prefs.music);
  }

  show(readHapticPrefs());
  return {
    node: el('div', { class: 'settings-stack' }, [
      section('Trackpad', [deviceNotice, switchRow(enabled, HAPTIC_TEXTS.enabledHint), switchRow(sliders, HAPTIC_TEXTS.slidersHint)], { hint: HAPTIC_TEXTS.deviceHint }),
      section(L('Force', 'Fuerza'), [strengths.node, preview], { hint: HAPTIC_TEXTS.strengthHint }),
      section(L('Music', 'Música'), [switchRow(music, HAPTIC_TEXTS.musicHint), musicNotice, details.node, el('p', { class: 'settings-hint', text: HAPTIC_TEXTS.detailHint }), power.node, el('p', { class: 'settings-hint', text: HAPTIC_TEXTS.powerHint }), delay.node, el('p', { class: 'settings-hint', text: HAPTIC_TEXTS.delayHint })]),
    ]),
    // La musique tactile vit du moteur audio : s'il ne tourne pas, la page le dit au lieu de rester muette.
    sync(settings, status) {
      const text = !readHapticPrefs().music ? '' : !settings.engine ? HAPTIC_TEXTS.engineOff : status.audio === 'ok' ? '' : HAPTIC_TEXTS.engineWaiting;
      musicText.textContent = text;
      musicNotice.hidden = !text;
    },
  };
}

const STORAGE_PREFIX = 'spotirust.';
const BYTES_PER_KILO = 1024;
const SIZE_UNITS = ['o', 'KB', 'MB', 'GB'];
const USAGE_REFRESH_MS = 1500;
const DISK_MIN_SHARE = 0.012;
const GAUGE_CENTER = 50;
const GAUGE_RADIUS = 42;
const SPARK_WIDTH = 200;
const SPARK_HEIGHT = 44;
const SPARK_PAD = 4;
const SPARK_POINTS = 40;
const FULL_LOAD = 100;
// Ce que l'app garde dans son stockage local, clé par clé. Les clés absentes de la liste sont regroupées en « Petits réglages ».
const STORED_ITEMS = [
  { key: 'spotirust.api-cache', label: L('Cached Spotify responses', 'Respuestas de Spotify en caché'), clearable: true },
  { key: 'spotirust.peeks', label: L('Spotify playlist previews', 'Vistas previas de playlists de Spotify'), clearable: true },
  { key: 'spotirust.thumbStyles', label: L('Custom covers', 'Miniaturas personalizadas'), clearable: true },
  { key: 'spotirust.fx-quick', label: L('Chosen quick effects', 'Efectos rápidos elegidos'), clearable: true },
  { key: 'spotirust.eq-presets', label: L('Saved equaliser curves', 'Curvas de ecualizador guardadas'), clearable: true },
  { key: 'spotirust.sidebarOrder', label: L('Playlist order in the sidebar', 'Orden de las playlists en la barra lateral'), clearable: true },
  { key: 'spotirust.bpm', label: L('Tempo of tracks already played', 'Tempo de las canciones ya escuchadas'), clearable: true },
  { key: 'spotirust.history', label: L('Play counter for your Retrospective', 'Contador de escuchas de la Retrospectiva'), clearable: true },
  { key: 'spotirust.wrapped', label: L('Imported Spotify history', 'Historial de Spotify importado'), clearable: true },
  { key: 'spotirust.lastPlayback', label: L('Last playback, to resume', 'Última reproducción, para retomar'), clearable: true },
  { key: 'spotirust.folders', label: L('Folders', 'Carpetas') },
  { key: 'spotirust.pinned', label: L('Pinned playlists', 'Playlists fijadas') },
  { key: 'spotirust.fx', label: L('Effects and equaliser', 'Efectos y ecualizador') },
  { key: 'spotirust.mixes', label: L('My mixes', 'Mis mixes') },
  { key: 'spotirust.theme', label: L('Colours', 'Colores') },
  { key: 'spotirust.stage', label: L('Full-screen lyrics', 'Letra a pantalla completa') },
  { key: 'spotirust.toast', label: L('Track pill', 'Aviso de canción') },
];
// Les dossiers de l'app sur le disque, mesurés par Rust.
const DISK_ITEMS = [
  {
    id: 'cache', label: L('Covers and cache', 'Portadas y caché'), hint: L('covers, Spotify player, scripts: the system clears it by itself when space runs low', 'portadas, reproductor de Spotify, scripts: el sistema la vacía solo si falta espacio'),
    clear: { label: L('Clear', 'Vaciar'), title: L('Clear the web cache?', '¿Vaciar la caché web?'), message: L('Covers and the player will be downloaded again as you browse: pages will be a little slower at first. Your session and settings stay.', 'Las portadas y el reproductor se descargarán de nuevo mientras navegas: al principio las páginas irán algo más lentas. Tu sesión y tus ajustes se quedan.') },
  },
  { id: 'web', label: L('Web data', 'Datos web'), hint: L('player session and the settings listed below', 'sesión del reproductor y los ajustes de abajo') },
  {
    id: 'responses', label: L('Spotify responses', 'Respuestas de Spotify'), hint: L('playlists, albums and liked songs read recently, to show them instantly', 'playlists, álbumes y canciones que te gustan leídos hace poco, para mostrarlos al instante'),
    clear: { label: L('Clear', 'Vaciar'), title: L('Clear the saved responses?', '¿Vaciar las respuestas guardadas?'), message: L('Everything will be asked from Spotify again: the app will make more requests for a while, and the artist page will have to read your liked songs again.', 'Todo se volverá a pedir a Spotify: la app hará más peticiones durante un rato y la página de artista tendrá que releer las canciones que te gustan.') },
  },
  {
    id: 'model', label: L('Karaoke model', 'Modelo de karaoke'), hint: L('downloaded again from the Karaoke card if you turn it back on', 'se descarga de nuevo desde la tarjeta Karaoke si lo reactivas'),
    clear: { label: L('Delete', 'Eliminar'), title: L('Delete the AI model?', '¿Eliminar el modelo de IA?'), message: L('Karaoke won’t work until you download the model again (67 MB) from the Karaoke card.', 'El karaoke no funcionará hasta que vuelvas a descargar el modelo (67 MB) desde la tarjeta Karaoke.') },
  },
  { id: 'settings', label: L('App data', 'Datos de la app'), hint: L('connected Spotify apps, ListenBrainz history, saved mixes', 'apps de Spotify conectadas, historial de ListenBrainz, mixes guardados') },
];

const sizeOf = (key) => new Blob([key, localStorage.getItem(key) ?? '']).size;
const decimal = (value, digits = 1) => value.toLocaleString(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false });

function formatSize(bytes) {
  let value = bytes;
  let unit = 0;
  while (value >= BYTES_PER_KILO && unit < SIZE_UNITS.length - 1) {
    value /= BYTES_PER_KILO;
    unit += 1;
  }
  return `${unit ? decimal(value) : value} ${SIZE_UNITS[unit]}`;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

const PLUGIN_TEXTS = {
  folder: L('Open folder', 'Abrir la carpeta'),
  empty: L('No plugin installed', 'No hay plugins instalados'),
  emptyHint: L('A plugin is a folder placed in the plugins folder, with a plugin.json: audio effects in Rust, buttons and pages in JavaScript. The guide, in French, opens from the Store.', 'Un plugin es una carpeta dentro de la carpeta de plugins, con un plugin.json. Efectos de audio en Rust, botones y páginas en JavaScript. La guía, en francés, se abre desde la Tienda.'),
  effect: L('Audio effect', 'Efecto de audio'),
  script: L('Interface', 'Interfaz'),
  engineOff: L('Audio processing is off: you’ll only hear the effect once it’s on in Sound › Playback.', 'El procesado de audio está apagado: solo oirás el efecto cuando lo actives en Sonido › Reproducción.'),
  reset: L('Default settings', 'Ajustes de fábrica'),
  remove: L('Uninstall', 'Desinstalar'),
  removeStore: L('You can install it again from the Store.', 'Podrás volver a instalarlo desde la Tienda.'),
  removeByHand: L('You added it yourself: its folder is moved to “plugins-backup”, nothing is erased.', 'Lo añadiste tú: su carpeta pasa a «plugins-backup» y no se borra nada.'),
  sandbox: L('Audio effects run isolated: they only see the sound. An interface script has the same rights as Spotinik: only install ones whose author you know.', 'Los efectos de audio corren aislados: solo ven el sonido. Un script de interfaz tiene los mismos permisos que Spotinik: instala solo los de autores que conozcas.'),
};
const PLUGIN_SLIDER_STEPS = 200;

function formatPluginValue(param, value) {
  const digits = param.step >= 1 || Math.abs(value) >= 100 ? 0 : Math.abs(value) >= 10 ? 1 : 2;
  const text = value.toLocaleString(LOCALE, { maximumFractionDigits: digits });
  return param.unit ? `${text} ${param.unit}` : text;
}

// Un réglage logarithmique se glisse en proportion (de 20 Hz à 20 kHz, chaque octave a la même place).
function pluginParamControl(plugin, param, index) {
  const value = plugin.effect.values[index];
  const send = (next) => setPluginParam(plugin.id, index, next);
  if (param.kind === 'toggle') {
    const node = pressable('fx-switch', [
      el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
      el('span', { class: 'fx-switch-label', text: param.name }),
    ], () => {
      const on = node.getAttribute('aria-checked') !== 'true';
      node.setAttribute('aria-checked', String(on));
      send(on ? 1 : 0);
    }, { role: 'switch', 'aria-checked': String(value >= 0.5) });
    return node;
  }
  if (param.kind === 'choice') {
    const choice = choiceRow(param.name, param.options.map((label, id) => ({ id, label })), (id) => {
      choice.show(id);
      send(id);
    });
    choice.show(Math.round(value));
    return el('div', { class: 'plugin-choice' }, [el('span', { class: 'dial-label', text: param.name }), choice.node]);
  }
  const logarithmic = param.log && param.min > 0;
  const toPosition = (raw) => (logarithmic ? Math.log(raw / param.min) / Math.log(param.max / param.min) : raw);
  const fromPosition = (position) => (logarithmic ? param.min * (param.max / param.min) ** position : position);
  const snap = (raw) => (param.step > 0 ? Math.round(raw / param.step) * param.step : raw);
  const slider = createSlider({
    label: param.name,
    min: logarithmic ? 0 : param.min,
    max: logarithmic ? 1 : param.max,
    neutral: toPosition(param.default),
    step: logarithmic ? 1 / PLUGIN_SLIDER_STEPS : param.step > 0 ? param.step : (param.max - param.min) / PLUGIN_SLIDER_STEPS,
    format: (position) => formatPluginValue(param, snap(fromPosition(position))),
    onChange: (position) => send(snap(fromPosition(position))),
  });
  slider.set(toPosition(value));
  return slider.node;
}

// Image d'un plugin ; sans image ou si elle ne se charge pas, une tuile porte l'initiale de son nom.
function pluginArt(source, name, className) {
  const node = el('span', { class: `plugin-art ${className}`, attrs: { 'aria-hidden': 'true' } }, [
    el('span', { class: 'plugin-art-letter', text: [...String(name).trim()][0]?.toUpperCase() ?? '?' }),
  ]);
  if (!source) return node;
  const image = el('img', { attrs: { src: source, alt: '', loading: 'lazy', decoding: 'async', draggable: 'false' } });
  image.addEventListener('load', () => node.classList.add('is-loaded'));
  image.addEventListener('error', () => image.remove());
  node.append(image);
  return node;
}

// Compte GitHub lu par la CI au moment de la publication : contrairement au champ « author », il ne se déclare pas.
function publisherLink(login) {
  return el('button', {
    class: 'plugin-author',
    attrs: { type: 'button', title: L(`Published by ${login}: open their GitHub profile`, `Publicado por ${login}: abrir su perfil de GitHub`), 'aria-label': L(`Published by ${login}, open their GitHub profile`, `Publicado por ${login}, abrir su perfil de GitHub`) },
    on: { click: () => openPluginAuthor(login) },
  }, [pluginArt(`/store/@/${login}`, login, 'plugin-avatar'), el('span', { class: 'plugin-author-name', text: login })]);
}

// Vrai si le plugin a bien été retiré.
async function uninstallPlugin(plugin) {
  const confirmed = await openDialog({
    title: L(`Uninstall “${plugin.name}”?`, `¿Desinstalar «${plugin.name}»?`),
    message: plugin.fromStore ? PLUGIN_TEXTS.removeStore : PLUGIN_TEXTS.removeByHand,
    confirmLabel: PLUGIN_TEXTS.remove,
    danger: true,
  });
  if (!confirmed) return false;
  try {
    await storeRemove(plugin.id);
    notify(L(`${plugin.name} uninstalled`, `${plugin.name} desinstalado`));
    return true;
  } catch (error) {
    notify(`${plugin.name} : ${error?.message ?? error}`);
    return false;
  }
}

function pluginCard(plugin, engineOn, listing, onRemoved = () => {}) {
  const problem = plugin.error ?? plugin.scriptError ?? null;
  const toggle = pressable('fx-switch', [
    el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
    el('span', { class: 'fx-switch-label', text: plugin.enabled ? L('On', 'Activado') : L('Off', 'Desactivado') }),
  ], () => setPluginEnabled(plugin.id, !plugin.enabled), { role: 'switch', 'aria-checked': String(plugin.enabled), 'aria-label': L(`Turn on ${plugin.name}`, `Activar ${plugin.name}`) });
  const tags = [plugin.effect ? PLUGIN_TEXTS.effect : null, plugin.script ? PLUGIN_TEXTS.script : null].filter(Boolean);
  const pages = plugin.enabled ? pluginSettingsPages().filter((page) => page.plugin === plugin.id) : [];
  const params = pages.some((page) => page.replacesControls) ? [] : plugin.effect?.params ?? [];
  const controls = plugin.enabled && params.length
    ? el('div', { class: 'plugin-params' }, [
        ...params.map((param, index) => {
          const control = pluginParamControl(plugin, param, index);
          return param.hint ? el('div', { class: 'plugin-param' }, [control, el('p', { class: 'settings-hint', text: param.hint })]) : control;
        }),
        pressable('fx-ghost fx-reset', [icon('reset', 15), el('span', { text: PLUGIN_TEXTS.reset })], () => resetPluginParams(plugin.id)),
      ])
    : null;
  const custom = pages.length ? el('div', { class: 'plugin-params plugin-custom' }, pages.map(pluginInlinePage)) : null;
  const publisher = listing?.fromStore ? listing.publisher : null;
  const byline = [publisher ? null : plugin.author, plugin.version && `v${plugin.version}`].filter(Boolean).join(' · ');
  return el('article', { class: `plugin-card${plugin.enabled ? ' is-on' : ''}${problem ? ' has-problem' : ''}` }, [
    el('header', { class: 'plugin-card-head' }, [
      pluginArt(plugin.icon ?? listing?.icon, plugin.name, 'plugin-card-icon'),
      el('div', { class: 'plugin-card-title' }, [
        el('h3', { text: plugin.name }),
        el('div', { class: 'plugin-card-meta' }, [
          publisher ? publisherLink(publisher) : null,
          el('span', { class: 'plugin-card-byline', text: byline }),
        ]),
      ]),
      toggle,
    ]),
    plugin.description ? el('p', { class: 'plugin-card-text', text: plugin.description }) : null,
    tags.length ? el('div', { class: 'plugin-tags' }, tags.map((tag) => el('span', { class: 'plugin-tag', text: tag }))) : null,
    problem ? el('p', { class: 'plugin-problem', attrs: { role: 'alert' } }, [icon('alert', 14), el('span', { text: problem })]) : null,
    plugin.enabled && plugin.effect && !engineOn ? el('p', { class: 'settings-hint', text: PLUGIN_TEXTS.engineOff }) : null,
    controls,
    custom,
    el('footer', { class: 'plugin-card-foot' }, [
      pressable('fx-ghost plugin-remove', [icon('trash', 15), el('span', { text: PLUGIN_TEXTS.remove })], async () => {
        if (await uninstallPlugin(plugin)) onRemoved();
      }, { 'aria-label': L(`Uninstall ${plugin.name}`, `Desinstalar ${plugin.name}`) }),
    ]),
  ]);
}

// Les réglages qu'un script déclare s'affichent sous sa carte, là où on les cherche.
function pluginInlinePage(page) {
  const node = el('div', { class: 'plugin-page', attrs: { 'data-plugin': page.plugin } });
  try {
    page.render?.(node);
  } catch (error) {
    console.error(`[plugin ${page.plugin}]`, error);
    node.replaceChildren(el('p', { class: 'plugin-problem' }, [icon('alert', 14), el('span', { text: String(error?.message ?? error) })]));
  }
  return node;
}

function pluginsPage() {
  const list = el('div', { class: 'plugin-list' });
  let engineOn = getSettings().engine;
  let shown = false;
  let listings = new Map();

  function render(plugins) {
    if (!plugins.length) {
      list.replaceChildren(el('div', { class: 'plugin-empty' }, [
        el('h3', { text: PLUGIN_TEXTS.empty }),
        el('p', { class: 'settings-hint', text: PLUGIN_TEXTS.emptyHint }),
        pressable('fx-ghost', [icon('folder', 15), el('span', { text: PLUGIN_TEXTS.folder })], pluginsFolder),
      ]));
      return;
    }
    list.replaceChildren(...plugins.map((plugin, index) => {
      const card = pluginCard(plugin, engineOn, listings.get(plugin.id));
      card.style.setProperty('--index', index);
      return card;
    }));
  }

  const stop = onPluginsChange((plugins) => {
    if (shown && !list.isConnected) {
      stop();
      return;
    }
    render(plugins);
  });
  render(listPlugins());
  return {
    node: el('div', { class: 'settings-stack' }, [list, el('p', { class: 'settings-hint plugin-sandbox', text: PLUGIN_TEXTS.sandbox })]),
    headAction: pressable('fx-ghost', [icon('folder', 15), el('span', { text: PLUGIN_TEXTS.folder })], pluginsFolder),
    onShow() {
      shown = true;
      // Le catalogue complète les fiches (icône, auteur) ; sans réseau, elles restent telles quelles.
      if (listings.size) return;
      storeList().then((result) => {
        listings = new Map((result?.plugins ?? []).map((item) => [item.id, item]));
        if (listings.size) render(listPlugins());
      }).catch((error) => console.error('[plugins] catalogue', error));
    },
    sync(settings) {
      if (settings.engine === engineOn) return;
      engineOn = settings.engine;
      render(listPlugins());
    },
  };
}

const STORE_TEXTS = {
  search: L('Find a plugin', 'Buscar un plugin'),
  all: L('All', 'Todos'),
  loading: L('Loading the catalogue…', 'Cargando el catálogo…'),
  empty: L('No plugin matches.', 'Ningún plugin coincide.'),
  install: L('Install', 'Instalar'),
  update: L('Update', 'Actualizar'),
  installed: L('Installed', 'Instalado'),
  byHand: L('Added by hand', 'Añadido a mano'),
  byHandHint: L('You put this plugin here yourself.', 'Este plugin lo pusiste tú.'),
  remove: L('Uninstall', 'Desinstalar'),
  elsewhere: L('Installs from SpotiRust Mobile on your phone.', 'Se instala desde SpotiRust Mobile en tu teléfono.'),
  edit: L('Edit', 'Editar'),
  editTitle: L('Edit plugin', 'Editar el plugin'),
  done: L('Done', 'Listo'),
  noSettings: L('This plugin has no settings: it’s either on or off.', 'Este plugin no tiene ajustes: se activa o se apaga.'),
  turnOn: L('Turn this plugin on to see its settings.', 'Activa este plugin para ver sus ajustes.'),
  missing: L('Spotinik hasn’t loaded this plugin yet. Try again in a moment.', 'Spotinik aún no ha cargado este plugin. Inténtalo en un momento.'),
  refresh: L('Refresh', 'Actualizar'),
  contributeTitle: L('Make your own plugin', 'Crea tu propio plugin'),
  contribute: L('An audio effect, a button, a tab or a theme: the guide starts from zero and ends with publishing in the SpotiRust community Store, under your GitHub name.', 'Un efecto de audio, un botón, una pestaña o un tema: la guía parte de cero y llega hasta publicarlo en la Tienda de la comunidad de SpotiRust, con tu nombre de GitHub.'),
  guide: L('Make and publish a plugin', 'Crear y publicar un plugin'),
};
const PLATFORM_LABELS = { 'desktop,mobile': L('Desktop and mobile', 'Computador y móvil'), desktop: L('Desktop only', 'Solo computador'), mobile: L('Mobile only', 'Solo móvil') };
const platformLabel = ({ platforms }) => PLATFORM_LABELS[(platforms ?? []).join()] ?? PLATFORM_LABELS['desktop,mobile'];
const STORE_KINDS = [['effet', L('Audio effects', 'Efectos de audio')], ['interface', L('Interface', 'Interfaz')]];

const formatInstalls = (value) => {
  const count = Math.max(0, Math.round(Number(value) || 0));
  if (count >= 10_000) return `${Math.round(count / 1000)}k`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
};

// Tous les réglages d'un plugin installé, sans quitter la Boutique : la même fiche que dans « Installés », tenue à jour.
async function editPlugin(item, onRemoved) {
  const body = el('div', { class: 'store-editor' });
  const render = (plugins) => {
    const plugin = plugins.find((entry) => entry.id === item.id);
    if (!plugin) {
      body.replaceChildren(el('p', { class: 'settings-hint', text: STORE_TEXTS.missing }));
      return;
    }
    const card = pluginCard(plugin, getSettings().engine, item, onRemoved);
    const bare = !card.querySelector('.plugin-params');
    body.replaceChildren(card, ...(bare ? [el('p', { class: 'settings-hint', text: plugin.enabled ? STORE_TEXTS.noSettings : STORE_TEXTS.turnOn })] : []));
  };
  const stop = onPluginsChange(render);
  render(listPlugins());
  await openDialog({ title: STORE_TEXTS.editTitle, body, confirmLabel: STORE_TEXTS.done, cancelLabel: null });
  stop();
}

// Une version installée à la main peut être en avance sur la boutique : ne jamais proposer de revenir en arrière.
const isNewer = (candidate, current) => candidate.localeCompare(current, 'en', { numeric: true }) > 0;

function storeCard(item, onAction) {
  const busy = el('span', { class: 'store-busy', attrs: { 'aria-hidden': 'true' } });
  // Nul quand le serveur du compteur ne répond pas : on ne montre alors rien, plutôt qu'un faux zéro.
  const installs = item.downloads ?? null;
  const outdated = item.installed && isNewer(item.version, item.installed);
  const elsewhere = !item.installed && !(item.platforms ?? ['desktop']).includes('desktop');
  const primary = elsewhere
    ? el('p', { class: 'settings-hint store-elsewhere', text: STORE_TEXTS.elsewhere })
    : !item.installed
    ? pressable('button store-action', [icon('download', 15), el('span', { text: STORE_TEXTS.install })], () => onAction('install', item))
    : outdated
      ? pressable('button store-action', [icon('download', 15), el('span', { text: STORE_TEXTS.update })], () => onAction('install', item), { title: L(`Go from version ${item.installed} to ${item.version}`, `Pasar de la versión ${item.installed} a la ${item.version}`) })
      : pressable('button store-action', [icon('sliders', 15), el('span', { text: STORE_TEXTS.edit })], () => editPlugin(item, () => onAction('reload', item)));
  const edit = outdated ? pressable('store-icon store-edit', [icon('sliders', 16)], () => editPlugin(item, () => onAction('reload', item)), { title: STORE_TEXTS.edit, 'aria-label': `${STORE_TEXTS.edit} ${item.name}` }) : null;
  const state = item.installed
    ? el('span', { class: 'store-installed', attrs: item.fromStore ? {} : { title: STORE_TEXTS.byHandHint } }, [icon('check', 14), el('span', { text: item.fromStore ? STORE_TEXTS.installed : STORE_TEXTS.byHand })])
    : null;
  const remove = item.installed
    ? pressable('store-icon store-remove', [icon('trash', 16)], () => onAction('remove', item), { title: STORE_TEXTS.remove, 'aria-label': `${STORE_TEXTS.remove} ${item.name}` })
    : null;
  const facts = [...(item.kinds ?? []).map((kind) => (kind === 'effet' ? PLUGIN_TEXTS.effect : PLUGIN_TEXTS.script)), platformLabel(item)].join(' · ');
  return el('article', { class: 'plugin-card store-card', attrs: { 'data-id': item.id } }, [
    pluginArt(item.image, item.name, 'store-cover'),
    state,
    el('div', { class: 'plugin-card-head' }, [
      pluginArt(item.icon, item.name, 'plugin-card-icon'),
      el('div', { class: 'plugin-card-title' }, [
        el('h3', { text: item.name }),
        el('div', { class: 'plugin-card-meta' }, [
          item.publisher ? publisherLink(item.publisher) : null,
          el('span', { class: 'plugin-card-byline', text: [item.publisher ? null : item.author, `v${item.version}`].filter(Boolean).join(' · ') }),
          installs === null ? null : el('span', { class: 'plugin-card-downloads', attrs: { title: L(`${installs} install${installs === 1 ? '' : 's'} from the Store`, `${installs} ${installs === 1 ? 'instalación' : 'instalaciones'} desde la Tienda`) } }, [icon('download', 12), el('span', { text: formatInstalls(installs) })]),
        ]),
      ]),
    ]),
    item.description ? el('p', { class: 'plugin-card-text', text: item.description, attrs: { title: item.description } }) : null,
    el('p', { class: 'store-facts', text: facts }),
    el('footer', { class: 'store-card-foot' }, [primary, edit, busy, remove]),
  ]);
}

function storePage() {
  const list = el('div', { class: 'plugin-list store-list', attrs: { 'aria-live': 'polite' } });
  const status = el('p', { class: 'settings-hint', text: STORE_TEXTS.loading });
  const search = el('input', { class: 'store-search', attrs: { type: 'search', placeholder: STORE_TEXTS.search, 'aria-label': STORE_TEXTS.search } });
  let kind = null;
  let items = [];
  let loaded = false;
  const chips = [[null, STORE_TEXTS.all], ...STORE_KINDS].map(([value, label]) => {
    const chip = pressable('fx-chip', [el('span', { text: label })], () => {
      kind = value;
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      render();
    }, { 'aria-pressed': String(value === null) });
    return chip;
  });

  function render() {
    const query = search.value.trim().toLowerCase();
    const shown = items.filter((item) => (!kind || item.kinds?.includes(kind))
      && (!query || `${item.name} ${item.description} ${item.author} ${item.publisher ?? ''}`.toLowerCase().includes(query)));
    status.hidden = Boolean(shown.length);
    if (!shown.length && loaded) status.textContent = STORE_TEXTS.empty;
    list.replaceChildren(...shown.map((item, index) => {
      const card = storeCard(item, act);
      card.style.setProperty('--index', index);
      return card;
    }));
  }

  async function load(fresh = false) {
    const result = await storeList(fresh).catch((error) => ({ error: String(error?.message ?? error) }));
    loaded = true;
    if (result?.error) {
      items = [];
      list.replaceChildren();
      status.hidden = false;
      status.textContent = result.error;
      return;
    }
    items = result.plugins ?? [];
    render();
  }

  async function act(action, item) {
    const card = list.querySelector(`[data-id="${CSS.escape(item.id)}"]`);
    if (card?.classList.contains('is-busy')) return;
    card?.classList.add('is-busy');
    try {
      if (action === 'install') {
        const version = await storeInstall(item.id);
        notify(L(`${item.name} ${version} installed and turned on`, `${item.name} ${version} instalado y activado`));
      } else if (action === 'remove') {
        await uninstallPlugin(item);
      }
    } catch (error) {
      notify(`${item.name} : ${error?.message ?? error}`);
    }
    await load();
  }

  search.addEventListener('input', render);
  return {
    node: el('div', { class: 'settings-stack' }, [
      el('div', { class: 'store-bar' }, [search, el('div', { class: 'fx-chips' }, chips)]),
      status,
      list,
      el('section', { class: 'store-create' }, [
        el('div', { class: 'store-create-text' }, [el('h3', { text: STORE_TEXTS.contributeTitle }), el('p', { text: STORE_TEXTS.contribute })]),
        pressable('button store-action', [icon('edit', 15), el('span', { text: STORE_TEXTS.guide })], openPluginGuide),
      ]),
    ]),
    headAction: pressable('fx-ghost', [icon('refresh', 15), el('span', { text: STORE_TEXTS.refresh })], () => load(true)),
    // Le catalogue se charge aussi dès qu'on cherche un réglage, pour y trouver les plugins.
    prepareSearch: () => (loaded ? null : load()),
    onShow() {
      if (!loaded) load();
    },
  };
}

// Réglages emportés d'un ordinateur à l'autre : un fichier JSON dans Téléchargements, relu à l'import.
function backupPage() {
  const exportButton = pressable('fx-chip', [icon('download', 14), el('span', { text: L('Export settings', 'Exportar los ajustes') })], async () => {
    try {
      const { file, count } = await exportSettings();
      notify(L(`${count} settings saved to Downloads: ${file}`, `${count} ajustes guardados en Descargas: ${file}`));
    } catch (error) {
      notify(error.message);
    }
  });
  const importButton = pressable('fx-chip', [icon('plus', 14), el('span', { text: L('Import a file…', 'Importar un archivo…') })], async () => {
    const confirmed = await openDialog({
      title: L('Replace your settings?', '¿Reemplazar tus ajustes?'),
      message: L('The settings in the file replace the ones on this computer, then the interface restarts: playback stops for a moment.', 'Los ajustes del archivo reemplazan los de este computador y la interfaz se reinicia: la música se detiene un instante.'),
      confirmLabel: L('Choose file', 'Elegir el archivo'),
    });
    if (!confirmed) return;
    try {
      const count = await importSettings();
      if (count === null) return;
      if (count === 0) {
        notify(L('No known setting in this file.', 'No hay ajustes reconocibles en este archivo.'));
        return;
      }
      notify(L(`${count} settings imported, restarting…`, `${count} ajustes importados, reiniciando…`));
      location.reload();
    } catch (error) {
      notify(error.message);
    }
  });
  const card = section(L('Settings backup', 'Copia de los ajustes'), [el('div', { class: 'fx-chips' }, [exportButton, importButton])], {
    hint: L('Effects, mixes, equaliser curves, theme, shortcuts, preferences, folders and archives, in a single file, to move from Mac to PC. No token or login is written to it: you connect Spotify and ListenBrainz again on the other computer.', 'Efectos, mixes, curvas del ecualizador, tema, atajos, preferencias, carpetas y archivo, en un solo fichero, para pasar de Mac a PC. No lleva tokens ni credenciales: Spotify y ListenBrainz se conectan de nuevo en el otro computador.'),
  });
  return { node: el('div', { class: 'settings-stack' }, [card]), sync() {} };
}

function storagePage() {
  const totalValue = el('span', { class: 'disk-total-value', text: '…' });
  const totalLabel = el('span', { class: 'disk-total-label', text: L('measuring', 'midiendo') });
  const bar = el('div', { class: 'disk-bar', attrs: { role: 'img', 'aria-label': L('How the space is used', 'Reparto del espacio ocupado') } });
  const legend = el('div', { class: 'disk-legend' });
  const list = el('div', { class: 'keys-list' });
  const keysNote = el('p', { class: 'settings-hint' });

  async function refreshDisk() {
    const disk = await request('usage_disk');
    const sizes = DISK_ITEMS.map((item) => (Number.isFinite(disk?.[item.id]) ? disk[item.id] : 0));
    const total = sizes.reduce((sum, bytes) => sum + bytes, 0);
    bar.replaceChildren(...DISK_ITEMS.map((item, index) => {
      const part = el('i', { class: `disk-part is-tone-${index + 1}` });
      part.style.flexGrow = String(total ? Math.max(sizes[index] / total, DISK_MIN_SHARE) : 1);
      return part;
    }));
    legend.replaceChildren(...DISK_ITEMS.map((item, index) => el('div', { class: 'disk-item' }, [
      el('i', { class: `disk-dot is-tone-${index + 1}` }),
      el('span', { class: 'disk-item-name', text: item.label }),
      el('span', { class: 'disk-item-size', text: formatSize(sizes[index]) }),
      el('span', { class: 'disk-item-hint', text: item.hint }),
      clearButton(item, sizes[index]),
    ])));
    totalValue.textContent = formatSize(total);
    totalLabel.textContent = L(`used on ${THIS_DEVICE}. No music is stored.`, `ocupados en ${THIS_DEVICE}. No se guarda música.`);
  }

  function clearButton(item, bytes) {
    if (!item.clear || bytes <= 0 || (item.id === 'cache' && !IS_MAC)) return null;
    const busy = item.id === 'model' && (getKaraoke().state === 'downloading' || (getSettings().karaoke ?? 0) > 0);
    const button = pressable('fx-ghost disk-clear', [icon('trash', 14), el('span', { text: item.clear.label })], async () => {
      const confirmed = await openDialog({ title: item.clear.title, message: item.clear.message, confirmLabel: item.clear.label, danger: true });
      if (!confirmed) return;
      button.setAttribute('aria-disabled', 'true');
      const done = await request('storage_clear', { what: item.id });
      if (done === false) notify(L('Can’t clear right now, try again later.', 'No se puede vaciar ahora, inténtalo más tarde.'));
      // La suppression du modèle passe par le moteur audio : on laisse au disque le temps de suivre.
      setTimeout(refreshDisk, item.id === 'model' ? 400 : 0);
    });
    if (busy) {
      button.setAttribute('aria-disabled', 'true');
      button.title = L('Turn karaoke off before deleting the model', 'Desactiva el karaoke antes de eliminar el modelo');
    }
    return button;
  }

  function keyRow(label, bytes, share, { onClear = null, hint = null } = {}) {
    const clear = onClear ? pressable('keys-clear', [icon('trash', 14)], onClear, { 'aria-label': L(`Clear: ${label}`, `Vaciar: ${label}`), title: L('Clear', 'Vaciar') }) : null;
    const meter = el('i', { class: 'keys-meter' }, [el('b')]);
    meter.style.setProperty('--share', Math.min(1, Math.max(0, share)).toFixed(3));
    return el('div', { class: 'keys-row' }, [
      el('span', { class: 'keys-name' }, [el('span', { text: label }), hint ? el('span', { class: 'keys-hint', text: hint }) : null]),
      meter,
      el('span', { class: 'keys-size', text: formatSize(bytes) }),
      clear ?? el('span', { class: 'keys-clear is-empty' }),
    ]);
  }

  function refresh() {
    const keys = Object.keys(localStorage).filter((key) => key.startsWith(STORAGE_PREFIX));
    const known = new Set(STORED_ITEMS.map((item) => item.key));
    const small = keys.filter((key) => !known.has(key));
    const others = small.reduce((sum, key) => sum + sizeOf(key), 0);
    const items = STORED_ITEMS.map((item) => ({ ...item, bytes: keys.includes(item.key) ? sizeOf(item.key) : 0 })).sort((first, second) => second.bytes - first.bytes);
    const largest = Math.max(others, ...items.map((item) => item.bytes), 1);
    const rows = items.map((item) => keyRow(item.label, item.bytes, item.bytes / largest, {
      onClear: item.clearable && item.bytes > 0 ? () => {
        localStorage.removeItem(item.key);
        refresh();
      } : null,
    }));
    list.replaceChildren(...rows, keyRow(L('Small settings', 'Ajustes pequeños'), others, others / largest, { hint: L(`${small.length} values: volume, sorting, last page…`, `${small.length} valores: volumen, orden, última página…`) }));
    const total = keys.reduce((sum, key) => sum + sizeOf(key), 0);
    keysNote.textContent = L(`${formatSize(total)} in ${keys.length} settings, already counted under “Web data”.`, `${formatSize(total)} en ${keys.length} ajustes, ya contados en «Datos web».`);
  }

  const reset = pressable('fx-ghost is-danger', [icon('reset', 16), el('span', { text: L('Reset everything…', 'Restablecer todo…') })], async () => {
    const confirmed = await openDialog({
      title: L('Reset Spotinik?', '¿Restablecer Spotinik?'),
      message: L('Pins, folders, covers, effects, mixes and colours go back to zero. Your Spotify account and playlists aren’t touched.', 'Fijados, carpetas, miniaturas, efectos, mixes y colores vuelven a cero. Tu cuenta y tus playlists de Spotify no se tocan.'),
      confirmLabel: L('Reset', 'Restablecer'),
      danger: true,
    });
    if (!confirmed) return;
    for (const key of Object.keys(localStorage).filter((name) => name.startsWith(STORAGE_PREFIX))) localStorage.removeItem(key);
    location.reload();
  });
  return {
    onShow() {
      refresh();
      refreshDisk();
    },
    node: el('div', { class: 'settings-stack' }, [
      section(L('On disk', 'En el disco'), [el('p', { class: 'disk-total' }, [totalValue, totalLabel]), bar, legend]),
      section(L('Saved settings', 'Ajustes guardados'), [keysNote, list]),
      section(L('Start over', 'Empezar de cero'), [reset], { hint: L(`Erases everything the app saved on ${THIS_DEVICE}.`, `Borra todo lo que la app guardó en ${THIS_DEVICE}.`) }),
    ]),
  };
}

const PROCESS_LABELS = { app: 'Spotinik', audio: L('Audio engine and effects', 'Motor de audio y efectos'), web: L('Interface and player', 'Interfaz y reproductor'), gpu: L('Display', 'Pantalla'), network: L('Network', 'Red'), other: L('Other helpers', 'Otros asistentes') };

// Une carte par mesure : anneau, valeur et courbe des dernières secondes.
function gauge(label) {
  const arc = svg('circle', { class: 'gauge-arc', cx: GAUGE_CENTER, cy: GAUGE_CENTER, r: GAUGE_RADIUS, pathLength: 1 });
  const ring = svg('svg', { class: 'gauge-ring', viewBox: `0 0 ${GAUGE_CENTER * 2} ${GAUGE_CENTER * 2}`, 'aria-hidden': 'true' }, [
    svg('circle', { class: 'gauge-track', cx: GAUGE_CENTER, cy: GAUGE_CENTER, r: GAUGE_RADIUS }),
    arc,
  ]);
  const area = svg('polygon', { class: 'spark-area' });
  const line = svg('polyline', { class: 'spark-line' });
  const spark = svg('svg', { class: 'spark', viewBox: `0 0 ${SPARK_WIDTH} ${SPARK_HEIGHT}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [area, line]);
  const value = el('span', { class: 'gauge-value', text: '…' });
  const hint = el('span', { class: 'gauge-hint' });
  const node = el('div', { class: 'gauge' }, [
    el('span', { class: 'gauge-label', text: label }),
    el('div', { class: 'gauge-dial' }, [ring, value]),
    hint,
    spark,
  ]);
  const samples = [];

  function show(text, share, note, sample) {
    value.textContent = text;
    hint.textContent = note;
    arc.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, share)));
    samples.push(sample);
    if (samples.length > SPARK_POINTS) samples.shift();
    const top = Math.max(...samples, Number.EPSILON);
    const step = SPARK_WIDTH / (SPARK_POINTS - 1);
    const start = (SPARK_POINTS - samples.length) * step;
    const points = samples.map((entry, index) => `${(start + index * step).toFixed(1)},${(SPARK_HEIGHT - SPARK_PAD - (entry / top) * (SPARK_HEIGHT - SPARK_PAD * 2)).toFixed(1)}`);
    line.setAttribute('points', points.join(' '));
    area.setAttribute('points', `${start.toFixed(1)},${SPARK_HEIGHT} ${points.join(' ')} ${SPARK_WIDTH},${SPARK_HEIGHT}`);
  }

  return { node, show };
}

function resourcesPage() {
  const memory = gauge(L('Memory', 'Memoria RAM'));
  const cpu = gauge(L('Processor', 'Procesador'));
  const gpu = gauge(L('Graphics card', 'Tarjeta gráfica'));
  const list = el('div', { class: 'proc-list' });
  const number = (value) => (Number.isFinite(value) ? value : 0);

  async function refresh() {
    const live = await request('usage_live');
    const used = number(live?.memory);
    const load = number(live?.cpu);
    const cores = Math.max(1, number(live?.cores));
    memory.show(formatSize(used), live?.memoryTotal ? used / live.memoryTotal : 0, live?.memoryTotal ? L(`of ${formatSize(live.memoryTotal)} on this computer`, `de ${formatSize(live.memoryTotal)} de este equipo`) : '', used);
    cpu.show(`${decimal(load)} %`, load / (cores * FULL_LOAD), L(`100% = one core, ${cores} cores`, `100 % = un núcleo, ${cores} núcleos`), load);
    if (Number.isFinite(live?.gpuLoad)) gpu.show(`${live.gpuLoad} %`, live.gpuLoad / FULL_LOAD, L('the whole computer, not just the app', 'todo el equipo, no solo la app'), live.gpuLoad);
    else gpu.show('—', 0, L('measurement unavailable', 'medición no disponible'), 0);
    const entries = Array.isArray(live?.list) ? live.list : [];
    const largest = Math.max(...entries.map((entry) => number(entry.memory)), 1);
    list.replaceChildren(...entries.map((entry) => {
      const meter = el('i', { class: 'keys-meter' }, [el('b')]);
      meter.style.setProperty('--share', (number(entry.memory) / largest).toFixed(3));
      const count = number(entry.count) > 1 ? ` × ${entry.count}` : '';
      return el('div', { class: 'proc-row' }, [
        el('span', { class: 'keys-name', text: `${PROCESS_LABELS[entry.kind] ?? PROCESS_LABELS.other}${count}` }),
        meter,
        el('span', { class: 'keys-size', text: formatSize(number(entry.memory)) }),
        el('span', { class: 'keys-size proc-cpu', text: `${decimal(number(entry.cpu))} %` }),
      ]);
    }));
  }

  const node = el('div', { class: 'settings-stack' }, [
    section(L('Live', 'En directo'), [el('div', { class: 'gauge-grid' }, [memory.node, cpu.node, gpu.node])]),
    section(L('By process', 'Por proceso'), [list], { hint: L('The app runs as several processes, counted together. The audio engine lives inside Spotinik: its share is taken out of it.', 'La app corre en varios procesos, contados juntos. El motor de audio vive dentro de Spotinik: su parte se descuenta de él.') }),
  ]);
  // La mesure ne tourne que page affichée et fenêtre visible, et s'arrête quand les réglages quittent l'écran.
  let shown = false;
  const timer = setInterval(() => {
    if (node.isConnected) {
      shown = true;
      if (!node.hidden && !document.hidden) refresh();
    } else if (shown || !document.querySelector('.settings')) clearInterval(timer);
  }, USAGE_REFRESH_MS);
  return { node, onShow: refresh };
}

const keycaps = (keys) => el('span', { class: 'keys-combo' }, keys.map((key) => el('kbd', { class: 'keycap', text: key })));

const BINDING_HINT = L('Press the keys…', 'Pulsa las teclas…');
const BINDING_NONE = L('None', 'Ninguno');
const BINDING_HELP = L('Click a shortcut, then press the new combination. Esc cancels, Backspace removes it.', 'Pulsa un atajo y luego la nueva combinación. Esc cancela, Retroceso lo quita.');

function shortcutsPage() {
  const rows = new Map();
  const status = el('p', { class: 'keys-hint shortcut-status', attrs: { 'aria-live': 'polite' } });
  const reset = el('button', { class: 'button is-ghost', text: L('Restore default shortcuts', 'Restaurar los atajos de fábrica'), attrs: { type: 'button' } });
  let listening = null;

  const paint = (shortcut) => {
    const keys = keysOf(comboFor(shortcut.id));
    const button = rows.get(shortcut.id);
    button.classList.remove('is-listening');
    button.replaceChildren(keys.length ? keycaps(keys) : el('span', { class: 'shortcut-none', text: BINDING_NONE }));
    reset.disabled = !isCustom();
  };

  function stop() {
    if (!listening) return;
    document.removeEventListener('keydown', listening.onKey, true);
    document.body.classList.remove('is-binding');
    if (rows.get(listening.shortcut.id).isConnected) paint(listening.shortcut);
    listening = null;
  }

  function listen(shortcut) {
    stop();
    const button = rows.get(shortcut.id);
    const onKey = (event) => {
      // La page a été quittée pendant la saisie : on rend le clavier à l'app.
      if (!button.isConnected) {
        stop();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') {
        stop();
        return;
      }
      const combo = event.key === 'Backspace' || event.key === 'Delete' ? null : comboOf(event);
      // Une touche de modification seule ne finit pas la saisie : on attend la touche qui l'accompagne.
      if (combo === null && event.key !== 'Backspace' && event.key !== 'Delete') return;
      try {
        const taken = combo === null ? clearShortcut(shortcut.id) : assign(shortcut.id, combo);
        status.textContent = taken ? L(`“${taken.label}” has no shortcut now: its combination was just taken.`, `«${taken.label}» se quedó sin atajo: su combinación acaba de pasar a otro.`) : '';
        if (taken) paint(taken);
      } catch (error) {
        status.textContent = error.message;
      }
      stop();
    };
    listening = { shortcut, onKey };
    document.body.classList.add('is-binding');
    document.addEventListener('keydown', onKey, true);
    button.classList.add('is-listening');
    button.replaceChildren(el('span', { class: 'shortcut-none', text: BINDING_HINT }));
  }

  const editable = (shortcut) => {
    const button = el('button', { class: 'shortcut-bind', attrs: { type: 'button', 'aria-label': L(`Edit shortcut: ${shortcut.label}`, `Editar el atajo: ${shortcut.label}`) }, on: { click: () => (listening?.shortcut === shortcut ? stop() : listen(shortcut)), blur: () => listening?.shortcut === shortcut && stop() } });
    rows.set(shortcut.id, button);
    return el('div', { class: 'shortcut-row' }, [el('span', { class: 'keys-name' }, [el('span', { text: shortcut.label })]), button]);
  };
  const fixed = (item) => el('div', { class: 'shortcut-row' }, [
    el('span', { class: 'keys-name' }, [el('span', { text: item.label }), item.note ? el('span', { class: 'keys-hint', text: item.note }) : null]),
    el('span', { class: 'shortcut-keys' }, [keycaps(item.keys)]),
  ]);

  const titles = [...new Set(SHORTCUTS.map((shortcut) => shortcut.group))];
  const groups = titles.map((title) => section(title, [el('div', { class: 'shortcut-list' }, SHORTCUTS.filter((shortcut) => shortcut.group === title).map(editable))]));
  SHORTCUTS.forEach(paint);
  reset.addEventListener('click', () => {
    stop();
    resetAll();
    status.textContent = L('Default shortcuts restored.', 'Atajos de fábrica restaurados.');
    SHORTCUTS.forEach(paint);
  });
  return {
    node: el('div', { class: 'settings-stack' }, [
      el('p', { class: 'keys-hint', text: BINDING_HELP }),
      ...groups,
      section(L('Fixed', 'Fijos'), [el('div', { class: 'shortcut-list' }, FIXED_SHORTCUTS.map(fixed))]),
      el('div', { class: 'shortcut-foot' }, [reset, status]),
    ]),
  };
}

function switchControl(label, read, write) {
  const node = pressable('fx-switch', [
    el('span', { class: 'fx-switch-track' }, [el('span', { class: 'fx-switch-thumb' })]),
    el('span', { class: 'fx-switch-label', text: label }),
  ], () => {
    write(!read());
    node.setAttribute('aria-checked', String(read()));
  }, { role: 'switch', 'aria-checked': String(read()) });
  return { node };
}

function deskPage() {
  const tray = switchControl(IS_MAC ? L('Player in the menu bar', 'Reproductor en la barra de menús') : L('Player in the notification area', 'Reproductor en el área de notificación'), () => readDeskPrefs().tray, (on) => writeDeskPrefs({ tray: on }));
  const hotkeys = switchControl(L('Global shortcuts', 'Atajos globales'), () => readDeskPrefs().hotkeys, (on) => writeDeskPrefs({ hotkeys: on }));
  const list = el('div', { class: 'shortcut-list' }, GLOBAL_SHORTCUTS.map((item) => el('div', { class: 'shortcut-row' }, [
    el('span', { class: 'keys-name' }, [el('span', { text: item.label })]),
    el('span', { class: 'shortcut-keys' }, [keycaps([...GLOBAL_PREFIX, item.key])]),
  ])));
  return {
    node: el('div', { class: 'settings-stack' }, [
      section(L('Bar', 'Barra'), [switchRow(tray, IS_MAC ? L('A note in the menu bar: current track, play, next or previous, and like, without opening the window.', 'Una nota en la barra de menús: canción actual, reproducir, siguiente o anterior y me gusta, sin abrir la ventana.') : L('An icon by the clock: current track, play, next or previous, and like, without opening the window.', 'Un icono junto al reloj: canción actual, reproducir, siguiente o anterior y me gusta, sin abrir la ventana.'))]),
      section(L('Global shortcuts', 'Atajos globales'), [switchRow(hotkeys, L('Active even when another app is in front. A combination already taken by another app stays with it.', 'Activos aunque haya otra app delante. Una combinación que ya usa otra app se queda con ella.')), list]),
    ]),
  };
}

const SINCE = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });
function sinceText(at) {
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 60) return SINCE.format(-minutes, 'minute');
  const hours = Math.round(minutes / 60);
  return hours < 48 ? SINCE.format(-hours, 'hour') : SINCE.format(-Math.round(hours / 24), 'day');
}

function listenbrainzPage() {
  const state = el('p', { class: 'update-state', attrs: { role: 'status' } });
  const historyState = el('p', { class: 'settings-hint', attrs: { role: 'status' } });
  const link = pressable('button', [icon('user', 16), el('span', { text: L('Connect my account', 'Conectar mi cuenta') })], async () => {
    const reply = await askListenbrainzLink();
    if (reply && !reply.error) {
      paint(reply);
      fetchHistory();
    }
  });
  const unlink = pressable('fx-ghost', [icon('logout', 15), el('span', { text: L('Disconnect', 'Desconectar') })], () => {
    logoutListenbrainz();
    paint({ user: null });
  });
  const scrobble = switchControl(L('Send my listens', 'Enviar mis escuchas'), () => readListenbrainzPrefs().scrobble, (on) => writeListenbrainzPrefs({ scrobble: on }));
  const forget = pressable('fx-ghost', [icon('trash', 15), el('span', { text: L('Forget imported listens', 'Olvidar las escuchas importadas') })], () => {
    forgetListenbrainzHistory();
    paintHistory();
  });
  const history = section(L('Listens outside Spotinik', 'Escuchas fuera de Spotinik'), [historyState, el('div', { class: 'fx-mix' }, [forget])], {
    hint: L('To also count what you play on your phone: on listenbrainz.org, open Settings › Music services and connect Spotify. Spotinik then fetches those listens every 6 hours, never counting one twice.', 'Para contar también lo que escuchas en el teléfono: en listenbrainz.org, abre Settings › Music services y conecta Spotify. Spotinik trae esas escuchas cada 6 horas, sin contar dos veces la misma.'),
  });

  const lovedState = el('p', { class: 'settings-hint', attrs: { role: 'status' } });
  const loved = section(L('Likes sent', 'Me gusta enviados'), [lovedState], { hint: L('Your likes tell ListenBrainz what you enjoy, so it recommends better. A track missing from its database is skipped.', 'Tus me gusta le dicen a ListenBrainz lo que disfrutas, para que recomiende mejor. Una canción que no está en su base se ignora.') });
  const recoState = el('p', { class: 'settings-hint', attrs: { role: 'status' } });
  const recoList = el('div', { class: 'fx-mix' });
  const reco = section(L('Recommendations', 'Recomendaciones'), [recoState, recoList], { hint: L('ListenBrainz builds playlists for you every week (Weekly Jams, Weekly Exploration) from your listens. It takes a few weeks before the first ones.', 'ListenBrainz te arma playlists cada semana (Weekly Jams, Weekly Exploration) a partir de tus escuchas. Las primeras tardan unas semanas.') });

  async function paintLoved() {
    const stats = await lovedStats();
    if (!stats) {
      lovedState.textContent = L('Your last 100 likes will be sent within minutes of starting.', 'Tus últimos 100 me gusta saldrán a los pocos minutos de arrancar.');
      return;
    }
    const first = stats.sent === null ? L('Your last 100 likes were sent', 'Tus últimos 100 me gusta se enviaron') : L(`${stats.sent} of your last 100 likes sent, ${stats.unknown} not found`, `${stats.sent} de tus últimos 100 me gusta enviados, ${stats.unknown} sin encontrar`);
    const since = stats.since ? L(`, then ${stats.since} since`, `, y ${stats.since} desde entonces`) : '';
    lovedState.textContent = L(`${first} ${sinceText(stats.at)}${since}. Each new like goes out right away.`, `${first} ${sinceText(stats.at)}${since}. Cada me gusta nuevo sale enseguida.`);
  }

  async function paintReco() {
    recoState.textContent = L('Reading…', 'Leyendo…');
    const reply = await listenbrainzRecommendations();
    const playlists = reply?.playlists ?? [];
    if (reply?.error) {
      recoState.textContent = L(`Recommendations unavailable (${reply.error}).`, `Recomendaciones no disponibles (${reply.error}).`);
    } else if (playlists.length === 0) {
      recoState.textContent = L('No recommendations yet: ListenBrainz prepares them once it has enough of your listens.', 'Aún no hay recomendaciones: ListenBrainz las prepara cuando tiene suficientes escuchas tuyas.');
    } else {
      recoState.textContent = L(`${playlists.length} playlist${playlists.length === 1 ? '' : 's'} ready for you:`, `${playlists.length} playlist${playlists.length === 1 ? '' : 's'} lista${playlists.length === 1 ? '' : 's'} para ti:`);
    }
    recoList.replaceChildren(...playlists.map((playlist) => pressable('fx-ghost', [icon('link', 15), el('span', { text: playlist.title || 'Playlist' })], () => openListenbrainzPlaylist(playlist.id))));
  }

  function paint(account) {
    const linked = Boolean(account?.user);
    loved.hidden = !linked;
    reco.hidden = !linked;
    if (linked) {
      paintLoved();
      paintReco().catch((error) => {
        recoState.textContent = L(`Recommendations unavailable (${error.name}).`, `Recomendaciones no disponibles (${error.name}).`);
      });
    }
    const problem = account?.problem ? ` ${problemText(account.problem)}` : '';
    state.textContent = linked ? L(`Connected as ${account.user}.${problem}`, `Conectado como ${account.user}.${problem}`) : L('Not connected yet. The account is free, and each person connects their own.', 'Aún sin conectar. La cuenta es gratis y cada persona conecta la suya.');
    link.hidden = linked;
    unlink.hidden = !linked;
    history.hidden = !linked;
  }

  function paintHistory() {
    const count = listenbrainzHistorySize();
    const syncedAt = listenbrainzSyncedAt();
    const when = syncedAt ? L(`, updated ${sinceText(syncedAt)}`, `, actualizado ${sinceText(syncedAt)}`) : '';
    historyState.textContent = count ? L(`${count.toLocaleString(LOCALE)} listens imported${when}.`, `${count.toLocaleString(LOCALE)} escuchas importadas${when}.`) : L(`No listens outside Spotinik yet${when}.`, `Aún no hay escuchas fuera de Spotinik${when}.`);
    forget.hidden = !count;
  }

  async function fetchHistory() {
    historyState.textContent = L('Fetching listens…', 'Trayendo las escuchas…');
    try {
      await syncListenbrainz();
    } catch (error) {
      historyState.textContent = error.message;
      return;
    }
    paintHistory();
  }

  paintHistory();
  const node = el('div', { class: 'settings-stack' }, [
    section(L('Account', 'Cuenta'), [state, el('div', { class: 'fx-mix' }, [link, unlink])]),
    section(L('Sending', 'Envío'), [switchRow(scrobble, L('Each track played for more than half its length, or 4 minutes, is added to your ListenBrainz profile.', 'Cada canción que suena más de la mitad de su duración, o 4 minutos, se añade a tu perfil de ListenBrainz.'))]),
    loved,
    reco,
    history,
  ]);
  return {
    node,
    onShow: () => listenbrainzState().then((account) => {
      paint(account);
      paintHistory();
    }),
  };
}

const SETTINGS_GROUPS = [
  { id: 'sound', label: L('Sound', 'Sonido') },
  { id: 'look', label: L('Appearance', 'Apariencia') },
  { id: 'keys', label: IS_MAC ? L('Keyboard and trackpad', 'Teclado y trackpad') : L('Keyboard', 'Teclado') },
  { id: 'plugins', label: 'Plugins' },
  { id: 'storage', label: L('Data', 'Datos') },
  { id: 'account', label: L('Account', 'Cuenta') },
];
const TREE_ROW = 34;
let lastSettingsPage = { group: SETTINGS_GROUPS[0].id, index: 0 };

function settingsPages(onLogout, profile) {
  return {
    sound: [
      { title: L('Playback', 'Reproducción'), intro: L('Playback speed, pitch and the meters in the player bar.', 'Velocidad, tono y medidores de la barra de reproducción.'), ...playbackPage() },
      { title: L('Effects', 'Efectos'), intro: L('Bass, reverb, echo, 8D and filter, applied live.', 'Graves, reverberación, eco, 8D y filtro, aplicados en directo.'), ...effectsPage() },
      { title: L('Equaliser', 'Ecualizador'), intro: L('The level of each band, ready-made curves and one per audio output.', 'El nivel de cada banda, curvas listas y una por salida de audio.'), ...equalizerPage() },
      { title: 'Mix', intro: L('Ready-to-use sets of effects, and your own.', 'Conjuntos de efectos listos para usar, y los tuyos.'), ...mixPage() },
      { title: L('Audio engine', 'Motor de audio'), intro: L('The state of the engine that applies effects to the player’s sound.', 'El estado del motor que aplica los efectos al sonido del reproductor.'), ...enginePage() },
    ],
    look: [
      { title: L('Language and colours', 'Idioma y colores'), intro: L('Language, accent and mood of the whole interface.', 'Idioma, acento y ambiente de toda la interfaz.'), ...appearancePage() },
      { title: L('Full screen', 'Pantalla completa'), intro: L('The full-screen view of the cover and lyrics: background, pulse, text size.', 'La vista a pantalla completa de la portada y la letra: fondo, latido y tamaño del texto.'), ...stagePage() },
      ...(IS_LINUX ? [] : [{ title: L('Track pill', 'Aviso de canción'), intro: L('The current track announced at the top right of the screen, even when Spotinik is in the background.', 'El anuncio de la canción actual arriba a la derecha de la pantalla, aunque Spotinik esté en segundo plano.'), ...toastPage() }]),
    ],
    keys: [
      { title: L('Shortcuts', 'Atajos'), intro: L('The keys that drive Spotinik. They’re ignored while you type in a field.', 'Las teclas que manejan Spotinik. Se ignoran mientras escribes en un campo.'), ...shortcutsPage() },
      ...(IS_LINUX ? [] : [{ title: L('Outside the window', 'Fuera de la ventana'), intro: L('Control playback without coming back to Spotinik.', 'Maneja la música sin volver a Spotinik.'), ...deskPage() }]),
      ...(IS_MAC ? [{ title: L('Haptics', 'Respuesta háptica'), intro: L('The trackpad answers under your finger as you use the interface, and can vibrate with the music.', 'El trackpad responde bajo tu dedo al usar la interfaz, y puede vibrar con la música.'), ...hapticPage() }] : []),
    ],
    plugins: [
      { title: L('Installed', 'Instalados'), intro: L('Your extra effects and features. An edited file reloads right away.', 'Tus efectos y funciones de más. Un archivo modificado se recarga enseguida.'), ...pluginsPage() },
      { title: L('Store', 'Tienda'), intro: L('Plugins published by the SpotiRust community, checked against the catalogue’s SHA-256 before installing.', 'Plugins publicados por la comunidad de SpotiRust, comprobados con el SHA-256 del catálogo antes de instalarse.'), ...storePage() },
    ],
    storage: [
      { title: L('Storage', 'Almacenamiento'), intro: L(`What Spotinik keeps on ${THIS_DEVICE}, and how to clear it.`, `Lo que Spotinik guarda en ${THIS_DEVICE}, y cómo vaciarlo.`), ...storagePage() },
      { title: L('Backup', 'Copia de seguridad'), intro: L('Export your settings to a file, and pick them up on another computer.', 'Exporta tus ajustes a un archivo y recupéralos en otro computador.'), ...backupPage() },
      { title: L('Resources', 'Recursos'), intro: L(`What Spotinik is using right now: memory${IS_MAC ? L(', processor and graphics card', ', procesador y tarjeta gráfica') : L(' and processor', ' y procesador')}.`, `Lo que Spotinik consume en este momento: memoria${IS_MAC ? L(', processor and graphics card', ', procesador y tarjeta gráfica') : L(' and processor', ' y procesador')}.`), ...resourcesPage() },
    ],
    account: [
      { title: L('Session', 'Sesión'), intro: L('The Spotify account connected to this app.', 'La cuenta de Spotify conectada a esta app.'), ...accountPage(onLogout, profile) },
      { title: L('Spotify app', 'App de Spotify'), intro: L('The Spotify developer app that login and requests go through.', 'La app de desarrollador de Spotify por la que pasan la conexión y las peticiones.'), ...spotifyAppsPage() },
      { title: 'ListenBrainz', intro: L('Send your listens to ListenBrainz and merge your whole history with Spotinik’s.', 'Envía tus escuchas a ListenBrainz y une todo tu historial con el de Spotinik.'), ...listenbrainzPage() },
    ],
  };
}

function equalizerPage() {
  const equalizer = equalizerSection();
  const perOutput = outputEqSection();
  return combine(el('div', { class: 'settings-stack' }, [equalizer.node, perOutput.node]), [equalizer, perOutput]);
}

function combineStack(control) {
  return { node: el('div', { class: 'settings-stack' }, [control.node]), sync: control.sync };
}

// Menu en arbre des paramètres, toujours déplié : chaque catégorie part d'un tronc, ses pages en sont les branches.
function settingsTree(groups, onPick) {
  const entries = SETTINGS_GROUPS.map(({ id, label }) => {
    const leaves = groups[id].map((entry, index) => pressable('tree-leaf', [el('span', { text: entry.title })], () => onPick(id, index)));
    const head = pressable('tree-head', [el('span', { class: 'tree-mark' }), el('span', { text: label })], () => onPick(id, 0));
    return { id, head, leaves, node: el('div', { class: 'tree-group' }, [head, el('div', { class: 'tree-leaves' }, leaves)]) };
  });

  function show(groupId, leafIndex) {
    for (const entry of entries) {
      const open = entry.id === groupId;
      entry.head.setAttribute('aria-current', String(open));
      entry.leaves.forEach((leaf, index) => {
        leaf.classList.toggle('is-active', open && index === leafIndex);
        leaf.classList.toggle('is-above', open && index < leafIndex);
      });
    }
  }

  const node = el('nav', { class: 'settings-tree', attrs: { 'aria-label': L('Settings categories', 'Categorías de ajustes') } }, entries.map((entry) => entry.node));
  node.style.setProperty('--tree-row', `${TREE_ROW}px`);
  return { node, show };
}

// Comparaison insensible aux accents et à la casse, pour la recherche dans les réglages.
const SEARCHED_CARDS = '.settings-section, .plugin-card';
const MAX_SEARCH_HITS = 40;
const settingsPlain = (text) => String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Paramètres : catégories à gauche, une seule page affichée à droite.
export function renderSettings(view, { onLogout, tab = null, page: startPage = 0, profile = null } = {}) {
  const groups = settingsPages(onLogout, profile);
  const pages = Object.values(groups).flat();
  const kind = el('div', { class: 'settings-page-kind' });
  const title = el('h1', { class: 'settings-page-title' });
  const intro = el('p', { class: 'settings-page-intro' });
  const body = el('div', { class: 'settings-page-body' }, pages.map((entry) => entry.node));
  const headAction = el('div', { class: 'settings-page-action' });
  const page = el('div', { class: 'settings-page' }, [el('header', { class: 'settings-page-head' }, [kind, el('div', { class: 'settings-page-title-row' }, [title, headAction]), intro]), body]);

  function pick(id, index) {
    const target = groups[id]?.[index] ?? groups[id]?.[0];
    if (!target) return;
    lastSettingsPage = { group: id, index: groups[id].indexOf(target) };
    for (const entry of pages) entry.node.hidden = entry !== target;
    target.onShow?.();
    kind.textContent = SETTINGS_GROUPS.find((entry) => entry.id === id).label;
    title.textContent = target.title;
    intro.textContent = target.intro;
    headAction.replaceChildren(...(target.headAction ? [target.headAction] : []));
    tree.show(id, lastSettingsPage.index);
    replay(page, 'is-entering');
    page.scrollTo({ top: 0 });
  }

  const tree = settingsTree(groups, pick);

  // Recherche globale : chaque carte de chaque page, avec le texte qu'elle affiche au moment où on cherche.
  const searchInput = el('input', { class: 'settings-search-input', attrs: { type: 'search', placeholder: L('Search', 'Buscar'), 'aria-label': L('Find a setting or plugin', 'Buscar un ajuste o plugin'), spellcheck: 'false', autocomplete: 'off' } });
  const searchField = el('div', { class: 'settings-search' }, [icon('search', 16), searchInput]);
  const results = el('div', { class: 'settings-search-results', attrs: { hidden: 'hidden' } });

  function searchHits(words) {
    const hits = [];
    const matches = (text) => words.every((word) => text.includes(word));
    for (const { id, label } of SETTINGS_GROUPS) {
      (groups[id] ?? []).forEach((entry, index) => {
        const pageTitle = settingsPlain(entry.title);
        const cards = [...entry.node.querySelectorAll(SEARCHED_CARDS)]
          .filter((card) => !card.hidden && !card.querySelector(SEARCHED_CARDS) && matches(settingsPlain(card.textContent)));
        if (matches(settingsPlain(`${entry.title} ${entry.intro}`)) || (!cards.length && matches(settingsPlain(entry.node.textContent)))) {
          hits.push({ id, index, title: entry.title, place: label, card: null, rank: matches(pageTitle) ? 0 : 2 });
        }
        for (const card of cards) {
          const cardTitle = card.querySelector('.section-title, h3')?.textContent || entry.title;
          hits.push({ id, index, title: cardTitle, place: `${label} · ${entry.title}`, card, rank: matches(settingsPlain(cardTitle)) ? 1 : 3 });
        }
      });
    }
    return hits.sort((first, second) => first.rank - second.rank).slice(0, MAX_SEARCH_HITS);
  }

  function openHit(hit) {
    searchInput.value = '';
    runSearch();
    pick(hit.id, hit.index);
    if (!hit.card?.isConnected) return;
    hit.card.scrollIntoView({ block: 'center' });
    replay(hit.card, 'is-found');
  }

  function runSearch() {
    const typed = searchInput.value.trim();
    const words = settingsPlain(typed).split(/\s+/).filter(Boolean);
    tree.node.hidden = words.length > 0;
    results.hidden = words.length === 0;
    if (!words.length) {
      results.replaceChildren();
      return;
    }
    const hits = searchHits(words);
    results.replaceChildren(...(hits.length
      ? hits.map((hit) => pressable('settings-search-hit', [
        el('span', { class: 'settings-search-hit-title', text: hit.title }),
        el('span', { class: 'settings-search-hit-group', text: hit.place }),
      ], () => openHit(hit)))
      : [el('p', { class: 'settings-search-empty', text: L(`No setting for “${typed}”`, `Ningún ajuste para «${typed}»`) })]));
  }
  searchInput.addEventListener('input', runSearch);
  searchInput.addEventListener('focus', () => {
    for (const entry of pages) entry.prepareSearch?.()?.then(() => { if (searchInput.value) runSearch(); });
  });
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchInput.value) {
      event.stopPropagation();
      searchInput.value = '';
      runSearch();
    }
  });

  const root = el('div', { class: 'settings' }, [
    el('aside', { class: 'settings-side' }, [el('div', { class: 'settings-side-title', text: L('Settings', 'Ajustes') }), searchField, results, tree.node]),
    page,
  ]);
  view.replaceChildren(root);
  if (SETTINGS_GROUPS.some((entry) => entry.id === tab)) pick(tab, startPage);
  else pick(lastSettingsPage.group, lastSettingsPage.index);
  return subscribe((settings, status) => {
    for (const entry of pages) entry.sync?.(settings, status);
  });
}

const meterHeight = (level, band) => Math.min(1, Math.max(METER_FLOOR, Math.sqrt(level * METER_BOOSTS[band])));
let metersLive = false;

function paintMeters(levels) {
  if (document.hidden) return;
  const live = levels.some((level) => level > 0);
  if (live !== metersLive) {
    metersLive = live;
    document.documentElement.classList.toggle('has-levels', live);
    if (!live) {
      for (const bar of document.querySelectorAll('.bars i[style]')) bar.removeAttribute('style');
    }
  }
  if (!live) return;
  for (const bars of document.querySelectorAll(METER_TARGETS)) {
    for (let band = 0; band < bars.children.length; band += 1) {
      const transform = `scaleY(${meterHeight(levels[band], band).toFixed(2)})`;
      if (bars.children[band].style.transform !== transform) bars.children[band].style.transform = transform;
    }
  }
}

// Plusieurs relevés entre deux images n'en dessinent qu'un.
let pendingLevels = null;
onLevels((levels) => {
  if (!pendingLevels) {
    requestAnimationFrame(() => {
      const latest = pendingLevels;
      pendingLevels = null;
      paintMeters(latest);
    });
  }
  pendingLevels = levels;
});
player.subscribe((state) => setPlaying(Boolean(state.track) && !state.paused && !state.remote));
