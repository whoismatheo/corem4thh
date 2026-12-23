import { MAX_ANGLE, apertureAt, buildIris } from "./iris.js";

const DURATION = 1300;
const OPEN_SHARE = 0.78;

const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initEntrance({ preferred, onEnter, onDone }) {
  const root = document.getElementById("entrance");
  const iris = document.getElementById("iris");
  const background = root.querySelector(".entrance-bg");
  const fading = [...root.querySelectorAll(".e-head,.e-copy,.e-foot")];
  const app = document.getElementById("app");
  const music = document.getElementById("enter-music");
  const silent = document.getElementById("enter-silent");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handle = buildIris(iris);
  let busy = false;

  app.inert = true;
  (preferred === "off" ? silent : music).focus({ preventScroll: true });

  const finish = () => {
    root.hidden = true;
    document.documentElement.classList.remove("entering");
    app.inert = false;
    onDone();
  };

  const run = (withMusic) => {
    if (busy) return;
    busy = true;
    music.disabled = true;
    silent.disabled = true;
    onEnter(withMusic);

    if (motion.matches) {
      handle.set(MAX_ANGLE);
      root.style.transition = "opacity .25s";
      root.style.opacity = "0";
      setTimeout(finish, 260);
      return;
    }

    const box = iris.getBoundingClientRect();
    const unit = box.width / 270;
    const maxRadius = Math.hypot(innerWidth, innerHeight);
    background.style.setProperty("--cx", `${box.left + box.width / 2}px`);
    background.style.setProperty("--cy", `${box.top + box.height / 2}px`);
    const started = performance.now();

    const step = (now) => {
      const t = clamp((now - started) / DURATION);
      const progress = ease(clamp(t / OPEN_SHARE));
      const angle = MAX_ANGLE * progress;
      handle.set(angle);
      let hole = apertureAt(angle) * unit * 1.02 * clamp(progress * 8);
      const q = clamp((t - OPEN_SHARE) / (1 - OPEN_SHARE));
      if (q > 0) {
        const scale = 1 + 0.6 * q * q;
        hole = Math.max(100 * unit * 1.02 * scale, maxRadius * q * q);
        iris.style.transform = `scale(${scale})`;
        iris.style.opacity = String(1 - q * q);
      }
      background.style.setProperty("--hole", `${hole}px`);
      const fade = String(1 - clamp(t / 0.3));
      fading.forEach((node) => (node.style.opacity = fade));
      if (t < 1) requestAnimationFrame(step);
      else finish();
    };
    requestAnimationFrame(step);
  };

  music.addEventListener("click", () => run(true));
  silent.addEventListener("click", () => run(false));
}
