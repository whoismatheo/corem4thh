import { SPRITE_WIDTH, buildScene, catColumn, catSprite, drawCat, rows } from "./scene.js";

const SIT_MS = 100;
const STAND_MS = 240;
const WALK_MS = 1000;
const FADE_MS = 300;
const FRAME_MS = 90;

export function initEntrance({ preferred, onEnter, onDone }) {
  const root = document.getElementById("entrance");
  const scene = document.getElementById("scene");
  const [background, lights, cat] = scene.querySelectorAll("pre");
  const app = document.getElementById("app");
  const music = document.getElementById("enter-music");
  const silent = document.getElementById("enter-silent");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const probe = document.createElement("span");
  probe.className = "scene-probe";
  probe.textContent = "M".repeat(20);
  scene.appendChild(probe);
  let cols = 0;
  let column = 0;
  let busy = false;

  const paint = (sprite, x) => {
    cat.textContent = drawCat(cols, sprite, x).join("\n");
  };

  const build = () => {
    if (busy) return;
    const width = probe.getBoundingClientRect().width / 20;
    if (!width) return;
    const next = Math.max(24, Math.floor(scene.clientWidth / width));
    if (next === cols) return;
    cols = next;
    const layers = buildScene(cols);
    background.textContent = rows(layers.bg).join("\n");
    lights.textContent = rows(layers.lit).join("\n");
    column = catColumn(cols);
    paint(catSprite("sit"), column);
  };

  build();
  new ResizeObserver(build).observe(scene);
  document.fonts?.ready.then(() => {
    cols = 0;
    build();
  });

  app.inert = true;
  (preferred === "off" ? silent : music).focus({ preventScroll: true });

  const finish = () => {
    root.hidden = true;
    document.documentElement.classList.remove("entering");
    app.inert = false;
    onDone();
  };

  const leave = () => {
    root.classList.add("gone");
    setTimeout(finish, FADE_MS);
  };

  const run = (withMusic) => {
    if (busy) return;
    busy = true;
    music.disabled = true;
    silent.disabled = true;
    root.classList.add("leaving");
    onEnter(withMusic);

    if (motion.matches) {
      paint(catSprite("stand"), column);
      setTimeout(leave, 250);
      return;
    }

    const distance = column + SPRITE_WIDTH + 2;
    const started = performance.now();
    const step = (now) => {
      const elapsed = now - started;
      if (elapsed < SIT_MS) paint(catSprite("sit"), column);
      else if (elapsed < STAND_MS) paint(catSprite("stand"), column);
      else {
        const walked = Math.min(1, (elapsed - STAND_MS) / WALK_MS);
        paint(catSprite("walk", Math.floor((elapsed - STAND_MS) / FRAME_MS)), column - distance * walked);
      }
      if (elapsed < STAND_MS + WALK_MS) requestAnimationFrame(step);
      else leave();
    };
    requestAnimationFrame(step);
  };

  music.addEventListener("click", () => run(true));
  silent.addEventListener("click", () => run(false));
}
