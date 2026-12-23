import { languages } from "./i18n/index.js";

export function initLanguageMenus({ current, onSelect }) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const menus = [...document.querySelectorAll(".lang")].map((root) => {
    const button = root.querySelector(".lang-btn");
    const list = root.querySelector(".lang-list");
    const code = root.querySelector(".lang-code");
    list.innerHTML = languages
      .map(
        (language) =>
          `<li role="option" tabindex="-1" data-code="${language.code}" lang="${language.code}"><span class="opt-code">${language.label}</span><span class="opt-name">${language.name}</span></li>`,
      )
      .join("");
    const options = [...list.children];
    const isOpen = () => button.getAttribute("aria-expanded") === "true";

    const sync = (value) => {
      code.textContent = value.toUpperCase();
      options.forEach((option) => option.setAttribute("aria-selected", String(option.dataset.code === value)));
    };

    const open = () => {
      menus.forEach((menu) => menu !== api && menu.close());
      list.classList.remove("closing");
      list.hidden = false;
      button.setAttribute("aria-expanded", "true");
      (options.find((option) => option.getAttribute("aria-selected") === "true") ?? options[0]).focus({ preventScroll: true });
    };

    const close = (restoreFocus = false) => {
      if (!isOpen()) return;
      button.setAttribute("aria-expanded", "false");
      if (reduced.matches) list.hidden = true;
      else {
        list.classList.add("closing");
        setTimeout(() => {
          if (list.classList.contains("closing")) {
            list.hidden = true;
            list.classList.remove("closing");
          }
        }, 180);
      }
      if (restoreFocus) button.focus({ preventScroll: true });
    };

    const move = (step) => {
      const index = options.indexOf(document.activeElement);
      options[(index + step + options.length) % options.length].focus({ preventScroll: true });
    };

    button.addEventListener("click", () => (isOpen() ? close() : open()));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      open();
    });
    list.addEventListener("click", (event) => {
      const option = event.target.closest("li");
      if (!option) return;
      onSelect(option.dataset.code);
      close(true);
    });
    list.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        document.activeElement.click();
      } else if (event.key === "Escape") {
        close(true);
      } else if (event.key === "Tab") {
        close();
      }
    });
    sync(current);
    const api = { sync, close, root };
    return api;
  });

  document.addEventListener("click", (event) => menus.forEach((menu) => !menu.root.contains(event.target) && menu.close()));
  return { sync: (value) => menus.forEach((menu) => menu.sync(value)) };
}
