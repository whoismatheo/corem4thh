import { config } from "./config.js";

const { src, volume, fadeMs, storageKey } = config.audio;

export function savedPreference() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function remember(value) {
  try {
    localStorage.setItem(storageKey, value);
  } catch {}
}

export function createAudio(onChange) {
  let element = null;
  let state = "off";
  let fade = 0;

  const set = (next) => {
    state = next;
    onChange(next);
  };

  const ramp = (target, done) => {
    cancelAnimationFrame(fade);
    const from = element.volume;
    const began = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - began) / fadeMs);
      element.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
      if (progress < 1) fade = requestAnimationFrame(step);
      else done?.();
    };
    fade = requestAnimationFrame(step);
  };

  const ensure = () => {
    if (element) return element;
    element = new Audio();
    element.loop = true;
    element.preload = "auto";
    element.volume = 0;
    element.addEventListener("error", () => {
      element.pause();
      set("unavailable");
    });
    element.src = src;
    return element;
  };

  const play = async () => {
    const audio = ensure();
    audio.muted = false;
    if (state === "unavailable") audio.load();
    try {
      audio.volume = 0;
      await audio.play();
      ramp(volume);
      remember("on");
      set("playing");
    } catch (error) {
      audio.pause();
      set(error?.name === "NotAllowedError" ? "blocked" : "unavailable");
    }
  };

  const mute = () => {
    ramp(0, () => {
      element.muted = true;
    });
    remember("off");
    set("muted");
  };

  const unmute = () => {
    element.muted = false;
    ramp(volume);
    remember("on");
    set("playing");
  };

  return {
    start: play,
    silent() {
      remember("off");
      set("off");
    },
    toggle() {
      if (state === "playing") mute();
      else if (state === "muted") unmute();
      else play();
    },
  };
}
