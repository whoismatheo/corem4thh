import { createAudio, savedPreference } from "./audio.js";
import { serviceItem, stepItem } from "./components.js";
import { config } from "./config.js";
import { services, workflow } from "./content.js";
import { initCopyButtons } from "./copy.js";
import { initEntrance } from "./entrance.js";
import { applyLanguage, saveLanguage, storedLanguage, translate } from "./i18n/index.js";
import { initLanguageMenus } from "./lang-menu.js";
import { initPreview } from "./preview.js";
import { initTheme } from "./theme.js";
import { showToast } from "./toast.js";

window.__corem = true;

const root = document.documentElement;
const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");
const audioButton = document.querySelector(".audio-btn");
const links = { discord: config.contact.discord, github: config.contact.github, project: config.project.url };
const AUDIO_LABELS = { playing: "audio.mute", muted: "audio.unmute", off: "audio.play", blocked: "audio.blocked", unavailable: "audio.unavailable" };

document.querySelectorAll("[data-link]").forEach((element) => element.setAttribute("href", links[element.dataset.link]));
document.querySelector(".project-link span").textContent = config.project.url;
document.querySelectorAll("[data-copy]").forEach((element) => (element.dataset.copy = config.contact.discordUser));
document.getElementById("services-list").innerHTML = services.map(serviceItem).join("");
document.getElementById("process-list").innerHTML = workflow.map(stepItem).join("");
document.getElementById("year").textContent = String(new Date().getFullYear());

let language = storedLanguage();
let audioState = "off";

const syncLabels = () => {
  const open = header.classList.contains("open");
  toggle.setAttribute("aria-label", translate(language, open ? "nav.menuClose" : "nav.menuOpen"));
  const label = translate(language, AUDIO_LABELS[audioState]);
  audioButton.dataset.state = audioState;
  audioButton.setAttribute("aria-label", label);
  audioButton.title = label;
};

const audio = createAudio((state) => {
  audioState = state;
  syncLabels();
  if (state === "blocked") showToast(translate(language, "audio.blockedToast"));
  if (state === "unavailable") showToast(translate(language, "audio.unavailableToast"));
});

const menus = initLanguageMenus({
  current: language,
  onSelect: (code) => {
    if (code === language) return;
    language = code;
    saveLanguage(code);
    menus.sync(code);
    applyLanguage(code);
    syncLabels();
  },
});

initTheme(() => {});
initCopyButtons(() => language);
initPreview(config.project);
applyLanguage(language);
syncLabels();
root.classList.remove("i18n-wait");

audioButton.addEventListener("click", () => audio.toggle());

const setOpen = (open) => {
  header.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  syncLabels();
};

toggle.addEventListener("click", () => setOpen(!header.classList.contains("open")));
header.querySelectorAll(".nav a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
document.addEventListener("keydown", (event) => event.key === "Escape" && setOpen(false));
document.addEventListener("click", (event) => !header.contains(event.target) && setOpen(false));
window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => event.matches && setOpen(false));

const navLinks = [...document.querySelectorAll(".nav a")];
const spy = new IntersectionObserver(
  (entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" },
);
document.querySelectorAll("main section[id]").forEach((section) => spy.observe(section));

const reveal = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      reveal.unobserve(entry.target);
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
);
document.querySelectorAll(".reveal").forEach((element) => reveal.observe(element));

initEntrance({
  preferred: savedPreference(),
  onEnter: (withMusic) => (withMusic ? audio.start() : audio.silent()),
  onDone: () => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  },
});
