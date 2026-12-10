// Singleton background soundtrack controller for Loki Opening Theme
let audio = null;
let initialized = false;
let userMuted = false;
const listeners = new Set();

function notify() {
  const snapshot = getThemeAudioState();
  listeners.forEach((fn) => fn(snapshot));
}

function getAudio() {
  if (!audio && typeof window !== 'undefined') {
    audio = new Audio('/assets/loki_opening_theme.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.42;
    audio.addEventListener('play', notify);
    audio.addEventListener('pause', notify);
    audio.addEventListener('ended', notify);
  }
  return audio;
}

export function getThemeAudioState() {
  const el = audio;
  const playing = Boolean(el && !el.paused && !el.ended);
  return { playing, muted: userMuted };
}

export function subscribeThemeAudio(fn) {
  listeners.add(fn);
  fn(getThemeAudioState());
  return () => listeners.delete(fn);
}

export function initThemeAudio() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  const el = getAudio();
  if (!el) return;

  const tryPlay = () => {
    if (userMuted) return;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay blocked until first user interaction
      });
    }
  };

  tryPlay();

  const unlockEvents = ['pointerdown', 'keydown', 'touchstart'];
  const unlock = () => {
    unlockEvents.forEach((evt) => window.removeEventListener(evt, unlock, true));
    if (!userMuted && el.paused) {
      tryPlay();
    }
  };
  unlockEvents.forEach((evt) => window.addEventListener(evt, unlock, { capture: true, passive: true }));
}

export async function toggleThemeAudio() {
  const el = getAudio();
  if (!el) return;

  if (!el.paused && !el.ended) {
    userMuted = true;
    el.pause();
    notify();
    return;
  }

  userMuted = false;
  try {
    await el.play();
  } catch {
    // Ignore rejection if gesture context missing
  }
  notify();
}
